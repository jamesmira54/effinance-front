import SponsorshipAPIService from "@/api/sponsorships-api";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import RankedStudentsListing from "@/screens/finas-application/ranking-results/RankedStudentsListing";
import { RankingPreview, RankingSnapshot, SponsorshipApplicationResponse } from "@/types/sponsorship.types";
import { APPLICATION_STAGE } from "@/utils/constant";
import { apiErrorMessage } from "@/utils/helpers";
import { Metadata } from "next";

import React from "react";

export const metadata: Metadata = {
  title: "Effinance - Ranked Results",
};

const SponsorshipAPI = new SponsorshipAPIService();

const RankingResultsPage = async ({
  params,
}: {
  params: Promise<{ sponsorId: string }>;
}) => {
  const { sponsorId } = await params;

  const [sponsorship, result, preview, applications] = await Promise.allSettled([
    SponsorshipAPI.getSponsorshipDetails(sponsorId),
    SponsorshipAPI.getRankingResult(sponsorId),
    SponsorshipAPI.previewRanking(sponsorId),
    SponsorshipAPI.getAllApplications(APPLICATION_STAGE.RANKING_SELECTION),
  ]);

  const applicants: SponsorshipApplicationResponse[] =
    applications.status === "fulfilled" ? applications.value?.applicants ?? [] : [];

  const serverData = {
    sponsorId,
    sponsorship: sponsorship.status === "fulfilled" ? sponsorship.value ?? null : null,
    result: result.status === "fulfilled" ? (result.value as RankingSnapshot | null) : null,
    resultError:
      result.status === "rejected" ? apiErrorMessage(result.reason, "Unable to load the finalized ranking.") : "",
    preview: preview.status === "fulfilled" ? (preview.value as RankingPreview) : null,
    previewError:
      preview.status === "rejected" ? apiErrorMessage(preview.reason, "Unable to compute the ranking preview.") : "",
    applicants: applicants.filter((app) => app.sponsorshipId === sponsorId),
  };

  return (
    <>
      <Breadcrumb pageName="Ranking Results" />
      <RankedStudentsListing serverData={serverData} />
    </>
  );
};

export default RankingResultsPage;
