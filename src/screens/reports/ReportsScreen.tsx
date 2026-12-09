"use client";

import { useMemo, useState } from "react";
import Alert from "@/components/Alert";
import { APIAcademicYearProps } from "@/types/academics.types";
import { AdhocFieldCatalogue, ReportPage, SponsorRow } from "@/types/report.types";
import AdhocReport from "./AdhocReport";
import GranteesReport from "./GranteesReport";
import { academicYearOptions, sponsorshipOptions } from "./reportHelpers";
import SponsorsReport from "./SponsorsReport";

export interface ReportsServerData {
  academicYears: APIAcademicYearProps[] | null;
  sponsors: ReportPage<SponsorRow> | null;
  adhocFields: AdhocFieldCatalogue | null;
}

type ReportTab = "sponsors" | "grantees" | "adhoc";

const TABS: { value: ReportTab; label: string; description: string }[] = [
  { value: "sponsors", label: "Available Sponsors", description: "Slots, awarded grantees and remaining availability" },
  { value: "grantees", label: "Grantee Lists", description: "All, active, delisted or graduated grantees" },
  { value: "adhoc", label: "Ad Hoc Report", description: "Choose the fields to include" },
];

const ReportsScreen = ({ serverData }: { serverData: ReportsServerData }) => {
  const [tab, setTab] = useState<ReportTab>("sponsors");
  const sponsorships = useMemo(() => sponsorshipOptions(serverData.sponsors?.rows ?? []), [serverData.sponsors]);
  const years = useMemo(() => academicYearOptions(serverData.academicYears ?? []), [serverData.academicYears]);

  // Both report requests failing means the backend refused this user (or is down).
  if (!serverData.sponsors && !serverData.adhocFields) {
    return <Alert variant="error" title="Reports unavailable" message="Reports could not be loaded. You may not have access to reports." showLink={false} />;
  }

  const shared = { sponsorshipOptions: sponsorships, academicYearOptions: years };

  return (
    <>
      <div role="tablist" className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`rounded-lg border p-4 text-left transition ${tab === item.value ? "border-primary bg-primary text-white" : "border-stroke bg-white hover:border-primary dark:border-strokedark dark:bg-boxdark"}`}
          >
            <span className="block font-semibold">{item.label}</span>
            <span className={`mt-1 block text-xs ${tab === item.value ? "text-white/80" : "text-gray-500"}`}>{item.description}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="rounded-lg bg-white p-5 shadow-default dark:bg-boxdark">
        {tab === "sponsors" && <SponsorsReport {...shared} />}
        {tab === "grantees" && <GranteesReport {...shared} />}
        {tab === "adhoc" && <AdhocReport catalogue={serverData.adhocFields} {...shared} />}
      </div>
    </>
  );
};

export default ReportsScreen;
