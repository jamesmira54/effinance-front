"use client";

import { useState } from "react";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import Alert from "@/components/Alert";
import Button from "@/components/Button";
import Throbber from "@/components/common/Throbber";
import { ReportDownload, ReportExportFormat } from "@/types/report.types";
import { apiErrorMessage } from "@/utils/helpers";
import { downloadFile } from "./reportHelpers";

interface ExportButtonsProps {
  onExport: (format: ReportExportFormat) => Promise<ReportDownload>;
  disabled?: boolean;
  pdfDisabledReason?: string;
}

const ExportButtons = ({ onExport, disabled = false, pdfDisabledReason }: ExportButtonsProps) => {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const runExport = async (format: ReportExportFormat) => {
    setExporting(true);
    setError("");
    try {
      const { blob, filename } = await onExport(format);
      downloadFile(blob, filename);
    } catch (requestError) {
      setError(apiErrorMessage(requestError, `Unable to export the report to ${format === "pdf" ? "PDF" : "Excel"}.`));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mb-5 flex flex-col items-end gap-2">
      <div className="flex items-center gap-3">
        {exporting && <Throbber />}
        <Button onClick={() => runExport("xlsx")} disabled={disabled || exporting} className="bg-success" startIcon={<FaFileExcel />}>Export Excel</Button>
        <Button onClick={() => runExport("pdf")} disabled={disabled || exporting || Boolean(pdfDisabledReason)} className="bg-danger" startIcon={<FaFilePdf />}>Export PDF</Button>
      </div>
      {pdfDisabledReason && <p className="text-xs text-body dark:text-bodydark">{pdfDisabledReason}</p>}
      {error && <div className="w-full"><Alert variant="error" title="Export failed" message={error} showLink={false} /></div>}
    </div>
  );
};

export default ExportButtons;
