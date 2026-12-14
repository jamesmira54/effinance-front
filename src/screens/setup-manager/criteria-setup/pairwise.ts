import { InitialPairwise, Pairwise } from './CriteriaSetup.types';

/**
 * Pairwise comparisons are kept in the form as a record keyed "A|B" for every
 * pair where A comes before B in the criteria list. A value of n >= 1 means A is
 * n times as important as B; a value below 1 (1/n) means B is n times as important.
 */
export type PairwiseRecord = Record<string, number>;

export const pairKey = (a: string, b: string) => `${a}|${b}`;

const isValid = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/** Every unordered pair of the given names, in list order. */
export const listPairs = (names: string[]): [string, string][] => {
  const pairs: [string, string][] = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) pairs.push([names[i], names[j]]);
  }
  return pairs;
};

/** Keeps exactly the pairs of the current criteria; a new pair starts at Equal (1). */
export const syncPairs = (names: string[], record: PairwiseRecord): PairwiseRecord => {
  const next: PairwiseRecord = {};
  listPairs(names).forEach(([a, b]) => {
    const direct = record[pairKey(a, b)];
    const reverse = record[pairKey(b, a)];
    next[pairKey(a, b)] = isValid(direct) ? direct : isValid(reverse) ? 1 / reverse : 1;
  });
  return next;
};

/** Saved rows may be stored in either orientation; turn them into the form record. */
export const normalizeSavedPairwise = (names: string[], saved: InitialPairwise[] = []): PairwiseRecord => {
  const raw: PairwiseRecord = {};
  saved.forEach((row) => {
    if (isValid(row.value)) raw[pairKey(row.criterionAName, row.criterionBName)] = row.value;
  });
  return syncPairs(names, raw);
};

const toIntensity = (value: number) => Math.min(9, Math.max(1, Math.round(value >= 1 ? value : 1 / value)));

/**
 * The API takes each unordered pair once with an integer 1..9, so a pair where the
 * second criterion is favoured is sent flipped: { A: second, B: first, value: n }.
 */
export const buildPairwisePayload = (names: string[], record: PairwiseRecord): Pairwise[] =>
  listPairs(names).map(([a, b]) => {
    const value = record[pairKey(a, b)];
    const intensity = isValid(value) ? toIntensity(value) : 1;
    return isValid(value) && value < 1
      ? { criteriaNameA: b, criteriaNameB: a, value: intensity }
      : { criteriaNameA: a, criteriaNameB: b, value: intensity };
  });

/** Slider position -8..8: left of 0 favours the first criterion, right favours the second. */
export const toSlider = (value: number): number => {
  if (!isValid(value)) return 0;
  const intensity = toIntensity(value);
  return value >= 1 ? -(intensity - 1) : intensity - 1;
};

export const fromSlider = (position: number): number =>
  position <= 0 ? 1 - position : 1 / (1 + position);

const INTENSITY_LABELS: Record<number, string> = {
  1: 'Equally Important',
  2: 'Between Equally and Moderately More Important',
  3: 'Moderately More Important',
  4: 'Between Moderately and Strongly More Important',
  5: 'Strongly More Important',
  6: 'Between Strongly and Very Strongly More Important',
  7: 'Very Strongly More Important',
  8: 'Between Very Strongly and Extremely More Important',
  9: 'Extremely More Important',
};

export interface ComparisonParts {
  intensity: number;
  /** The more important criterion; null when both are equal. */
  favoured: string | null;
  other: string | null;
  phrase: string;
}

/** Pieces of a comparison sentence, for rendering with emphasis. */
export const comparisonParts = (first: string, second: string, value: number): ComparisonParts => {
  const intensity = isValid(value) ? toIntensity(value) : 1;
  if (intensity === 1) return { intensity, favoured: null, other: null, phrase: INTENSITY_LABELS[1] };
  const [favoured, other] = value >= 1 ? [first, second] : [second, first];
  return { intensity, favoured, other, phrase: INTENSITY_LABELS[intensity] };
};

/** Plain sentence for a comparison, e.g. "Gwa is Strongly More Important (5) than Income". */
export const describeComparison = (first: string, second: string, value: number): string => {
  const { intensity, favoured, other, phrase } = comparisonParts(first, second, value);
  if (!favoured) return `${first} and ${second} are ${phrase} (1)`;
  return `${favoured} is ${phrase} (${intensity}) than ${other}`;
};

/** Saaty's random consistency index by number of criteria (same table as the API). */
const RANDOM_INDEX: Record<number, number> = {
  1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49,
};

export const CR_LIMIT = 0.1;

export interface LiveConsistency {
  cr: number;
  isConsistent: boolean;
  /** The pair that disagrees most with the other ratings, in list order; null with two or fewer criteria. */
  worstPair: { first: string; second: string; given: number; implied: number } | null;
}

/**
 * Live preview of the API's consistency check, run on exactly the values the
 * payload will send (whole numbers 1-9). Mirrors the API: weights are the row
 * averages of the column-normalized matrix, CR = CI / RI. The API stays the
 * final judge when saving.
 */
export const checkConsistency = (names: string[], record: PairwiseRecord): LiveConsistency => {
  const n = names.length;
  if (n <= 2) return { cr: 0, isConsistent: true, worstPair: null };

  const matrix: number[][] = names.map((_, i) => names.map((__, j) => (i === j ? 1 : 0)));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const value = record[pairKey(names[i], names[j])];
      const intensity = isValid(value) ? toIntensity(value) : 1;
      const given = isValid(value) && value < 1 ? 1 / intensity : intensity;
      matrix[i][j] = given;
      matrix[j][i] = 1 / given;
    }
  }

  const columnSums = names.map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
  const weights = matrix.map((row) => row.reduce((sum, value, j) => sum + value / columnSums[j], 0) / n);
  const lambdaMax =
    matrix.reduce((sum, row, i) => sum + row.reduce((acc, value, j) => acc + value * weights[j], 0) / weights[i], 0) / n;
  const ci = (lambdaMax - n) / (n - 1);
  const cr = ci / (RANDOM_INDEX[n] ?? RANDOM_INDEX[10]);

  let worstPair: LiveConsistency['worstPair'] = null;
  let worstDeviation = -1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const implied = weights[i] / weights[j];
      const deviation = Math.abs(Math.log(matrix[i][j] / implied));
      if (deviation > worstDeviation) {
        worstDeviation = deviation;
        worstPair = { first: names[i], second: names[j], given: matrix[i][j], implied };
      }
    }
  }

  return { cr, isConsistent: cr <= CR_LIMIT, worstPair };
};

/**
 * Reads a first-vs-second ratio by name. With decimals > 0 it is an estimate
 * ("Gwa about 3.2× more important"); with 0 it is a given rating ("Gwa 7× more important").
 */
export const describeRatio = (first: string, second: string, ratio: number, decimals = 1): string => {
  const about = decimals > 0 ? 'about ' : '';
  const format = (value: number) => value.toFixed(decimals).replace(/\.0+$/, '');
  if (ratio > 1.05) return `${first} ${about}${format(ratio)}× more important`;
  if (ratio < 1 / 1.05) return `${second} ${about}${format(1 / ratio)}× more important`;
  return `${about}equal`.trim();
};
