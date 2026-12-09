"use client";

import { useState } from "react";
import { ReportPage, ReportPaging } from "@/types/report.types";
import { PAGE_SIZE, reportErrorMessage, toPaging } from "./reportHelpers";

/**
 * Loads one server-paged report. `applied` is the request behind the shown rows,
 * so paging and exports never pick up unapplied filter edits.
 */
const useReportPage = <Args,>(fetchPage: (args: Args, paging: ReportPaging) => Promise<ReportPage<any>>, fallbackError: string) => {
  const [report, setReport] = useState<ReportPage<any> | null>(null);
  const [applied, setApplied] = useState<Args | null>(null);
  const [perPage, setPerPage] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (args: Args, page: number, nextPerPage: number) => {
    setLoading(true);
    setError("");
    try {
      setReport(await fetchPage(args, toPaging(page, nextPerPage)));
      setApplied(args);
      setPerPage(nextPerPage);
    } catch (requestError) {
      setError(reportErrorMessage(requestError, fallbackError));
    } finally {
      setLoading(false);
    }
  };

  return {
    report,
    applied,
    perPage,
    loading,
    error,
    run: (args: Args) => load(args, 1, perPage),
    changePage: (page: number) => { if (applied) load(applied, page, perPage); },
    changeRowsPerPage: (nextPerPage: number, page: number) => { if (applied) load(applied, page, nextPerPage); },
  };
};

export default useReportPage;
