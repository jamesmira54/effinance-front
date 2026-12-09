import { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { AcademicAPIService, ReportAPIService } from "@/api";
import { EMPTY_REPORT_FILTERS } from "@/types/report.types";
import ReportsScreen from "@/screens/reports/ReportsScreen";

export const metadata: Metadata = { title: "Effinance - Reports" };

const ReportsPage = async () => {
  const reportAPI = new ReportAPIService();
  // The sponsors report (max page size) supplies the sponsorship picker, already scoped to the caller.
  const [academicYears, sponsors, adhocFields] = await Promise.all([
    new AcademicAPIService().getAllAcademicYears().catch(() => null),
    reportAPI.getSponsorsReport({ ...EMPTY_REPORT_FILTERS }, { offset: 0, limit: 500 }).catch(() => null),
    reportAPI.getAdhocFields().catch(() => null),
  ]);

  return (
    <>
      <Breadcrumb pageName="Reports" />
      <ReportsScreen serverData={{ academicYears, sponsors, adhocFields }} />
    </>
  );
};

export default ReportsPage;
