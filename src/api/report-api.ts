import AxiosAPI from "./axios-api";
import {
  AdhocFieldCatalogue,
  AdhocReportRequest,
  AdhocRow,
  GranteeReportRow,
  GranteesReportParams,
  ReportDownload,
  ReportExportFormat,
  ReportFilters,
  ReportPage,
  ReportPaging,
  SponsorRow,
  SponsorsReportParams,
} from "@/types/report.types";

type QueryParams = Record<string, string | number>;

/** Turns shared filters into the backend's query format (comma lists, no empty values). */
const filterParams = ({ sponsorshipIds, academicYear, semester, yearLevels }: ReportFilters): QueryParams => {
  const params: QueryParams = {};
  if (sponsorshipIds.length) params.sponsorship_ids = sponsorshipIds.join(",");
  if (academicYear) {
    params.academic_year = academicYear;
    if (semester) params.semester = semester;
  }
  if (yearLevels.length) params.year_levels = yearLevels.join(",");
  return params;
};

// Mirrors the backend's file naming; used when CORS hides Content-Disposition from the browser.
const exportFilename = (prefix: string, format: ReportExportFormat) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
  return `${prefix}-${today}.${format}`;
};

// The sponsors report ignores year levels (report_api.yaml), so they are never sent.
const sponsorsParams = ({ availability, ...filters }: SponsorsReportParams): QueryParams => ({
  ...filterParams({ ...filters, yearLevels: [] }),
  ...(availability ? { availability } : {}),
});

const granteesParams = ({ type, ...filters }: GranteesReportParams): QueryParams => ({
  ...filterParams(filters),
  type,
});

export default class ReportAPIService extends AxiosAPI {
  constructor() {
    super({ resourcePath: "/api/v1/reports" });
  }

  async getSponsorsReport(params: SponsorsReportParams, paging: ReportPaging): Promise<ReportPage<SponsorRow>> {
    try {
      return await this.get({ path: "/sponsors", params: { ...sponsorsParams(params), ...paging } });
    } catch (error) {
      console.error("Error loading the sponsors report");
      throw error;
    }
  }

  async getGranteesReport(params: GranteesReportParams, paging: ReportPaging): Promise<ReportPage<GranteeReportRow>> {
    try {
      return await this.get({ path: "/grantees", params: { ...granteesParams(params), ...paging } });
    } catch (error) {
      console.error("Error loading the grantees report");
      throw error;
    }
  }

  async getAdhocFields(): Promise<AdhocFieldCatalogue> {
    try {
      return await this.get({ path: "/adhoc/fields" });
    } catch (error) {
      console.error("Error loading the ad hoc report fields");
      throw error;
    }
  }

  async getAdhocReport(body: AdhocReportRequest, paging: ReportPaging): Promise<ReportPage<AdhocRow>> {
    try {
      return await this.post({ path: "/adhoc", params: paging, body: { ...body, format: "json" } });
    } catch (error) {
      console.error("Error loading the ad hoc report");
      throw error;
    }
  }

  async exportSponsors(params: SponsorsReportParams, format: ReportExportFormat): Promise<ReportDownload> {
    try {
      return await this.download("get", { path: "/sponsors", params: { ...sponsorsParams(params), format } }, exportFilename("available-sponsors", format));
    } catch (error) {
      console.error("Error exporting the sponsors report");
      throw error;
    }
  }

  async exportGrantees(params: GranteesReportParams, format: ReportExportFormat): Promise<ReportDownload> {
    try {
      return await this.download("get", { path: "/grantees", params: { ...granteesParams(params), format } }, exportFilename(`grantees-${params.type}`, format));
    } catch (error) {
      console.error("Error exporting the grantees report");
      throw error;
    }
  }

  async exportRanking(sponsorshipId: string, format: ReportExportFormat): Promise<ReportDownload> {
    try {
      return await this.download("get", { path: `/ranking/${sponsorshipId}`, params: { format } }, exportFilename("ranking-results", format));
    } catch (error) {
      console.error("Error exporting the ranking");
      throw error;
    }
  }

  async exportAdhoc(body: AdhocReportRequest, format: ReportExportFormat): Promise<ReportDownload> {
    try {
      return await this.download("post", { path: "/adhoc", body: { ...body, format } }, exportFilename("adhoc-report", format));
    } catch (error) {
      console.error("Error exporting the ad hoc report");
      throw error;
    }
  }
}
