"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch } from "../../../services";
import { Badge, Cell, ErrorText, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass } from "./ui";

export default function AdminPeopleModule() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [error, setError] = useState(null);

  const query = useQuery({
    queryKey: ["staffResellers", page, q, activeFilter],
    queryFn: () =>
      apiGet("/resellers", {
        page,
        limit: 20,
        isActive: activeFilter || undefined,
        q: q || undefined,
      }),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }) => apiPatch(`/resellers/${id}/status`, { isActive }),
    onSuccess: () => {
      setError(null);
      client.invalidateQueries({ queryKey: ["staffResellers"] });
    },
    onError: (err) => setError(err),
  });

  const rows = query.data?.items || [];

  return (
    <>
      <PageHeading
        eyebrow="Reseller operations"
        title="Resellers"
        description="Search accounts and activate or deactivate reseller access. Customer and lead data is not available here."
      />
      <Panel>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
          <input
            className={inputClass}
            placeholder="Search reseller name, company, email or phone"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <select
            className={inputClass}
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All users</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <ErrorText error={query.error} />
        {error && <ErrorText error={error} />}

        {query.isPending ? (
          <Loading />
        ) : (
          <>
            <Table
              columns={["Reseller", "Contact", "Business", "Verification", "Status", "Stats", "Actions"]}
              rows={rows}
              renderRow={(r) => {
                const isActive = r.user?.isActive !== false;
                return (
                  <tr key={r.id}>
                    <Cell>
                      <p className="font-semibold text-slate-900">{r.user?.name || "—"}</p>
                      <p className="text-xs text-slate-500">{r.companyName || "Individual"}</p>
                    </Cell>
                    <Cell>
                      <p>{r.user?.email || "—"}</p>
                      <p className="text-xs text-slate-500">{r.mobile}</p>
                    </Cell>
                    <Cell>
                      {r.businessType}
                      <p className="text-xs text-slate-500">
                        {r.city}, {r.state}
                      </p>
                    </Cell>
                    <Cell>
                      <Badge tone={r.emailStatus === "VERIFIED" ? "green" : "amber"}>
                        {r.emailStatus}
                      </Badge>
                    </Cell>
                    <Cell>
                      <Badge tone={isActive ? "green" : "red"}>
                        {isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </Cell>
                    <Cell>{r._count?.projectaccess || 0} projects</Cell>
                    <Cell>
                      <button
                        className={isActive ? dangerButtonClass : buttonClass}
                        disabled={toggleStatus.isPending}
                        onClick={() => toggleStatus.mutate({ id: r.id, isActive: !isActive })}
                      >
                        {isActive ? "Deactivate" : "Activate"}
                      </button>
                    </Cell>
                  </tr>
                );
              }}
              empty="No resellers found."
            />
            <Pager
              page={page}
              totalPages={query.data?.meta?.totalPages || 1}
              onChange={setPage}
            />
          </>
        )}
        <p className="mt-4 text-xs text-slate-500">
          Reseller totals shown are counts only. This area never displays leads or customer records.
        </p>
      </Panel>
    </>
  );
}
