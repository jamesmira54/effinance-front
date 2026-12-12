"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import Select from "@/components/Inputs/Select/Select";
import { ReportAPIService } from "@/api";
import { EMPTY_REPORT_FILTERS, GranteeReportType, GranteesReportParams } from "@/types/report.types";
import ExportButtons from "./ExportButtons";
import ReportFilters from "./ReportFilters";
import ReportTable from "./ReportTable";
import { Option } from "./reportHelpers";
import useReportPage from "./useReportPage";

const api = new ReportAPIService();

export const GRANTEE_TYPE_OPTIONS: Option[] = [
  { value: "all", label: "All Grantees" },
  { value: "active", label: "Active" },
  { value: "delisted", label: "Delisted" },
  { value: "graduated", label: "Graduated" },
];

interface GranteesReportProps {
  sponsorshipOptions: Option[];
  academicYearOptions: Option[];
}

const GranteesReport = ({ sponsorshipOptions, academicYearOptions }: GranteesReportProps) => {
  const [draft, setDraft] = useState<GranteesReportParams>({ ...EMPTY_REPORT_FILTERS, type: "all" });
  const { report, applied, perPage, tableKey, shownPage, loading, error, run, changePage, changeRowsPerPage } = useReportPage(
    (params: GranteesReportParams, paging) => api.getGranteesReport(params, paging),
    "Unable to load the grantees report."
  );

  useEffect(() => {
    run({ ...EMPTY_REPORT_FILTERS, type: "all" });
    // Load the unfiltered first page once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The list type changes the report's columns, so apply it immediately.
  const changeType = (type: GranteeReportType) => {
    const next = { ...draft, type };
    setDraft(next);
    run(next);
  };

  return (
    <>
      <ReportFilters
        idPrefix="grantees"
        value={draft}
        onChange={(filters) => setDraft({ ...draft, ...filters })}
        onApply={() => run(draft)}
        sponsorshipOptions={sponsorshipOptions}
        academicYearOptions={academicYearOptions}
        submitDisabled={loading}
      >
        <Select
          name="grantees-type"
          label="Grantees"
          options={GRANTEE_TYPE_OPTIONS}
          value={GRANTEE_TYPE_OPTIONS.find((option) => option.value === draft.type) ?? GRANTEE_TYPE_OPTIONS[0]}
          onChange={(selected) => changeType((selected?.value || "all") as GranteeReportType)}
        />
      </ReportFilters>
      <ExportButtons disabled={!applied || loading} onExport={(format) => api.exportGrantees(applied!, format)} />
      {error && <div className="mb-5"><Alert variant="error" title="Error" message={error} showLink={false} /></div>}
      <ReportTable report={report} loading={loading} perPage={perPage} tableKey={tableKey} shownPage={shownPage} onChangePage={changePage} onChangeRowsPerPage={changeRowsPerPage} />
    </>
  );
};

export default GranteesReport;
