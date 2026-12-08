import ResellerModule from "../../components/portal/ResellerModule";

// `output: "export"` requires dynamic routes to be known at build time.
export function generateStaticParams() {
  return [
    "dashboard", "browse", "projects", "chat", "my-leads", "follow-ups", "sales",
    "documents", "notifications", "profile",
  ].map((module) => ({ module }));
}
export default async function ResellerModuleRoute({ params }) {
  const { module } = await params;
  return <ResellerModule module={module} />;
}
