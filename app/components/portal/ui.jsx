import React from "react";

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function Notice({ children, tone = "error" }) {
  const colors =
    tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : tone === "info"
        ? "border-blue-200 bg-blue-50 text-blue-800"
        : "border-rose-200 bg-rose-50 text-rose-800";
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`mb-4 rounded-xl border px-4 py-3 text-sm font-medium ${colors}`}
    >
      {children}
    </p>
  );
}

export function Loading({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-600">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorText({ error }) {
  if (!error) return null;
  return (
    <Notice>
      {error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again."}
    </Notice>
  );
}

export function Field({ label, children, className = "" }) {
  return (
    <label className={`block text-xs font-semibold uppercase tracking-wide text-slate-700 ${className}`}>
      {label}
      {children}
    </label>
  );
}

export const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";
export const buttonClass =
  "portal-primary-btn inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
export const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

export function Table({ columns, rows, renderRow, empty = "No records found." }) {
  return (
    <>
      {/* Mobile / Small Screen Card View */}
      <div className="space-y-3 md:hidden">
        {rows.map((row, index) => {
          const renderedRow = renderRow(row);
          const cells =
            React.isValidElement(renderedRow) && renderedRow.type === "tr"
              ? React.Children.toArray(renderedRow.props.children)
              : null;

          if (!cells) {
            return (
              <div
                key={row.id ?? index}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                {renderedRow}
              </div>
            );
          }

          return (
            <article
              key={row.id ?? index}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="space-y-3">
                {cells.map((cell, cellIndex) => {
                  const label = columns[cellIndex] || "";
                  const content = React.isValidElement(cell) ? cell.props.children : cell;
                  const isActions = label.toLowerCase() === "actions" || label.toLowerCase() === "action";

                  return (
                    <div
                      key={cellIndex}
                      className={
                        isActions
                          ? "border-t border-slate-100 pt-3"
                          : "flex items-start justify-between gap-3"
                      }
                    >
                      {label && (
                        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {label}
                        </span>
                      )}
                      <div
                        className={`text-sm text-slate-900 ${
                          isActions ? "mt-2" : "min-w-0 text-right"
                        }`}
                      >
                        {content}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}

        {!rows.length && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
            {empty}
          </div>
        )}
      </div>

      {/* Tablet / Desktop Table View */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3.5 font-semibold whitespace-nowrap">
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/80">
            {rows.map((row, index) => {
              const renderedRow = renderRow(row);

              return (
                <React.Fragment key={row.id ?? index}>
                  {renderedRow}
                </React.Fragment>
              );
            })}

            {!rows.length && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-slate-500"
                >
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Cell({ children, className = "" }) {
  return <td className={`px-4 py-3.5 align-middle text-slate-800 ${className}`}>{children}</td>;
}

export function Badge({ children, tone = "default" }) {
  const color =
    tone === "green"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
      : tone === "red"
        ? "bg-rose-50 text-rose-700 ring-rose-600/20"
        : tone === "amber"
          ? "bg-amber-50 text-amber-800 ring-amber-600/20"
          : tone === "blue"
            ? "bg-blue-50 text-blue-700 ring-blue-600/20"
            : "bg-slate-100 text-slate-700 ring-slate-300";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${color}`}
    >
      {children}
    </span>
  );
}

export function Pager({ page, totalPages, onChange }) {
  if (!totalPages || totalPages < 2) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm text-slate-600 sm:justify-end">
      <button
        className={secondaryButtonClass}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-xs font-medium text-slate-600">
        Page <strong className="text-slate-900">{page}</strong> of{" "}
        <strong className="text-slate-900">{totalPages}</strong>
      </span>
      <button
        className={secondaryButtonClass}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
