import type { ComponentProps, ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type CellContext,
  type ColumnDef,
  type PaginationState,
  type RowData,
} from "@tanstack/react-table";
import { cn } from "../ui/utils";
import { Pagination } from "../ui/pagination";
import { rupiah } from "../../data";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    headerClassName?: string;
    cellProps?: (
      cell: CellContext<TData, TValue>,
    ) => Pick<ComponentProps<"td">, "className" | "title">;
  }
}

type TablePagination = PaginationState & {
  rowCount?: number;
  label: string;
  onPageChange: (page: number) => void;
};

export function Table<TData>({
  data,
  columns,
  getRowId,
  pagination,
  emptyMessage = "Tidak ada data yang cocok.",
  footer,
  className,
}: {
  data: TData[];
  columns: ColumnDef<TData>[];
  getRowId: (row: TData) => string;
  pagination?: TablePagination;
  emptyMessage?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  "use no memo";

  const manualPagination = pagination?.rowCount !== undefined;
  // eslint-disable-next-line react-hooks/incompatible-library -- This component opts out of React Compiler memoization.
  const table = useReactTable({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel:
      pagination && !manualPagination ? getPaginationRowModel() : undefined,
    manualPagination,
    rowCount: pagination?.rowCount,
    state: pagination
      ? {
          pagination: {
            pageIndex: pagination.pageIndex,
            pageSize: pagination.pageSize,
          },
        }
      : undefined,
    autoResetPageIndex: false,
  });
  const { rows } = table.getRowModel();
  const pageCount = Math.max(1, table.getPageCount());
  const total = table.getRowCount();
  const { pageIndex, pageSize } = table.getState().pagination;
  const start = pageIndex * pageSize;

  return (
    <div className={cn("min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm", className)}>
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    colSpan={header.colSpan}
                    className={cn(
                      "sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap text-slate-600",
                      header.column.columnDef.meta?.headerClassName,
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="group hover:bg-slate-50">
                {row.getVisibleCells().map((cell) => {
                  const { cell: template, meta } = cell.column.columnDef;
                  const context = cell.getContext();
                  const { className, ...cellProps } =
                    meta?.cellProps?.(context) ?? {};
                  return (
                    <td
                      key={cell.id}
                      className={cn(
                        "border-b border-slate-100 px-3 py-2.5 whitespace-nowrap group-last:border-b-0",
                        className,
                      )}
                      {...cellProps}
                    >
                      {flexRender(template, context)}
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length}>
                  <div className="grid justify-items-center gap-2.5 px-3 py-11 whitespace-normal text-slate-600">
                    {emptyMessage}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {(footer || pagination) && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3.5 py-2 text-sm text-slate-500">
          {footer ?? (
            <span>
              {rows.length > 0 &&
                `Menampilkan ${rupiah.format(start + 1)}–${rupiah.format(start + rows.length)} dari ${rupiah.format(total)} data`}
            </span>
          )}
          {pagination && (
            <Pagination
              page={pagination.pageIndex + 1}
              pageCount={pageCount}
              label={pagination.label}
              onPageChange={pagination.onPageChange}
            />
          )}
        </div>
      )}
    </div>
  );
}
