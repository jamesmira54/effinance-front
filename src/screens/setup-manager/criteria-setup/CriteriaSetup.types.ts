export type DataSource = 'CUSTOM_INPUT' | 'COMPUTED' | 'COLUMN';
export type Preference = 'MAX' | 'MIN';
export type FormulaType = 'SUM' | 'AVG' | null;

export interface RequiredColumn {
  table: string;
  column: string;
}

export interface Criteria {
  name: string;
  label: string;
  dataSource: DataSource;
  formulaType: FormulaType;
  preference: Preference;
  requiredColumns: RequiredColumn[] | null;
}

export interface Pairwise {
  criteriaNameA: string;
  criteriaNameB: string;
  value: number;
}

export interface InitialPairwise {
  criterionAName: string;
  criterionBName: string;
  value: number;
}
export interface CriteriaPayload {
  criterionCategoryId: string;
  criteria: Criteria[];
  pairwise: Pairwise[];
}

export interface CriteriaFormValues {
  criterionCategoryId: string;
  criteria: Criteria[];
  pairwiseValues: Record<string, number>;
}

export interface CriterionCategory {
  id: string;
  name: string;
  criterions: CriterionCategory[];
}

export interface DataSourceColumn {
  name: string;
  /** Set for GWA columns, whose scale fixes the preference (SHS MAX, College MIN). */
  fixedPreference?: Preference;
}

export interface CriteriaColumnData {
  name: string;
  columns: DataSourceColumn[];
}

/** AHP consistency of the saved comparisons, from GET /coordinator/:id. */
export interface CriteriaConsistency {
  complete: boolean;
  cr: number;
  isConsistent: boolean;
  worstPair: { criterionA: string; criterionB: string; given: number; implied: number } | null;
  weights: Record<string, number>;
}