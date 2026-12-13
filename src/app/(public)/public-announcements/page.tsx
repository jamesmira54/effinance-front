import PublicPage, { pageContent } from "@/screens/public/PublicPage";
import { PublicAnnouncementsAPIService } from "@/api";
import { FlattenedAnnouncementData } from "@/types/annoucements.types";
import { fileUrl } from "@/utils/helpers";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Announcements | Efinas",
};

// The public API returns no MIME type, so photos are recognised by extension.
const IMAGE_EXTENSION = /\.(jpe?g|png|gif|webp)$/i;

export default async function PublicAnnouncementsPage() {
  const publicAnnouncementsAPI = new PublicAnnouncementsAPIService();
  let announcements: FlattenedAnnouncementData[] = [];

  try {
    const response = await publicAnnouncementsAPI.getAnnouncements();
    announcements = Array.isArray(response?.data) ? response.data : [];
  } catch (error) {
    console.error("Unable to load public announcements", error);
  }

  const recentAnnouncements = announcements.slice(0, 15);
  const panels = recentAnnouncements.length > 0
    ? recentAnnouncements.map((announcement) => {
        const locations = announcement.locations?.map((location) => location.name).filter(Boolean) || [];
        const files = announcement.files ?? [];
        const image = files.find((file) => IMAGE_EXTENSION.test(file.path));
        const details = [announcement.caption, announcement.content].filter(Boolean).join("\n\n");

        return {
          title: announcement.title,
          description: `${details || "No additional announcement details."}`,
          meta: locations.length > 0 ? locations.join(", ") : "All locations",
          imageUrl: image ? fileUrl(image.path) : undefined,
          links: files.map((file) => ({ label: file.fileName, href: fileUrl(file.path) })),
          action: announcement.sponsorshipId
            ? {
                label: "Apply Now",
                href: `/sponsorship-list/recommended?apply=${encodeURIComponent(announcement.sponsorshipId)}`,
              }
            : undefined,
        };
      })
    : [{
        title: "No announcements available",
        description: "There are no recently posted public announcements at this time. Please check again later.",
        meta: "No published posts",
      }];

  return <PublicPage {...pageContent.announcements} panels={panels} panelLayout="cards" />;
}
