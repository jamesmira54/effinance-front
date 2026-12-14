"use client";

import DataTable from "@/components/DataTable";
import Button from "@/components/Button";
import Alert from "@/components/Alert/Alert";
import Throbber from "@/components/common/Throbber";
import { useCallback, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import { styled } from "styled-components";
import {
  RankingCriterion,
  RankingPreview,
  RankingRow,
  RankingSnapshot,
  SponsorshipApplicationResponse,
} from "@/types/sponsorship.types";
import { ReportExportFormat } from "@/types/report.types";
import { TableColumn } from "react-data-table-component";
import { IoIosArrowRoundBack } from "react-icons/io";
import { useRouter } from "next/navigation";
import { MdUpdate } from "react-icons/md";
import RankedStudentsListingForm, { AwardTarget } from "./RankedStudentsListingForm";
import { ReportAPIService, SponsorshipAPIService } from "@/api";
import { APPLICATION_STAGE, APPLICATION_STATUS } from "@/utils/constant";
import { apiErrorMessage, FormattedDate } from "@/utils/helpers";
import ExportButtons from "@/screens/reports/ExportButtons";

const StyledModal = styled(Modal)`
  overflow: auto;
  width: 500px;
`;

const CR_LIMIT = 0.1;

interface serverDataProps {
  sponsorId: string;
  sponsorship: { name?: string; displayName?: string } | null;
  result: RankingSnapshot | null;
  resultError: string;
  preview: RankingPreview | null;
  previewError: string;
  applicants: SponsorshipApplicationResponse[];
}

/** The preview sends the student as `id`, a finalized result as `studentId`. */
const studentIdOf = (row: RankingRow) => row.studentId ?? row.id ?? "";

const fixed = (value: number | undefined, digits: number) =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "—";

const criterionTitle = (criterion: RankingCriterion) => criterion.label || criterion.name;

const RankedStudentsListing: React.FC<{ serverData: serverDataProps }> = ({
  serverData,
}) => {
  const router = useRouter();
  const SponsorshipAPI = new SponsorshipAPIService();
  const ReportAPI = new ReportAPIService();
  const { sponsorId } = serverData;

  const [result, setResult] = useState<RankingSnapshot | null>(serverData.result);
  const [resultError, setResultError] = useState(serverData.resultError);
  const [preview, setPreview] = useState<RankingPreview | null>(serverData.preview);
  const [previewError, setPreviewError] = useState(serverData.previewError);
  const [applicants, setApplicants] = useState<SponsorshipApplicationResponse[]>(serverData.applicants);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState("");
  const [awardTarget, setAwardTarget] = useState<AwardTarget | null>(null);

  const isFinalized = result !== null;
  const view = result ?? preview;
  const criteria = useMemo(() => view?.criteria ?? [], [view]);
  const rows = view?.results ?? [];
  const cr = view?.consistency.cr;
  const canFinalize = !previewError && (preview?.results.length ?? 0) > 0;

  const pendingStudentIds = useMemo(
    () =>
      new Set(
        applicants
          .filter(
            (app) =>
              app.appStage === APPLICATION_STAGE.RANKING_SELECTION &&
              app.appStatus === APPLICATION_STATUS.PENDING_RANKING_SELECTION,
          )
          .map((app) => app.studentId),
      ),
    [applicants],
  );

  const refreshRanking = async () => {
    const [nextResult, nextPreview] = await Promise.allSettled([
      SponsorshipAPI.getRankingResult(sponsorId),
      SponsorshipAPI.previewRanking(sponsorId),
    ]);
    if (nextResult.status === "fulfilled") {
      setResult(nextResult.value);
      setResultError("");
    } else {
      setResultError(apiErrorMessage(nextResult.reason, "Unable to load the finalized ranking."));
    }
    if (nextPreview.status === "fulfilled") {
      setPreview(nextPreview.value);
      setPreviewError("");
    } else {
      setPreview(null);
      setPreviewError(apiErrorMessage(nextPreview.reason, "Unable to compute the ranking preview."));
    }
  };

  const refreshApplicants = async () => {
    try {
      const response = await SponsorshipAPI.getAllApplications(APPLICATION_STAGE.RANKING_SELECTION);
      const list: SponsorshipApplicationResponse[] = response?.applicants ?? [];
      setApplicants(list.filter((app) => app.sponsorshipId === sponsorId));
    } catch {
      // The award itself succeeded; a stale list only leaves an extra Award button.
    }
  };

  const handleFinalize = async () => {
    setFinalizing(true);
    setFinalizeError("");
    try {
      const snapshot = await SponsorshipAPI.finalizeRanking(sponsorId);
      setResult(snapshot);
      setConfirmOpen(false);
      await refreshRanking();
    } catch (error) {
      setFinalizeError(apiErrorMessage(error, "Unable to finalize the ranking."));
    } finally {
      setFinalizing(false);
    }
  };

  const handleAwarded = async () => {
    await refreshApplicants();
    setTimeout(() => setAwardTarget(null), 1000);
  };

  const openAward = useCallback(
    (row: RankingRow) => {
      setAwardTarget({ studentId: studentIdOf(row), sponsorshipId: sponsorId, name: row.name });
    },
    [sponsorId],
  );

  const columns: TableColumn<RankingRow>[] = useMemo(
    () => [
      {
        name: "Rank",
        width: "80px",
        cell: (row: RankingRow) => <span className="font-semibold">{row.rank}</span>,
      },
      { name: "Applicant", minWidth: "180px", selector: (row: RankingRow) => row.name, wrap: true },
      { name: "App No.", minWidth: "140px", selector: (row: RankingRow) => row.appId ?? "—" },
      ...criteria.map((criterion) => ({
        name: <div className="text-center">{criterionTitle(criterion)}</div>,
        minWidth: "130px",
        cell: (row: RankingRow) => {
          const value = row.breakdown?.[criterion.name];
          return (
            <div className="flex w-full flex-col items-center">
              <span>{value ? value.raw : "—"}</span>
              <span className="text-xs text-body dark:text-bodydark">
                weighted {fixed(value?.weighted, 4)}
              </span>
            </div>
          );
        },
      })),
      { name: "S+", cell: (row: RankingRow) => fixed(row.sPlus, 4) },
      { name: "S−", cell: (row: RankingRow) => fixed(row.sMinus, 4) },
      {
        name: "Score",
        cell: (row: RankingRow) => <span className="font-semibold">{fixed(row.score, 4)}</span>,
      },
      ...(isFinalized
        ? [
            {
              name: <div className="flex w-full justify-center">Action</div>,
              minWidth: "140px",
              cell: (row: RankingRow) => (
                <div className="flex w-full justify-center">
                  {pendingStudentIds.has(studentIdOf(row)) ? (
                    <Button
                      onClick={() => openAward(row)}
                      variants="text"
                      color="warning"
                      startIcon={<MdUpdate size={18} />}
                    >
                      Award
                    </Button>
                  ) : (
                    <span>—</span>
                  )}
                </div>
              ),
            },
          ]
        : []),
    ],
    [criteria, isFinalized, pendingStudentIds, openAward],
  );

  const title = serverData.sponsorship?.displayName || serverData.sponsorship?.name || "Ranking Results";

  return (
    <div className="space-y-6">
      <Button startIcon={<IoIosArrowRoundBack />} onClick={() => router.back()} variants={"text"}>
        Go Back
      </Button>

      <div className="rounded-sm border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-title-md2 font-semibold text-black dark:text-white">{title}</h2>
            <p className="mt-1 text-sm">
              {isFinalized ? (
                <span className="font-medium text-success">Finalized on {FormattedDate(result.finalizedAt)}</span>
              ) : (
                <span className="font-medium text-warning">Preview — not finalized</span>
              )}
              <span className="ml-2 text-body dark:text-bodydark">| {rows.length} applicants</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Button onClick={() => { setFinalizeError(""); setConfirmOpen(true); }} disabled={!canFinalize}>
              {isFinalized ? "Finalize again" : "Finalize ranking"}
            </Button>
            {!canFinalize && (
              <p className="text-xs text-body dark:text-bodydark">
                Finalizing needs consistent criteria and at least one applicant in Ranking Selection.
              </p>
            )}
          </div>
        </div>

        {criteria.length > 0 && (
          <div className="mt-5 border-t border-stroke pt-4 dark:border-strokedark">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-medium text-black dark:text-white">Consistency Ratio (CR): {fixed(cr, 3)}</span>
              {typeof cr === "number" &&
                (cr <= CR_LIMIT ? (
                  <span className="rounded-full bg-success/10 px-3 py-0.5 text-sm font-medium text-success">Passes (≤ 0.10)</span>
                ) : (
                  <span className="rounded-full bg-danger/10 px-3 py-0.5 text-sm font-medium text-danger">Fails (&gt; 0.10)</span>
                ))}
            </div>
            <ul className="flex flex-wrap gap-3">
              {criteria.map((criterion) => (
                <li key={criterion.name} className="rounded border border-stroke px-3 py-2 text-sm dark:border-strokedark">
                  <span className="font-medium text-black dark:text-white">{criterionTitle(criterion)}</span>
                  <span className="ml-2">{(criterion.weight * 100).toFixed(1)}%</span>
                  <span className="ml-2 text-xs text-body dark:text-bodydark">
                    {criterion.preference === "MAX" ? "higher is better" : "lower is better"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {previewError && (
        <Alert variant="error" title="Ranking preview unavailable" message={previewError} showLink={false} />
      )}
      {resultError && (
        <Alert variant="error" title="Finalized ranking unavailable" message={resultError} showLink={false} />
      )}

      {isFinalized && (
        <ExportButtons onExport={(format: ReportExportFormat) => ReportAPI.exportRanking(sponsorId, format)} />
      )}

      {view && rows.length === 0 && !isFinalized ? (
        <p className="rounded-sm border border-stroke bg-white p-6 text-center dark:border-strokedark dark:bg-boxdark">
          No applicants are waiting in Ranking Selection.
        </p>
      ) : (
        view && (
          <div className="max-w-full overflow-x-auto">
            <DataTable columns={columns} data={rows} pagination highlightOnHover striped />
          </div>
        )
      )}

      <StyledModal
        isFullscreen={false}
        title="Finalize ranking"
        className="max-w-180"
        isOpen={confirmOpen}
        onClose={() => !finalizing && setConfirmOpen(false)}
      >
        <div className="space-y-5">
          <p>
            Finalizing saves the current ranking as the official result. Finalizing again replaces the
            previous result.
          </p>
          {finalizeError && (
            <Alert variant="error" title="Error" message={finalizeError} showLink={false} />
          )}
          <div className="flex justify-end gap-3">
            {finalizing ? (
              <Throbber />
            ) : (
              <>
                <Button variants="outlined" onClick={() => setConfirmOpen(false)}>Cancel</Button>
                <Button onClick={handleFinalize}>Finalize</Button>
              </>
            )}
          </div>
        </div>
      </StyledModal>

      <StyledModal
        isFullscreen={false}
        title="Award Applicant"
        className="max-w-180"
        isOpen={awardTarget !== null}
        onClose={() => setAwardTarget(null)}
      >
        {awardTarget && <RankedStudentsListingForm target={awardTarget} onSuccess={handleAwarded} />}
      </StyledModal>
    </div>
  );
};

export default RankedStudentsListing;
