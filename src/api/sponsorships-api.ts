import AxiosAPI from "./axios-api";
import { RankingPreview, RankingSnapshot, SponsorshipStatus } from "@/types/sponsorship.types";

interface SponsorshipAPI {
    createSponsorship: (payload: any) => Promise<any>;
}

export default class SponsorshipAPIService extends AxiosAPI implements SponsorshipAPI {
    private static _instance: SponsorshipAPIService;

    constructor() {
        super({ resourcePath: "/api/v1/sponsorships" });
        if (SponsorshipAPIService._instance) {
            return SponsorshipAPIService._instance;
        }
        SponsorshipAPIService._instance = this;
    }

    async getAllSponsorships(sponsorshipId?: string, params?: { openOnly?: boolean }) {
        try {
            const query = sponsorshipId ? `/${sponsorshipId}` : "";
            const response = await this.get({ path: `/coordinator${query}`, params });
            return response;
        } catch (error) {
            console.error("Failed to fetch all sponsorships", error);
            throw error;
        }
    }

    async createSponsorship(payload: any) {
        try {
            const response = await this.post({ path: "/coordinator", body: payload });
            return response;
        } catch (error) {
            console.error("Failed to create sponsorship", error);
            throw error;
        }
    }

    async updateSponsorship(sponsorshipId: string, payload: any) {
        try {
            const response = await this.put({ path: `/coordinator/${sponsorshipId}`, body: payload });
            return response;
        } catch (error) {
            console.error("Failed to update sponsorship", error);
            throw error;
        }
    }

    async getSponsorshipDetails(sponsorshipId: string) {
        try {
            const response = await this.get({ path: `/coordinator/${sponsorshipId}` });
            return response;
        } catch (error) {
            console.error("Failed to fetch sponsorship details", error);
            throw error;
        }
    }

    async updateSponsorshipStatus(sponsorshipId: string, status: SponsorshipStatus) {
        try {
            return await this.patch({ path: `/coordinator/${sponsorshipId}/status`, body: { status } });
        } catch (error) {
            console.error("Failed to update sponsorship status", error);
            throw error;
        }
    }

    async updateSponsorshipActive(sponsorshipId: string, isActive: boolean) {
        try {
            return await this.patch({ path: `/coordinator/${sponsorshipId}/active`, body: { isActive } });
        } catch (error) {
            console.error("Failed to update sponsorship active flag", error);
            throw error;
        }
    }

    async deleteSponsorship(sponsorshipId: string) {
        try {
            const response = await this.delete({ path: `/coordinator/${sponsorshipId}` });
            return response;
        } catch (error) {
            console.error("Failed to delete sponsorship", error);
            throw error;
        }
    }

    async getAvailableSponsorships(studentId: string) {
        try {
            const response = await this.get({ path: `/student/available/${studentId}` });
            return response;
        } catch (error) {
            console.error("Failed to fetch available sponsorships", error);
            throw error;
        }
    }

    async getAllApplications(applicationStage: string) {
        try{
            const response = this.get({ path: `/applicants/by-stage?applicationStage=${applicationStage}` });
            return response;
        } catch (error) {
            console.error("Failed to fetch all applications", error);
            throw error;
        }
    }

    async getAllCriterionCategories() {
        try {
            const response = await this.get({ path: "/criterion-category" });
            return response;
        } catch (error) {
            console.error("Failed to fetch criterion categories", error);
            throw error;
        }
    }

    async getCriterionCategoryDataSource() {
        try {
            const response = await this.get({ path: `/criterion-category/data-sources` });
            return response;
        } catch (error) {
            console.error("Failed to fetch criterion category data source", error);
            throw error;
        } 
    }

    async updateSponsorshipCriterion(sponsorshipId: string, payload: any) {
        try {
            const response = await this.put({ path: `/update-criterion/${sponsorshipId}`, body: payload });
            return response;
        } catch (error) {
            console.error("Failed to update sponsorship criterion", error);
            throw error;
        }
    }

    async getCustomCriterionData() {
        try {
            const response = await this.get({ path: `/custom-input` });
            return response;
        } catch (error) {
            console.error("Failed to fetch custom criterion data", error);
            throw error;
        }
    }

    async updateCustomCriterionData(payload: any[]) {
        try {
            const response = await this.post({ path: `/bulk-upsert-custom-input`, body: payload });
            return response;
        } catch (error) {
            console.error("Failed to update custom criterion data", error);
            throw error;
        }
    }

    async previewRanking(sponsorshipId: string): Promise<RankingPreview> {
        try {
            return await this.get({ path: `/rank-student/${sponsorshipId}/preview` });
        } catch (error) {
            console.error("Failed to preview the ranking");
            throw error;
        }
    }

    async finalizeRanking(sponsorshipId: string): Promise<RankingSnapshot> {
        try {
            return await this.post({ path: `/rank-student/${sponsorshipId}/finalize`, body: {} });
        } catch (error) {
            console.error("Failed to finalize the ranking");
            throw error;
        }
    }

    async getRankingResult(sponsorshipId: string): Promise<RankingSnapshot | null> {
        try {
            return (await this.get({ path: `/rank-student/${sponsorshipId}/result` })) ?? null;
        } catch (error) {
            console.error("Failed to load the finalized ranking");
            throw error;
        }
    }
}