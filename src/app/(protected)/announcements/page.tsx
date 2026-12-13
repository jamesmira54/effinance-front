import {
  SponsorshipAPIService,
  AnnouncementsAPIService,
  AddressAPIService,
  AuthAPIService,
} from "@/api";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import AnnouncementsList from "@/screens/announcements/AnnouncementsList";
import { APISponsorshipListResponse } from "@/types/sponsorship.types";
import { AnnouncementsListProps } from "@/types";
import { apiErrorMessage } from "@/utils/helpers";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Effinance - Announcements",
};

const authAPI = new AuthAPIService();
const AnnouncementsAPI = new AnnouncementsAPIService();
const SponsorshipsAPI = new SponsorshipAPIService();
const AddressAPI = new AddressAPIService();

// Staff manage the announcements they posted; the server picks a student's by municipality.
const getAnnouncementsData = async (isStudent: boolean) => {
  return await AnnouncementsAPI.getAnnouncements({
    offset: 0,
    limit: 50,
    ...(isStudent ? {} : { mine: true }),
  });
};

const getOpenSponsorships = async (): Promise<APISponsorshipListResponse[]> => {
  try {
    const sponsorships = await SponsorshipsAPI.getAllSponsorships(undefined, { openOnly: true });
    return Array.isArray(sponsorships) ? sponsorships : [];
  } catch (error) {
    console.error("Failed to fetch sponsorships:", error);
    return [];
  }
};

const Announcements = async () => {
  const userDetails = await authAPI.me();
  const isStudent = userDetails?.studentId != null;

  let announcements: AnnouncementsListProps[] = [];
  let loadError: string | null = null;
  try {
    const response = await getAnnouncementsData(isStudent);
    announcements = Array.isArray(response) ? response : [];
  } catch (error) {
    loadError = apiErrorMessage(error, "Announcements could not be loaded. Please try again later.");
  }

  const [allSponsorships, provinces] = isStudent
    ? [[], []]
    : await Promise.all([getOpenSponsorships(), AddressAPI.getAllProvinces()]);

  const serverData = {
    userSession: userDetails || {},
    announcements,
    provinces: provinces || [],
    allSponsorships,
    loadError,
  };

  return (
    <>
      <Breadcrumb pageName="Announcements" />
      <AnnouncementsList serverData={serverData as any} />
    </>
  );
};

export default Announcements;
