"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import Select from "@/components/Inputs/Select/Select";
import { ReportAPIService } from "@/api";
import { EMPTY_REPORT_FILTERS, SponsorAvailability, SponsorsReportParams } from "@/types/report.types";
import ExportButtons from "./ExportButtons";
import ReportFilters from "./ReportFilters";
import ReportTable from "./ReportTable";
import { Option } from "./reportHelpers";
import useReportPage from "./useReportPage";

const api = new ReportAPIService();

const AVAILABILITY_OPTIONS: Option[] = [
  { value: "", label: "All" },
  { value: "available", label: "Available" },
  { value: "full", label: "Full" },
];

interface SponsorsReportProps {
  sponsorshipOptions: Option[];
  academicYearOptions: Option[];
}

const SponsorsReport = ({ sponsorshipOptions, academicYearOptions }: SponsorsReportProps) => {
  const [draft, setDraft] = useState<SponsorsReportParams>({ ...EMPTY_REPORT_FILTERS });
  const { report, applied, perPage, tableKey, shownPage, loading, error, run, changePage, changeRowsPerPage } = useReportPage(
    (params: SponsorsReportParams, paging) => api.getSponsorsReport(params, paging),
    "Unable to load the sponsors report."
  );

  useEffect(() => {
    run({ ...EMPTY_REPORT_FILTERS });
    // Load the unfiltered first page once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ReportFilters
        idPrefix="sponsors"
        value={draft}
        onChange={(filters) => setDraft({ ...draft, ...filters })}
        onApply={() => run(draft)}
        sponsorshipOptions={sponsorshipOptions}
        academicYearOptions={academicYearOptions}
        submitDisabled={loading}
        showYearLevel={false}
      >
        <Select
          name="sponsors-availability"
          label="Availability"
          options={AVAILABILITY_OPTIONS}
          value={AVAILABILITY_OPTIONS.find((option) => option.value === (draft.availability ?? "")) ?? AVAILABILITY_OPTIONS[0]}
          onChange={(selected) => setDraft({ ...draft, availability: (selected?.value || undefined) as SponsorAvailability | undefined })}
        />
      </ReportFilters>
      <ExportButtons disabled={!applied || loading} onExport={(format) => api.exportSponsors(applied!, format)} />
      {error && <div className="mb-5"><Alert variant="error" title="Error" message={error} showLink={false} /></div>}
      <ReportTable report={report} loading={loading} perPage={perPage} tableKey={tableKey} shownPage={shownPage} onChangePage={changePage} onChangeRowsPerPage={changeRowsPerPage} />
    </>
  );
};

export default SponsorsReport;
