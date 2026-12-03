"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, apiUpload } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

export default function AdminCatalogModule({ module }) {
  return module === "categories" ? <Categories /> : <Products />;
}

function Categories() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["adminCategories"], queryFn: () => apiGet("/categories") });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const mutation = useMutation({
    mutationFn: ({ id, body }) => id ? apiPut(`/categories/${id}`, body) : apiPost("/categories", body),
    onSuccess: () => { setEditing(null); setMessage("Category saved."); setError(null); client.invalidateQueries({ queryKey: ["adminCategories"] }); },
    onError: setError,
  });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/categories/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: ["adminCategories"] }), onError: setError });
  const rows = query.data?.items || [];
  const isAdmin = queryClientUserRole(client) !== "SUPER_ADMIN";
  return <><PageHeading eyebrow="Catalog" title="Product Categories" description="Categories organize the products that contain reseller projects." />
    {error && <ErrorText error={error} />}{message && <p className="mb-3 text-sm text-green-300">{message}</p>}
    {query.isPending ? <Loading /> : <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel><Table columns={["Category", "Products", "Status", "Actions"]} rows={rows} renderRow={(row) => <tr key={row.id}><Cell><p className="font-medium text-white">{row.name}</p><p className="text-xs text-slate-500">/{row.slug}</p></Cell><Cell>{row._count?.products ?? 0}</Cell><Cell><Badge tone={row.isActive ? "green" : "red"}>{row.isActive ? "ACTIVE" : "INACTIVE"}</Badge></Cell><Cell><div className="flex gap-2"><button className={secondaryButtonClass} onClick={() => setEditing(row)}>Edit</button><button className={dangerButtonClass} disabled={isAdmin || remove.isPending} onClick={() => remove.mutate(row.id)}>Delete</button></div></Cell></tr>} empty="No categories yet." /></Panel>
      <Panel><h2 className="mb-4 font-semibold text-white">{editing ? "Edit category" : "Add category"}</h2><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); mutation.mutate({ id: editing?.id, body: { name: data.get("name"), isActive: data.get("isActive") === "true" } }); }}><Field label="Name"><input name="name" required minLength={2} defaultValue={editing?.name || ""} className={inputClass} /></Field><Field label="Status"><select name="isActive" defaultValue={editing?.isActive === false ? "false" : "true"} className={inputClass}><option value="true">Active</option><option value="false">Inactive</option></select></Field><div className="flex gap-2">{!isAdmin && <button disabled={mutation.isPending} className={buttonClass}>{mutation.isPending ? "Saving..." : editing ? "Save changes" : "Add category"}</button>}{editing && <button type="button" className={secondaryButtonClass} onClick={() => setEditing(null)}>Cancel</button>}</div></form>{isAdmin && <p className="mt-3 text-xs text-amber-300">Category changes are restricted to Super Admin by the backend.</p>}</Panel>
    </div>}
  </>;
}

function queryClientUserRole(client) {
  return client.getQueryData(["currentUser"])?.role || "";
}

function Products() {
  const client = useQueryClient();
  const isAdmin = queryClientUserRole(client) !== "SUPER_ADMIN";
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);
  const categories = useQuery({ queryKey: ["adminCategories"], queryFn: () => apiGet("/categories") });
  const query = useQuery({ queryKey: ["adminProducts", page, q], queryFn: () => apiGet("/products", { page, limit: 20, q: q || undefined }) });
  const mutation = useMutation({
    mutationFn: ({ id, form }) => apiUpload(id ? `/products/${id}` : "/products", form).then((data) => ({ data, id })),
    onSuccess: () => { setError(null); setEditing(null); client.invalidateQueries({ queryKey: ["adminProducts"] }); },
    onError: setError,
  });
  const toggle = useMutation({ mutationFn: ({ id, isActive }) => apiPatch(`/products/${id}/status`, { isActive }), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProducts"] }), onError: setError });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/products/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProducts"] }), onError: setError });
  const rows = query.data?.items || [];
  return <><PageHeading eyebrow="Catalog" title="Products" description="Manage products, categories, descriptions and images. Project management lives in the Projects section." />
    {error && <ErrorText error={error} />}{categories.isError && <ErrorText error={categories.error} />}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Panel><input className={`${inputClass} mb-4 max-w-sm`} placeholder="Search products" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        {query.isPending ? <Loading /> : query.isError ? <ErrorText error={query.error} /> : <><Table columns={["Product", "Category", "Projects", "Status", "Actions"]} rows={rows} renderRow={(row) => <tr key={row.id}><Cell><p className="font-medium text-white">{row.name}</p><p className="max-w-xs truncate text-xs text-slate-500">{row.description || "—"}</p></Cell><Cell>{row.category?.name}</Cell><Cell>{row._count?.projects || 0}</Cell><Cell><Badge tone={row.isActive ? "green" : "red"}>{row.isActive ? "ACTIVE" : "INACTIVE"}</Badge></Cell><Cell><div className="flex gap-2"><button className={secondaryButtonClass} onClick={() => setEditing(row)}>Edit</button><button className={secondaryButtonClass} disabled={isAdmin || toggle.isPending} onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}>{row.isActive ? "Deactivate" : "Activate"}</button><button className={dangerButtonClass} disabled={isAdmin || remove.isPending} onClick={() => remove.mutate(row.id)}>Delete</button></div></Cell></tr>} empty="No products found." /><Pager page={page} totalPages={query.data?.meta?.totalPages || 1} onChange={setPage} /></>}
      </Panel>
      <Panel><h2 className="mb-4 font-semibold text-white">{editing ? "Edit product" : "Add product"}</h2><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const formData = new FormData(e.currentTarget); formData.set("isActive", editing?.isActive === false ? "false" : "true"); mutation.mutate({ id: editing?.id, form: formData }); }}>
        <Field label="Product name"><input name="name" required minLength={2} defaultValue={editing?.name || ""} className={inputClass} /></Field>
        <Field label="Category"><select name="categoryId" required defaultValue={editing?.categoryId || ""} className={inputClass}><option value="" disabled>Select a category</option>{(categories.data?.items || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Description"><textarea name="description" rows={4} defaultValue={editing?.description || ""} className={inputClass} /></Field>
        <Field label="Image (optional)"><input name="image" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm text-slate-400" /></Field>
        {!isAdmin && <button disabled={mutation.isPending || categories.isPending} className={buttonClass}>{mutation.isPending ? "Saving..." : editing ? "Save product" : "Create product"}</button>}
        {editing && <button type="button" className={`${secondaryButtonClass} ml-2`} onClick={() => setEditing(null)}>Cancel</button>}
      </form>{isAdmin && <p className="mt-3 text-xs text-amber-300">Product changes are restricted to Super Admin by the backend.</p>}</Panel>
    </div>
  </>;
}


