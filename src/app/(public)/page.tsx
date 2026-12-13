import PublicPage, { pageContent, PanelItem } from "@/screens/public/PublicPage";
import { toGrantPanel } from "@/screens/public/grantPanel";
import { PublicSponsorshipAPIService } from "@/api";
import { PublicSponsorshipResponse } from "@/types/sponsorship.types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Efinas | Admission & Scholarship Office",
};

export default async function HomePage() {
  const publicSponsorshipAPI = new PublicSponsorshipAPIService();
  let sponsorships: PublicSponsorshipResponse[] = [];
  let loadFailed = false;

  try {
    // The public list only contains active, not completed sponsorships, newest first.
    const response = await publicSponsorshipAPI.getSponsorships({ limit: 3, sort: "desc" });
    sponsorships = Array.isArray(response?.data) ? response.data.slice(0, 3) : [];
  } catch (error) {
    console.error("Failed to fetch sponsorships for the landing page:", error);
    loadFailed = true;
  }

  const panels: PanelItem[] = loadFailed
    ? [{
        title: "Scholarship programs are unavailable",
        description: "We could not load the scholarship list right now. Please try again later.",
        meta: "Unavailable",
      }]
    : sponsorships.length > 0
      ? sponsorships.map(toGrantPanel)
      : [{
          title: "No scholarship programs listed",
          description: "There are no scholarship programs listed right now. Please check again later.",
          meta: "No listings",
        }];

  return <PublicPage {...pageContent.home} panels={panels} panelTitle="Scholarship Programs" />;
}
