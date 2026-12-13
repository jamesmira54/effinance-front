import PublicPage, { pageContent } from "@/screens/public/PublicPage";
import { ResourcesAPIService } from "@/api";
import { resourceDownloadUrl, resourceViewUrl } from "@/api/resources-api";
import { ResourceItem } from "@/types/resources.types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Document Forms | Efinas",
};

export default async function DocumentFormsPage() {
  const resourcesAPI = new ResourcesAPIService();
  let resources: ResourceItem[] = [];
  let loadFailed = false;

  try {
    const response = await resourcesAPI.getResources();
    resources = Array.isArray(response) ? response : [];
  } catch (error) {
    console.error("Unable to load document forms", error);
    loadFailed = true;
  }

  const panels = loadFailed
    ? [{
        title: "Document forms are unavailable",
        description: "We could not load the forms right now. Please try again later.",
        meta: "Unavailable",
      }]
    : resources.length > 0
      ? resources.map((resource) => ({
          title: resource.title,
          description: resource.description || "No description provided.",
          meta: resource.category || "Document form",
          fileActions: {
            viewHref: resourceViewUrl(resource.id),
            downloadHref: resourceDownloadUrl(resource.id),
          },
        }))
      : [{
          title: "No document forms available",
          description: "No forms have been published yet. Please check again later.",
          meta: "No published forms",
        }];

  return <PublicPage {...pageContent.forms} panels={panels} panelLayout="cards" />;
}
