import ResellProjectDetailClient from "./ResellProjectDetailClient";

export function generateStaticParams() {
  return [
    { id: "dronacharya-erp" },
    { id: "dental-clinic-mgmt" },
    { id: "gram-panchayat-suite" },
  ];
}

export default async function ResellProjectDetailPage({ params }) {
  const { id } = await params;
  return <ResellProjectDetailClient id={id} />;
}