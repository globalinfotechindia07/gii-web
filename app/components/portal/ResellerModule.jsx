"use client";

import ResellerDashboard from "./ResellerDashboard";
import ResellerLeads from "./ResellerLeads";
import ResellerProjects from "./ResellerProjects";
import ResellerOther from "./ResellerOther";
import { Notice } from "./ui";

export default function ResellerModule({ module }) {
  if (module === "dashboard") return <ResellerDashboard />;
  if (["browse", "projects", "documents"].includes(module)) return <ResellerProjects module={module} />;
  if (["my-leads", "follow-ups"].includes(module)) return <ResellerLeads module={module} />;
  if (["sales", "notifications", "profile"].includes(module)) return <ResellerOther module={module} />;
  return <Notice>Unknown reseller module: {module}</Notice>;
}
