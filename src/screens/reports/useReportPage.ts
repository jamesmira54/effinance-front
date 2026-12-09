"use client";

import { useRef, useState } from "react";
import { ReportPage, ReportPaging } from "@/types/report.types";
import { PAGE_SIZE, reportErrorMessage, toPaging } from "./reportHelpers";

type Request<Args> = { args: Args; page: number; perPage: number; reset?: boolean };

/**
 * Loads one server-paged report. `applied` is the request behind the shown rows,
 * so exports never pick up unapplied filter edits.
 */
const useReportPage = <Args,>(fetchPage: (args: Args, paging: ReportPaging) => Promise<ReportPage<any>>, fallbackError: string) => {
  const [report, setReport] = useState<ReportPage<any> | null>(null);
  const [applied, setApplied] = useState<Args | null>(null);
  const [resetPage, setResetPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Latest request (paging builds on it; older responses are dropped) and the last one that succeeded.
  const latest = useRef<Request<Args> | null>(null);
  const lastGood = useRef<Request<Args> | null>(null);

  const load = async (request: Request<Args>) => {
    latest.current = request;
    setLoading(true);
    setError("");
    try {
      const result = await fetchPage(request.args, toPaging(request.page, request.perPage));
      if (latest.current !== request) return;
      lastGood.current = request;
      setReport(result);
      setApplied(request.args);
      // The table keeps its own page; toggling this sends it back to page 1 for a new report.
      if (request.reset) setResetPage((value) => !value);
      setLoading(false);
    } catch (requestError) {
      if (latest.current !== request) return;
      // Keep paging on the rows still shown, not the failed request.
      latest.current = lastGood.current;
      setError(reportErrorMessage(requestError, fallbackError));
      setLoading(false);
    }
  };

  const perPage = latest.current?.perPage ?? PAGE_SIZE;

  return {
    report,
    applied,
    perPage,
    resetPage,
    loading,
    error,
    run: (args: Args) => load({ args, page: 1, perPage, reset: true }),
    // The table also reports the page change caused by a reset or a rows-per-page
    // change; skip calls that repeat the latest request.
    changePage: (page: number) => {
      const current = latest.current;
      if (current && current.page !== page) load({ ...current, page, reset: false });
    },
    changeRowsPerPage: (nextPerPage: number, page: number) => {
      const current = latest.current;
      if (current && (current.perPage !== nextPerPage || current.page !== page)) load({ ...current, page, perPage: nextPerPage, reset: false });
    },
  };
};

export default useReportPage;
