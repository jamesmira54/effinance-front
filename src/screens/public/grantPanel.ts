import { PublicSponsorshipResponse } from "@/types/sponsorship.types";
import { PanelItem } from "./PublicPage";

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-PH", { year: "numeric", month: "short", day: "numeric" }).format(date);
};

/** One public grant as a PublicPage card: batch name, details, dates and application status. */
export const toGrantPanel = (sponsorship: PublicSponsorshipResponse): PanelItem => {
  const schools = sponsorship.sponsorshipSchool?.map((school) => school.schoolName).filter(Boolean) || [];
  const schoolText = schools.length > 0
    ? `Participating school${schools.length > 1 ? "s" : ""}: ${schools.join(", ")}.`
    : "Please contact the scholarship office for participating-school information.";

  return {
    title: sponsorship.displayName || sponsorship.name,
    description: `${sponsorship.sponsorName} • Academic Year ${sponsorship.academicYearStart}–${sponsorship.academicYearEnd}\n${schoolText}\n${sponsorship.slot} slot${sponsorship.slot === 1 ? "" : "s"} available.`,
    meta: sponsorship.durationFrom && sponsorship.durationTo
      ? `${formatDate(sponsorship.durationFrom)}–${formatDate(sponsorship.durationTo)}`
      : "Schedule to be announced",
    statusBadge: { label: sponsorship.applicationStatusLabel, open: sponsorship.applicationOpen },
  };
};
