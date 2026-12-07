import React from "react";

export function PageHeading({ eyebrow, title, description, action }) {
  return <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">{eyebrow}</p><h1 className="mt-2 text-3xl font-bold text-white">{title}</h1>{description && <p className="mt-2 max-w-3xl text-sm text-slate-400">{description}</p>}</div>
    {action}
  </header>;
}

export function Panel({ children, className = "" }) {
  return <section className={`rounded-xl border border-white/10 bg-slate-900/80 p-5 ${className}`}>{children}</section>;
}

export function Notice({ children, tone = "error" }) {
  const colors = tone === "success" ? "border-green-900 bg-green-950/40 text-green-200" : tone === "info" ? "border-blue-900 bg-blue-950/40 text-blue-200" : "border-red-900 bg-red-950/40 text-red-200";
  return <p role={tone === "error" ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${colors}`}>{children}</p>;
}

export function Loading({ label = "Loading..." }) {
  return <p className="py-10 text-center text-sm text-slate-400">{label}</p>;
}

export function ErrorText({ error }) {
  if (!error) return null;
  return <Notice>{error.response?.data?.message || error.message || "Something went wrong. Please try again."}</Notice>;
}

export function Field({ label, children, className = "" }) {
  return <label className={`block text-sm text-slate-300 ${className}`}>{label}{children}</label>;
}

export const inputClass = "mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-400";
export const buttonClass = "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50";
export const secondaryButtonClass = "rounded-lg border border-white/15 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/5 disabled:opacity-50";
export const dangerButtonClass = "rounded-lg border border-red-900 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-950/50 disabled:opacity-50";


export function Table({ columns, rows, renderRow, empty = "No records found." }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-slate-950 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-white/5">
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
                className="px-4 py-10 text-center text-slate-500"
              >
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Cell({ children, className = "" }) {
  return <td className={`px-4 py-3 align-middle text-slate-300 ${className}`}>{children}</td>;
}

export function Badge({ children, tone = "default" }) {
  const color = tone === "green" ? "bg-green-500/10 text-green-300" : tone === "red" ? "bg-red-500/10 text-red-300" : tone === "amber" ? "bg-amber-500/10 text-amber-300" : "bg-slate-700/60 text-slate-300";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{children}</span>;
}

export function Pager({ page, totalPages, onChange }) {
  if (!totalPages || totalPages < 2) return null;
  return <div className="mt-4 flex items-center justify-end gap-3 text-sm text-slate-400"><button className={secondaryButtonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button className={secondaryButtonClass} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button></div>;
}
