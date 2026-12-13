/** A downloadable form published through the backend's `/resources` module. */
export type ResourceItem = {
    id: string;
    title: string;
    description: string | null;
    fileName: string;
    filePath: string;
    fileType: string;
    category: string | null;
    downloadCount: number;
    createdAt: string;
};
