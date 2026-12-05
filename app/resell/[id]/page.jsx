import ResellProjectDetailClient from "./ResellProjectDetailClient";

export function generateStaticParams() {
  return [
    { id: "1" },
    { id: "2" },
    { id: "3" },
  ];
}

export default async function ResellProjectDetailPage({ params }) {
  const { id } = await params;
  return <ResellProjectDetailClient id={id} />;
}