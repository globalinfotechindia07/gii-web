import AdminModule from "../../components/portal/AdminModule";

// `output: "export"` requires dynamic routes to be known at build time.
export function generateStaticParams() {
  return [
    "applications", "resellers", "categories", "products", "projects",
    "assignments", "documents", "sales", "reports", "admins",
    "notifications", "settings", "activity-logs",
  ].map((module) => ({ module }));
}
export default async function AdminModuleRoute({ params }) {
  const { module } = await params;
  return <AdminModule module={module} />;
}
