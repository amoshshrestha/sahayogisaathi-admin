import type {
  HTMLAttributes,
  ReactNode,
} from "react";

import LoadingSpinner from "./LoadingSpinner";

const THEME = {
  shell:
    "overflow-hidden rounded-xl border border-line bg-surface",

  head: "bg-soft text-muted",

  headCell:
    "border-y border-line px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[.1em]",

  row: "border-b border-line transition last:border-b-0 hover:bg-soft",

  cell: "px-3 py-3 text-[12.5px] text-muted",

  muted: "text-muted",

  strong: "text-ink",
};

export type TableColumnAlign =
  | "left"
  | "center"
  | "right";

export type TableColumn<T> = {
  key: string;

  header: ReactNode;

  render: (
    row: T,
    rowIndex: number
  ) => ReactNode;

  align?: TableColumnAlign;

  width?: string;

  headerClassName?: string;

  cellClassName?: string;

  hideOnMobile?: boolean;

  mobileLabel?: string;
};

export type RowExtraProps =
  HTMLAttributes<HTMLElement> & {
    draggable?: boolean;
  };

export type CustomTableProps<T> = {
  columns: TableColumn<T>[];

  rows: T[];

  rowKey: (
    row: T,
    rowIndex: number
  ) => string;

  loading?: boolean;

  loadingMessage?: string;

  emptyIcon?: ReactNode;

  emptyTitle?: string;

  emptyMessage?: string;

  minWidth?: string;

  onRowClick?: (
    row: T,
    rowIndex: number
  ) => void;

  rowProps?: (
    row: T,
    rowIndex: number
  ) => RowExtraProps;

  mobileTitle?: (row: T) => ReactNode;

  mobileSubtitle?: (
    row: T
  ) => ReactNode;

  mobileBadge?: (row: T) => ReactNode;

  mobileActions?: (row: T) => ReactNode;

  mobileFooter?: (row: T) => ReactNode;

  footer?: ReactNode;

  className?: string;
};

const alignClass = (
  align: TableColumnAlign = "left"
) => {
  if (align === "center") {
    return "text-center";
  }

  if (align === "right") {
    return "text-right";
  }

  return "text-left";
};

const mobileLabelFor = <T,>(
  column: TableColumn<T>
) => {
  if (column.mobileLabel) {
    return column.mobileLabel;
  }

  if (typeof column.header === "string") {
    return column.header;
  }

  return "";
};

type StateMessageProps = {
  icon?: ReactNode;
  title?: string;
  message?: string;
};

