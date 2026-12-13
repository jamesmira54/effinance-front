import PublicPage, { pageContent, PanelItem } from "@/screens/public/PublicPage";
import { toGrantPanel } from "@/screens/public/grantPanel";
import { Metadata } from "next";
import { PublicSponsorshipAPIService } from "@/api";
import { PublicSponsorshipResponse } from "@/types/sponsorship.types";

export const metadata: Metadata = {
  title: "Available Grants | Efinas",
};

export default async function AvailableGrantsPage() {
  const publicSponsorshipAPI = new PublicSponsorshipAPIService();
  let sponsorships: PublicSponsorshipResponse[] = [];
  let loadFailed = false;

  try {
    const response = await publicSponsorshipAPI.getSponsorships();
    sponsorships = Array.isArray(response?.data) ? response.data.slice(0, 15) : [];
  } catch (error) {
    console.error("Failed to fetch sponsorships:", error);
    loadFailed = true;
  }

  const panels: PanelItem[] = loadFailed
    ? [{
        title: "Grants are unavailable",
        description: "We could not load the scholarship list right now. Please try again later.",
        meta: "Unavailable",
      }]
    : sponsorships.length > 0
      ? sponsorships.map(toGrantPanel)
      : [{
          title: "No active sponsorships available",
          description: "There are no active sponsorships at this time. Please check again later.",
          meta: "No active listings",
        }];

  return <PublicPage {...pageContent.grants} panels={panels} />;
}
