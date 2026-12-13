import AxiosAPI from "./axios-api";
import { ResourceItem } from "@/types/resources.types";

const resourceFileUrl = (id: string, mode: "view" | "download") =>
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/resources/${encodeURIComponent(id)}/${mode}`;

/** Opens the file inline in the browser. Not counted as a download. */
export const resourceViewUrl = (id: string) => resourceFileUrl(id, "view");

/** Sends the file as an attachment and counts the download. */
export const resourceDownloadUrl = (id: string) => resourceFileUrl(id, "download");

export default class ResourcesAPIService extends AxiosAPI {
    constructor() {
        super({ resourcePath: "/api/v1/resources" });
    }

    async getResources(): Promise<ResourceItem[]> {
        try {
            return await this.get({ params: { sort: "desc", limit: 100 } });
        } catch (error) {
            console.error("Failed to fetch resources", error);
            throw error;
        }
    }
}
