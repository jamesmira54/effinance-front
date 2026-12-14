'use client';

import { CriteriaConsistency } from './CriteriaSetup.types';

interface ConsistencyPanelProps {
  consistency: CriteriaConsistency | null | undefined;
  labelFor: (name: string) => string;
}

const CR_LIMIT = 0.1;

/** Saaty value as people read it: whole numbers, or 1/n when below 1. */
const formatRating = (value: number, decimals: number) =>
  value >= 1 ? value.toFixed(decimals).replace(/\.0+$/, '') : `1/${(1 / value).toFixed(decimals).replace(/\.0+$/, '')}`;

// Full class names so Tailwind keeps them in the build.
const TONES = {
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  warning: 'bg-warning/10 text-warning',
};

const pill = (tone: keyof typeof TONES) =>
  `inline-block rounded-full px-3 py-1 text-sm font-medium ${TONES[tone]}`;

export default function ConsistencyPanel({ consistency, labelFor }: ConsistencyPanelProps) {
  const weights = consistency
    ? Object.entries(consistency.weights || {}).sort(([, a], [, b]) => b - a)
    : [];

  return (
    <section
      aria-labelledby="consistency-heading"
      className="dark:border-gray-800 bg-white dark:bg-slate-800 shadow-sm rounded-xl p-8 space-y-5"
    >
      <h3 id="consistency-heading" className="text-lg font-semibold">
        Calculated Criteria Weights &amp; Consistency Ratio (CR) Validation
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">Based on the last saved comparisons.</p>

      {!consistency ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No comparisons saved yet. Save the criteria to see the consistency ratio and weights.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {!consistency.complete ? (
              <>
                <span className={pill('warning')}>Incomplete</span>
                <span className="text-sm">Some pairs of criteria have not been compared yet.</span>
              </>
            ) : (
              <>
                <span className="font-medium">CR = {consistency.cr.toFixed(2)}</span>
                <span className={pill(consistency.isConsistent ? 'success' : 'danger')}>
                  {consistency.isConsistent ? 'Passes' : 'Fails'}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  The consistency ratio must be {CR_LIMIT.toFixed(2)} or less.
                </span>
              </>
            )}
          </div>

          {consistency.complete && !consistency.isConsistent && consistency.worstPair && (
            <p className="text-sm">
              Start by reviewing &ldquo;{labelFor(consistency.worstPair.criterionA)}&rdquo; vs &ldquo;
              {labelFor(consistency.worstPair.criterionB)}&rdquo;: you rated it{' '}
              {formatRating(consistency.worstPair.given, 0)}, the other comparisons imply about{' '}
              {formatRating(consistency.worstPair.implied, 1)}.
            </p>
          )}

          {weights.length > 0 && (
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Calculated criteria weights</caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="py-2">Criterion</th>
                  <th scope="col" className="py-2">Calculated Weight</th>
                  <th scope="col" className="py-2 w-1/2">Visual Weight Distribution</th>
                </tr>
              </thead>
              <tbody>
                {weights.map(([name, weight]) => {
                  const percent = weight * 100;
                  return (
                    <tr key={name} className="border-b last:border-b-0">
                      <td className="py-2">{labelFor(name)}</td>
                      <td className="py-2">{percent.toFixed(1)}%</td>
                      <td className="py-2">
                        <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700" aria-hidden="true">
                          <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, percent)}%` }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
