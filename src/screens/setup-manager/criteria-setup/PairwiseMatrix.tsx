'use client';

import { useState } from 'react';
import { FormikProps } from 'formik';
import { Criteria, DataSourceColumn, Preference } from './CriteriaSetup.types';
import {
  checkConsistency,
  comparisonParts,
  CR_LIMIT,
  describeComparison,
  describeRatio,
  fromSlider,
  listPairs,
  pairKey,
  syncPairs,
  toSlider,
} from './pairwise';
import Select from '@/components/Inputs/Select';
import {
  DATA_SOURCE_OPTIONS,
  FORMULA_TYPE_OPTIONS,
  PREFERENCE_OPTIONS,
} from '@/utils/constant';
import { capitalizeAndSpace } from '@/utils/helpers';
import Button from "@/components/Button";
import { RiDeleteBin5Line } from "react-icons/ri";

interface Props {
  formik: FormikProps<{
    criterionCategoryId: string;
    criteria: Criteria[];
    pairwise: Record<string, number>;
  }>;
  studentColumns: DataSourceColumn[];
  sponsorAppColumns: DataSourceColumn[];
  allCriterions: any;
  /** Category name of a criterion, shown as a caption on the comparison cards. */
  categoryOf?: (name: string) => string | undefined;
}

const TABLE_OPTIONS = ['student', 'sponsorshipApplications'];

// Slider tick labels: 9 7 5 3 1 3 5 7 9 at positions -8, -6 ... 8.
const TICKS = [-8, -6, -4, -2, 0, 2, 4, 6, 8];

