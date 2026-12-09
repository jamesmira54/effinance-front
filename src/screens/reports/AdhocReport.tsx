"use client";

import { useMemo, useState } from "react";
import Alert from "@/components/Alert";
import Select from "@/components/Inputs/Select/Select";
import { ReportAPIService } from "@/api";
import { AdhocField, AdhocFieldCatalogue, AdhocReportRequest, EMPTY_REPORT_FILTERS, GranteeReportType, GranteesReportParams } from "@/types/report.types";
import ExportButtons from "./ExportButtons";
import { GRANTEE_TYPE_OPTIONS } from "./GranteesReport";
import ReportFilters from "./ReportFilters";
import ReportTable from "./ReportTable";
import { Option } from "./reportHelpers";
import useReportPage from "./useReportPage";

const api = new ReportAPIService();
const DEFAULT_SORT: Option = { value: "", label: "Default order" };

interface AdhocReportProps {
  catalogue: AdhocFieldCatalogue | null;
  sponsorshipOptions: Option[];
  academicYearOptions: Option[];
}

const toRequest = (filters: GranteesReportParams, fields: string[], sort: string): AdhocReportRequest => ({
  fields,
  type: filters.type,
  sponsorshipIds: filters.sponsorshipIds,
  academicYear: filters.academicYear || undefined,
  semester: filters.academicYear && filters.semester ? filters.semester : undefined,
  yearLevels: filters.yearLevels,
  sort: sort || undefined,
});

const groupFields = (fields: AdhocField[]) =>
  fields.reduce<{ group: string; fields: AdhocField[] }[]>((groups, field) => {
    const last = groups[groups.length - 1];
    if (last?.group === field.group) last.fields.push(field);
    else groups.push({ group: field.group, fields: [field] });
    return groups;
  }, []);

const AdhocReport = ({ catalogue, sponsorshipOptions, academicYearOptions }: AdhocReportProps) => {
  const [draft, setDraft] = useState<GranteesReportParams>({ ...EMPTY_REPORT_FILTERS, type: "all" });
  const [selected, setSelected] = useState<string[]>([]);
  const [sort, setSort] = useState("");
  const { report, applied, perPage, tableKey, shownPage, loading, error, run, changePage, changeRowsPerPage } = useReportPage(
    (request: AdhocReportRequest, paging) => api.getAdhocReport(request, paging),
    "Unable to generate the ad hoc report."
  );

  const groups = useMemo(() => groupFields(catalogue?.fields ?? []), [catalogue]);
  const labelOf = (key: string) => catalogue?.fields.find((field) => field.key === key)?.label ?? key;

  const sortOptions: Option[] = [
    DEFAULT_SORT,
    ...[...(catalogue?.fixedColumns ?? []), ...selected.map((key) => ({ key, label: labelOf(key) }))].flatMap((column) => [
      { value: `${column.key}:asc`, label: `${column.label} (ascending)` },
      { value: `${column.key}:desc`, label: `${column.label} (descending)` },
    ]),
  ];

  if (!catalogue) {
    return <Alert variant="error" title="Error" message="The ad hoc report fields could not be loaded." showLink={false} />;
  }

  const toggleField = (key: string) => {
    if (selected.includes(key)) {
      setSelected(selected.filter((item) => item !== key));
      if (sort.startsWith(`${key}:`)) setSort("");
    } else {
      setSelected([...selected, key]);
    }
  };

  const appliedColumns = catalogue.fixedColumns.length + (applied?.fields.length ?? 0);
  const pdfDisabledReason = applied && appliedColumns > catalogue.maxPdfColumns
    ? `PDF allows at most ${catalogue.maxPdfColumns} columns. Remove fields or export to Excel.`
    : undefined;

  return (
    <>
      <div className="mb-5">
        <p className="mb-2 text-sm font-medium text-black dark:text-white">Always included</p>
        <div className="flex flex-wrap gap-2">
          {catalogue.fixedColumns.map((column) => (
            <span key={column.key} className="rounded-full bg-gray-2 px-3 py-1 text-xs font-medium dark:bg-meta-4">{column.label}</span>
          ))}
        </div>
      </div>
      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-medium text-black dark:text-white">Fields (columns appear in the order you check them)</legend>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.map(({ group, fields }) => (
            <div key={group} className="rounded border border-stroke p-3 dark:border-strokedark">
              <p className="mb-2 text-sm font-semibold">{group}</p>
              {fields.map((field) => (
                <label key={field.key} className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
                  <input type="checkbox" checked={selected.includes(field.key)} onChange={() => toggleField(field.key)} />
                  {field.label}
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>
      <ReportFilters
        idPrefix="adhoc"
        value={draft}
        onChange={(filters) => setDraft({ ...draft, ...filters })}
        onApply={() => run(toRequest(draft, selected, sort))}
        sponsorshipOptions={sponsorshipOptions}
        academicYearOptions={academicYearOptions}
        submitLabel="Generate"
        submitDisabled={loading || selected.length === 0}
      >
        <Select
          name="adhoc-type"
          label="Grantees"
          options={GRANTEE_TYPE_OPTIONS}
          value={GRANTEE_TYPE_OPTIONS.find((option) => option.value === draft.type) ?? GRANTEE_TYPE_OPTIONS[0]}
          onChange={(option) => setDraft({ ...draft, type: (option?.value || "all") as GranteeReportType })}
        />
        <Select
          name="adhoc-sort"
          label="Sort By"
          options={sortOptions}
          value={sortOptions.find((option) => option.value === sort) ?? DEFAULT_SORT}
          onChange={(option) => setSort(String(option?.value ?? ""))}
        />
      </ReportFilters>
      {selected.length === 0 && <p className="-mt-3 mb-5 text-xs text-body dark:text-bodydark">Select at least one field.</p>}
      <ExportButtons disabled={!applied || loading} pdfDisabledReason={pdfDisabledReason} onExport={(format) => api.exportAdhoc(applied!, format)} />
      {error && <div className="mb-5"><Alert variant="error" title="Error" message={error} showLink={false} /></div>}
      {(applied || loading) && <ReportTable report={report} loading={loading} perPage={perPage} tableKey={tableKey} shownPage={shownPage} onChangePage={changePage} onChangeRowsPerPage={changeRowsPerPage} />}
    </>
  );
};

export default AdhocReport;
