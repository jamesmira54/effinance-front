"use client";

import { useMemo } from "react";
import { TableColumn } from "react-data-table-component";
import DataTable from "@/components/DataTable";
import { formatCurrency } from "@/utils/helpers";
import { ReportCellValue, ReportColumn, ReportPage } from "@/types/report.types";

type Row = Record<string, unknown>;

interface ReportTableProps {
  report: ReportPage<any> | null;
  loading: boolean;
  perPage: number;
  tableKey: number;
  shownPage: number;
  onChangePage: (page: number) => void;
  onChangeRowsPerPage: (perPage: number, page: number) => void;
}

const formatCell = (value: ReportCellValue | undefined, type: ReportColumn["type"]): string => {
  if (value === null || value === undefined || value === "") return "-";
  if (type === "money" && typeof value === "number") return formatCurrency(value);
  return String(value);
};

const ReportTable = ({ report, loading, perPage, tableKey, shownPage, onChangePage, onChangeRowsPerPage }: ReportTableProps) => {
  const columns: TableColumn<Row>[] = useMemo(
    () => (report?.columns ?? []).map((column) => ({
      name: column.label,
      selector: (row: Row) => formatCell(row[column.key] as ReportCellValue | undefined, column.type),
      wrap: true,
      // The table forwards `right` to the DOM, so pass undefined rather than false.
      right: column.type === "money" || column.type === "number" ? true : undefined,
    })),
    [report?.columns]
  );

  return (
    <div>
      {report && report.filters.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-body dark:text-bodydark">
          {report.filters.map((filter) => <li key={filter}>{filter}</li>)}
        </ul>
      )}
      {report?.groups && report.groups.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {report.groups.map((group) => (
            <span key={group.label} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {group.label}: {group.count}
            </span>
          ))}
        </div>
      )}
      <DataTable
        key={tableKey}
        columns={columns}
        data={(report?.rows ?? []) as Row[]}
        progressPending={loading}
        pagination
        paginationServer
        paginationTotalRows={report?.totalCount ?? 0}
        paginationPerPage={perPage}
        paginationDefaultPage={shownPage}
        paginationRowsPerPageOptions={[25, 50, 100]}
        onChangePage={onChangePage}
        onChangeRowsPerPage={onChangeRowsPerPage}
        highlightOnHover
        striped
        noDataComponent={<p className="p-6 text-sm">No rows match these filters.</p>}
      />
    </div>
  );
};

export default ReportTable;