export default function PairwiseMatrix({ formik, studentColumns, sponsorAppColumns, allCriterions, categoryOf }: Props) {
  const { values, setFieldValue } = formik;
  const [selectedColumn, setSelectedColumn] = useState<string>('');
  const criteriaNames = values.criteria.map((c) => c.name);
  // Recomputed on every slider move; the API repeats the check when saving.
  const live = checkConsistency(criteriaNames, values.pairwise);
  const labelFor = (name: string) =>
    values.criteria.find((c) => c.name === name)?.label || capitalizeAndSpace(name);

  // GWA columns fix the preference (SHS higher is better, College lower is better).
  const fixedPreferenceByColumn = new Map<string, Preference>(
    [...studentColumns, ...sponsorAppColumns]
      .filter((col) => col.fixedPreference)
      .map((col) => [col.name, col.fixedPreference as Preference])
  );
  const fixedPreferenceOf = (criterion: Criteria) =>
    (criterion.requiredColumns || [])
      .map((rc) => fixedPreferenceByColumn.get(rc.column))
      .find(Boolean);

  const handleAddCriterion = () => {
    if (!selectedColumn) return;

    // Avoid duplicates
    if (criteriaNames.includes(selectedColumn)) {
      alert('This criterion is already added.');
      return;
    }

    const newCriterion: Criteria = {
      name: selectedColumn,
      label: capitalizeAndSpace(selectedColumn),
      dataSource: 'CUSTOM_INPUT',
      preference: 'MAX',
      formulaType: null,
      requiredColumns: [],
    };

    const updatedCriteria = [...values.criteria, newCriterion];

    setFieldValue('criteria', updatedCriteria);
    setFieldValue('pairwise', syncPairs(updatedCriteria.map((c) => c.name), values.pairwise));
    setSelectedColumn(''); // reset dropdown
  };

  // --- REMOVE CRITERION ---
  const handleRemoveCriterion = (index: number) => {
    const updatedCriteria = values.criteria.filter((_, i) => i !== index);

    setFieldValue('criteria', updatedCriteria);
    setFieldValue('pairwise', syncPairs(updatedCriteria.map((c) => c.name), values.pairwise));
  };

  return (
    <div className="dark:border-gray-800 lg:p-6 bg-white dark:bg-slate-800 shadow-sm rounded-xl p-8 space-y-10">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Criteria Configuration
          </h3>
          <div className="flex gap-3 items-center">
            <Select
              id="criterion"
              name="criterion"
              label=""
              options={allCriterions.map((col: any) => ({
                label: capitalizeAndSpace(col.name),
                value: col.name,
              }))}
              isMultiple={false}
              value={
                selectedColumn
                ? {
                    label: capitalizeAndSpace(selectedColumn),
                    value: selectedColumn,
                  }
                : null
              }
              onChange={(option) => setSelectedColumn(option?.value || '')}
              className='w-70'
            />

            <button
              type="button"
              onClick={handleAddCriterion}
              disabled={!selectedColumn}
              className={`${
                selectedColumn
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-warning cursor-not-allowed'
              } text-white px-4 py-2 rounded-md text-sm`}
            >
              + Add Criterion
            </button>
          </div>
        </div>

        {/* --- CRITERIA CONFIG FORM --- */}
        <div className="space-y-6">
          {values.criteria.map((criterion, index) => (
            <div
              key={index}
              className="border rounded-lg p-5 space-y-5 relative"
            >
              <Button 
                className="absolute top-4 right-4 text-red-600 text-sm" 
                onClick={() => handleRemoveCriterion(index)} 
                variants="text" 
                startIcon={<RiDeleteBin5Line 
                title="Delete" 
                size={20}
              />}
                >Remove
              </Button>

              <div style={{marginTop: 0}} className="grid grid-cols-2 gap-4">
                <p className="font-medium">{criterion.label}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Data Source */}
                <Select
                  id={`criteria.${index}.dataSource`}
                  name={`criteria.${index}.dataSource`}
                  label="Data Source"
                  options={DATA_SOURCE_OPTIONS}
                  isMultiple={false}
                  value={
                    DATA_SOURCE_OPTIONS.find(
                      (opt) => opt.value === criterion.dataSource,
                    ) || null
                  }
                  onChange={(option) => {
                    setFieldValue(`criteria.${index}.dataSource`, option?.value);
                    if (option?.value !== 'COMPUTED') {
                      setFieldValue(`criteria.${index}.requiredColumns`, null);
                      setFieldValue(`criteria.${index}.formulaType`, null);
                    } else {
                      setFieldValue(`criteria.${index}.requiredColumns`, []);
                    }
                  }}
                />

                {/* Preference */}
                <div>
                  <Select
                    id={`criteria.${index}.preference`}
                    name={`criteria.${index}.preference`}
                    label="Preference"
                    options={PREFERENCE_OPTIONS}
                    isMultiple={false}
                    disabled={Boolean(fixedPreferenceOf(criterion))}
                    value={
                      PREFERENCE_OPTIONS.find(
                        (opt) => opt.value === (fixedPreferenceOf(criterion) || criterion.preference),
                      ) || null
                    }
                    onChange={(option) =>
                      setFieldValue(
                        `criteria.${index}.preference`,
                        option ? option.value : null,
                      )
                    }
                  />
                  {fixedPreferenceOf(criterion) && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Fixed for this GWA column</p>
                  )}
                </div>

                {/* Formula Type */}
                {criterion.dataSource === 'COMPUTED' && (
                  <Select
                    id={`criteria.${index}.formulaType`}
                    name={`criteria.${index}.formulaType`}
                    label="Formula Type"
                    options={FORMULA_TYPE_OPTIONS}
                    isMultiple={false}
                    value={
                      FORMULA_TYPE_OPTIONS.find(
                        (opt) => opt.value === criterion.formulaType,
                      ) || null
                    }
                    onChange={(option) =>
                      setFieldValue(
                        `criteria.${index}.formulaType`,
                        option ? option.value : null,
                      )
                    }
                  />
                )}
              </div>

              {(criterion.dataSource === 'COMPUTED' || criterion.dataSource === 'COLUMN') && (
                <div className="bg-gray-50 py-4 rounded-lg space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Required Columns</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const currentCols = criterion.requiredColumns || [];
                        if (criterion.dataSource === 'COLUMN' && currentCols.length >= 1) {
                          alert('You can only add one column for COLUMN data source.');
                          return;
                        }
                        setFieldValue(`criteria.${index}.requiredColumns`, [
                          ...currentCols,
                          { table: '', column: '' },
                        ]);
                      }}
                      className="text-sm bg-black text-white px-3 py-1 rounded-md"
                    >
                      + Add Column
                    </button>
                  </div>

                  {criterion.requiredColumns?.map((col, rIndex) => (
                    <div
                      key={rIndex}
                      className="grid grid-cols-3 gap-4 items-center"
                    >
                      <Select
                        id={`criteria.${index}.requiredColumns.${rIndex}.table`}
                        name={`criteria.${index}.requiredColumns.${rIndex}.table`}
                        label=""
                        options={TABLE_OPTIONS.map((col) => ({
                          label: col === 'sponsorshipApplications' ? 'Sponsorship Application' : capitalizeAndSpace(col),
                          value: col,
                        }))}
                        isMultiple={false}
                        value={
                          col.table                            ? {
                              label: col.table === 'sponsorshipApplications' ? 'Sponsorship Application' : capitalizeAndSpace(col.table),
                              value: col.table,
                            }
                          : null
                        }
                        onChange={(option) =>
                          setFieldValue(
                            `criteria.${index}.requiredColumns.${rIndex}.table`,
                            option?.value || '',
                          )
                        }
                      />

                      <Select
                        id={`criteria.${index}.requiredColumns.${rIndex}.column`}
                        name={`criteria.${index}.requiredColumns.${rIndex}.column`}
                        label=""
                        options={
                          col.table === 'sponsorshipApplications' ? sponsorAppColumns.map((col: { name: string; }) => ({
                            label: capitalizeAndSpace(col.name),
                            value: col.name,
                          })) : studentColumns.map((col: { name: string; }) => ({
                            label: capitalizeAndSpace(col.name),
                            value: col.name,
                          }))
                        }
                        isMultiple={false}
                        value={
                          col.column                            ? {
                              label: capitalizeAndSpace(col.column),
                              value: col.column,
                            }
                          : null
                        }
                        onChange={(option) => {
                          const column = option?.value || '';
                          setFieldValue(
                            `criteria.${index}.requiredColumns.${rIndex}.column`,
                            column,
                          );
                          const fixed = fixedPreferenceByColumn.get(column);
                          if (fixed) setFieldValue(`criteria.${index}.preference`, fixed);
                        }}
                      />

                      <Button 
                        className="text-red-600 text-sm"
                        onClick={() => {
                          const updated =
                            criterion.requiredColumns?.filter(
                              (_, i) => i !== rIndex,
                            ) || [];
                          setFieldValue(
                            `criteria.${index}.requiredColumns`,
                            updated,
                          );
                        }}
                        variants="text" 
                        startIcon={<RiDeleteBin5Line 
                        title="Remove" 
                        size={20}
                      />}
                        >Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* --- PAIRWISE COMPARISONS --- */}
      <div>
        <h3 className="text-lg font-semibold mb-1">Head-to-Head Comparisons</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Slide toward the criterion that matters more: 1 is equal, 9 is extremely more important.
        </p>

        {criteriaNames.length < 2 ? (
          <p className="text-sm">Add at least two criteria to compare.</p>
        ) : (
          <div className="flex flex-col gap-4">
            <div
              aria-live="polite"
              className={`rounded-md border px-4 py-3 text-sm ${
                live.isConsistent
                  ? 'border-success bg-success/10'
                  : 'border-danger bg-danger/10'
              }`}
            >
              {criteriaNames.length === 2 ? (
                <p><strong>Live check:</strong> with two criteria the comparison is always consistent.</p>
              ) : (
                <>
                  <p>
                    <strong>Live check: CR = {live.cr.toFixed(2)}</strong>{' '}
                    <span className={live.isConsistent ? 'font-semibold text-success' : 'font-semibold text-danger'}>
                      {live.isConsistent ? 'Consistent' : 'Inconsistent'}
                    </span>{' '}
                    (it must be {CR_LIMIT.toFixed(2)} or less to save).
                  </p>
                  {!live.isConsistent && live.worstPair && (
                    <p className="mt-1">
                      Start with <strong>{labelFor(live.worstPair.first)}</strong> vs{' '}
                      <strong>{labelFor(live.worstPair.second)}</strong>: you rated{' '}
                      {describeRatio(labelFor(live.worstPair.first), labelFor(live.worstPair.second), live.worstPair.given, 0)},
                      but your other ratings suggest{' '}
                      {describeRatio(labelFor(live.worstPair.first), labelFor(live.worstPair.second), live.worstPair.implied)}.
                    </p>
                  )}
                </>
              )}
            </div>

            {listPairs(criteriaNames).map(([first, second], pairIndex, pairs) => {
              const key = pairKey(first, second);
              const value = values.pairwise[key] ?? 1;
              const position = toSlider(value);
              const firstLabel = labelFor(first);
              const secondLabel = labelFor(second);
              const parts = comparisonParts(firstLabel, secondLabel, value);
              const sentence = describeComparison(firstLabel, secondLabel, value);
              const needsReview =
                !live.isConsistent && live.worstPair?.first === first && live.worstPair?.second === second;

              const criterionBox = (name: string, label: string, favoured: boolean, alignRight: boolean) => (
                <div
                  className={`flex-1 rounded-md border px-4 py-2 ${alignRight ? 'text-right' : ''} ${
                    favoured
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-stroke bg-gray-2 dark:border-strokedark dark:bg-meta-4'
                  }`}
                >
                  {categoryOf?.(name) && (
                    <p className="text-xs uppercase tracking-wide opacity-75">{categoryOf(name)}</p>
                  )}
                  <p className="font-semibold text-black dark:text-white">{label}</p>
                </div>
              );

              return (
                <div
                  key={key}
                  className={`rounded-lg border p-4 space-y-3 ${
                    needsReview ? 'border-2 border-danger' : 'border-stroke dark:border-strokedark'
                  }`}
                >
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Comparison {pairIndex + 1} of {pairs.length}
                      {needsReview && <span className="ml-2 font-semibold text-danger">Review this pair</span>}
                    </span>
                    <span className="font-medium text-primary">
                      Selected Rating: {parts.favoured ? `${parts.favoured} = ${parts.intensity}` : 'Equal = 1'}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {criterionBox(first, firstLabel, position < 0, false)}
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">VS</span>
                    {criterionBox(second, secondLabel, position > 0, true)}
                  </div>

                  <div>
                    <div className="flex justify-center text-xs text-gray-400" aria-hidden="true">|</div>
                    <input
                      type="range"
                      min={-8}
                      max={8}
                      step={1}
                      value={position}
                      aria-label={`${firstLabel} versus ${secondLabel}`}
                      aria-valuetext={sentence}
                      // Whole record, not a dotted path: criterion names may contain dots.
                      onChange={(e) => setFieldValue('pairwise', { ...values.pairwise, [key]: fromSlider(Number(e.target.value)) })}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-xs" aria-hidden="true">
                      {TICKS.map((tick) => (
                        <span
                          key={tick}
                          className={tick === position ? 'font-bold text-primary' : 'text-gray-500 dark:text-gray-400'}
                        >
                          {Math.abs(tick) + 1}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="rounded-md bg-gray-2 px-4 py-2 text-center text-sm dark:bg-meta-4">
                    {parts.favoured ? (
                      <>
                        <strong>{parts.favoured}</strong> is{' '}
                        <strong>{parts.phrase} ({parts.intensity})</strong> than <strong>{parts.other}</strong>.
                      </>
                    ) : (
                      <>
                        <strong>{firstLabel}</strong> and <strong>{secondLabel}</strong> are{' '}
                        <strong>{parts.phrase} (1)</strong>.
                      </>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
