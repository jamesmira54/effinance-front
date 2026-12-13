import { SelectOption } from "@/components/Inputs/Select/Select.types";

export type FlattenedAnnouncementData = {
    id: string;
    title: string;
    content: string;
    caption: string;
    sponsorshipId: string;
    locations: { id: number; name: string }[];
    files: { fileName: string; path: string }[];
};

export type PublicAnnouncementsListResponse = {
    data: FlattenedAnnouncementData[];
    total: number;
};

export interface AnnouncementListFile {
    id: string;
    fileName: string;
    path: string;
    mimeType: string | null;
}

export interface AnnouncementSponsorshipSummary {
    id: string;
    name: string;
    batchNumber: number;
    displayName: string;
}

export interface AnnouncementsListProps {
    id: string;
    title: string;
    content: string;
    caption: string;
    sponsorshipId: string | null;
    date_posted?: string | null;
    files: AnnouncementListFile[];
    sponsorship: AnnouncementSponsorshipSummary | null;
}


export interface AnnouncementDetailsProps {
    id: string;
    title: string;
    content: string;
    caption: string;
    sponsorshipId: string;
    sponsorshipName?: string;
    locations: AnnouncementLocationsProps[];
    files: AnnouncementFileProps[];
}

export interface AnnouncementLocationsProps {
    id: string;
    name: string;
}


export interface AnnouncementFileProps {
    id: string;
    fileName: string;
    path: string;
}

export interface AnnouncementGetPayload {
    sort?: string;
    search?: string;
    mine?: boolean;
    cityMunId?: string;
    offset: number;
    limit: number;
}

export interface AnnouncementCreatePayload {
    title: string;
    content: string;
    caption: string;
    targetMunicipalitys: SelectOption[] | null;
    sponsorshipId: string;
    files: File[];
}
