"use client";

import { useRef, useState } from "react";
import { ReportPage, ReportPaging } from "@/types/report.types";
import { apiErrorMessage } from "@/utils/helpers";
import { PAGE_SIZE, toPaging } from "./reportHelpers";

type Request<Args> = { args: Args; page: number; perPage: number; reset?: boolean };

/**
 * Loads one server-paged report. `applied` is the request behind the shown rows,
 * so exports never pick up unapplied filter edits.
 */
const useReportPage = <Args,>(fetchPage: (args: Args, paging: ReportPaging) => Promise<ReportPage<any>>, fallbackError: string) => {
  const [report, setReport] = useState<ReportPage<any> | null>(null);
  const [applied, setApplied] = useState<Args | null>(null);
  // Remounting the table (new key) is the only reliable way to set its internal page.
  const [table, setTable] = useState({ key: 0, page: 1 });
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
      setTable((current) => (request.reset ? { key: current.key + 1, page: 1 } : { ...current, page: request.page }));
      setLoading(false);
    } catch (requestError) {
      if (latest.current !== request) return;
      // Keep paging on the rows still shown, and move the pager back to their page.
      latest.current = lastGood.current;
      const shownPage = lastGood.current?.page ?? 1;
      setTable((current) => ({ key: current.key + 1, page: shownPage }));
      setError(apiErrorMessage(requestError, fallbackError));
      setLoading(false);
    }
  };

  const perPage = latest.current?.perPage ?? PAGE_SIZE;

  return {
    report,
    applied,
    perPage,
    tableKey: table.key,
    shownPage: table.page,
    loading,
    error,
    run: (args: Args) => load({ args, page: 1, perPage, reset: true }),
    // A rows-per-page change also reports a page change; skip calls that repeat the latest request.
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
