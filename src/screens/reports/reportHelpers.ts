import { APIAcademicYearProps } from "@/types/academics.types";
import { SponsorRow } from "@/types/report.types";

export const PAGE_SIZE = 50;

export type Option = { value: string; label: string };

export const SEMESTER_OPTIONS: Option[] = [
  { value: "1", label: "1st Semester" },
  { value: "2", label: "2nd Semester" },
  { value: "3", label: "Summer" },
];

export const YEAR_LEVEL_OPTIONS: Option[] = ["1", "2", "3", "4", "5"].map((level) => ({ value: level, label: `Year ${level}` }));

/** Distinct "YYYY-YYYY" academic years, newest first. */
export const academicYearOptions = (years: APIAcademicYearProps[]): Option[] =>
  Array.from(new Set(years.map((year) => `${year.academicYearStart}-${year.academicYearEnd}`)))
    .sort((a, b) => b.localeCompare(a))
    .map((value) => ({ value, label: value }));

export const sponsorshipOptions = (rows: SponsorRow[]): Option[] => {
  const seen = new Set<string>();
  return rows
    .filter((row) => !seen.has(row.sponsorshipId) && seen.add(row.sponsorshipId))
    .map((row) => ({ value: row.sponsorshipId, label: `${row.name} - Batch ${row.batch}` }));
};

/** Readable backend message: errorDetails string, first validator message, or the fallback. */
export const reportErrorMessage = (error: any, fallback: string): string => {
  const details = error?.response?.data?.errorDetails;
  if (typeof details === "string" && details) return details;
  const firstMessage = details?.errors?.[0]?.msg;
  return typeof firstMessage === "string" && firstMessage ? firstMessage : fallback;
};

export const downloadFile = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Revoking synchronously can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const toPaging = (page: number, perPage: number) => ({ offset: (page - 1) * perPage, limit: perPage });