function StateMessage({
  icon,
  title,
  message,
}: StateMessageProps) {
  return (
    <div className="px-6 py-14 text-center">
      {icon && (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-soft text-xl text-[#16404D]">
          {icon}
        </div>
      )}

      {title && (
        <p
          className={`font-medium ${THEME.strong}`}
        >
          {title}
        </p>
      )}

      {message && (
        <p
          className={`mt-2 text-sm ${THEME.muted}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default function CustomTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  loadingMessage = "Loading...",
  emptyIcon,
  emptyTitle = "Nothing here yet",
  emptyMessage,
  minWidth = "900px",
  onRowClick,
  rowProps,
  mobileTitle,
  mobileSubtitle,
  mobileBadge,
  mobileActions,
  mobileFooter,
  footer,
  className = "",
}: CustomTableProps<T>) {
  const isEmpty = rows.length === 0;

  const mobileColumns = columns.filter(
    (column) => !column.hideOnMobile
  );

  if (loading || isEmpty) {
    return (
      <div
        className={`${THEME.shell} ${className}`}
      >
        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center gap-4 px-6 py-14 text-center"
          >
            <LoadingSpinner
              size="lg"
              className="text-[#16404D]"
            />

            <p
              className={`text-sm ${THEME.muted}`}
            >
              {loadingMessage}
            </p>
          </div>
        ) : (
          <StateMessage
            icon={emptyIcon}
            title={emptyTitle}
            message={emptyMessage}
          />
        )}

        {footer}
      </div>
    );
  }

  return (
    <div className={className}>

      <div className="grid gap-4 md:hidden">
        {rows.map((row, rowIndex) => {
          const {
            className: extraClassName =
              "",
            ...extra
          } =
            rowProps?.(row, rowIndex) ??
            {};

          return (
          <div
            key={rowKey(row, rowIndex)}
            onClick={
              onRowClick
                ? () =>
                    onRowClick(
                      row,
                      rowIndex
                    )
                : undefined
            }
            {...extra}
            className={`rounded-xl border border-line bg-surface p-4 ${
              onRowClick
                ? "cursor-pointer"
                : ""
            } ${extraClassName}`}
          >

            {(mobileTitle ||
              mobileBadge ||
              mobileActions) && (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {mobileTitle && (
                    <h3
                      className={`font-semibold ${THEME.strong}`}
                    >
                      {mobileTitle(row)}
                    </h3>
                  )}

                  {mobileSubtitle && (
                    <p
                      className={`mt-1 text-xs ${THEME.muted}`}
                    >
                      {mobileSubtitle(
                        row
                      )}
                    </p>
                  )}
                </div>

                {(mobileBadge ||
                  mobileActions) && (
                  <div className="flex shrink-0 items-center gap-2">
                    {mobileBadge?.(row)}

                    {mobileActions?.(
                      row
                    )}
                  </div>
                )}
              </div>
            )}

            <div
              className={`mt-4 space-y-2 text-sm ${THEME.muted}`}
            >
              {mobileColumns.map(
                (column) => {
                  const label =
                    mobileLabelFor(
                      column
                    );

                  return (
                    <div
                      key={column.key}
                      className="flex gap-2 break-words"
                    >
                      {label && (
                        <span
                          className={`shrink-0 font-medium ${THEME.strong}`}
                        >
                          {label}:
                        </span>
                      )}

                      <span className="min-w-0">
                        {column.render(
                          row,
                          rowIndex
                        )}
                      </span>
                    </div>
                  );
                }
              )}
            </div>

            {mobileFooter && (
              <div className="mt-5">
                {mobileFooter(row)}
              </div>
            )}
          </div>
          );
        })}

        {footer}
      </div>

      <div
        className={`hidden md:block ${THEME.shell}`}
      >
        <div className="overflow-x-auto">
          <table
            className="w-full border-collapse"
            style={{ minWidth }}
          >
            <thead className={THEME.head}>
              <tr>
                {columns.map(
                  (column) => (
                    <th
                      key={column.key}
                      style={
                        column.width
                          ? {
                              width:
                                column.width,
                            }
                          : undefined
                      }
                      className={`${
                        THEME.headCell
                      } ${alignClass(
                        column.align
                      )} ${
                        column.headerClassName ??
                        ""
                      }`}
                    >
                      {column.header}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {rows.map(
                (row, rowIndex) => {
                  const {
                    className:
                      extraClassName = "",
                    ...extra
                  } =
                    rowProps?.(
                      row,
                      rowIndex
                    ) ?? {};

                  return (
                  <tr
                    key={rowKey(
                      row,
                      rowIndex
                    )}
                    onClick={
                      onRowClick
                        ? () =>
                            onRowClick(
                              row,
                              rowIndex
                            )
                        : undefined
                    }
                    {...extra}
                    className={`${
                      THEME.row
                    } ${
                      onRowClick
                        ? "cursor-pointer"
                        : ""
                    } ${extraClassName}`}
                  >
                    {columns.map(
                      (column) => (
                        <td
                          key={
                            column.key
                          }
                          className={`${
                            THEME.cell
                          } ${alignClass(
                            column.align
                          )} ${
                            column.cellClassName ??
                            ""
                          }`}
                        >
                          {column.render(
                            row,
                            rowIndex
                          )}
                        </td>
                      )
                    )}
                  </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>

        {footer}
      </div>
    </div>
  );
}
