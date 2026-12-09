export type ReportFormat = "json" | "pdf" | "xlsx";
export type ReportExportFormat = Exclude<ReportFormat, "json">;
export type GranteeReportType = "all" | "active" | "delisted" | "graduated";
export type SponsorAvailability = "available" | "full";
export type ReportCellValue = string | number | null;

export interface ReportColumn {
  key: string;
  label: string;
  type: "text" | "number" | "money" | "date";
}

export interface GroupCount {
  label: string;
  count: number;
}

export interface ReportPage<Row = Record<string, ReportCellValue>> {
  title: string;
  filters: string[];
  columns: ReportColumn[];
  rows: Row[];
  totalCount: number;
  offset: number;
  limit: number;
  groups?: GroupCount[];
}

export interface SponsorRow {
  sponsorshipId: string;
  name: string;
  batch: number;
  academicYear: string | null;
  semester: string | null;
  duration: string;
  slots: number;
  awarded: number;
  remaining: number;
  fundAllocation: number | null;
  allowancePerStudent: number | null;
  availability: "Available" | "Full";
}

export interface GranteeReportRow {
  applicationId: string;
  studentId: string | null;
  name: string;
  sex: string | null;
  course: string | null;
  yearLevel: number | null;
  batch: number | null;
  sponsor: string | null;
  status: "Active" | "Delisted" | "Graduated";
  statusRemarks: string | null;
  statusDate: string | null;
}

export interface AdhocRow {
  applicationId: string;
  studentId: string | null;
  name: string;
  [key: string]: ReportCellValue;
}

export interface AdhocField {
  key: string;
  label: string;
  group: string;
}

export interface AdhocFieldCatalogue {
  fixedColumns: { key: string; label: string }[];
  fields: AdhocField[];
  maxPdfColumns: number;
}

/** Filters shared by every report; empty values mean "no filter". */
export interface ReportFilters {
  sponsorshipIds: string[];
  academicYear: string;
  semester: number | null;
  yearLevels: number[];
}

export interface SponsorsReportParams extends ReportFilters {
  availability?: SponsorAvailability;
}

export interface GranteesReportParams extends ReportFilters {
  type: GranteeReportType;
}

export interface AdhocReportRequest {
  fields: string[];
  type?: GranteeReportType;
  sponsorshipIds?: string[];
  academicYear?: string;
  semester?: number;
  yearLevels?: number[];
  sort?: string;
  format?: ReportFormat;
}

export interface ReportPaging {
  offset: number;
  limit: number;
}

export interface ReportDownload {
  blob: Blob;
  filename: string;
}

export const EMPTY_REPORT_FILTERS: ReportFilters = {
  sponsorshipIds: [],
  academicYear: "",
  semester: null,
  yearLevels: [],
};
