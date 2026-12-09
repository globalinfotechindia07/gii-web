"use client";

import AdminPeopleModule from "./AdminPeopleModule";
import AdminCatalogModule from "./AdminCatalogModule";
import AdminProjectsModule from "./AdminProjectsModule";
import AdminAssignments from "./AdminAssignments";
import AdminOperations from "./AdminOperations";
import ChatModule from "./ChatModule";
import { Notice } from "./ui";

export default function AdminModule({ module }) {
  if (module === "resellers") return <AdminPeopleModule />;
  if (module === "chat") return <ChatModule area="admin" />;
  if (["categories", "products"].includes(module)) return <AdminCatalogModule module={module} />;
  if (["projects", "documents"].includes(module)) return <AdminProjectsModule module={module} />;
  if (module === "assignments") return <AdminAssignments />;
  if (["admins", "notifications", "settings", "activity-logs", "sales", "reports"].includes(module)) return <AdminOperations module={module} />;
  return <Notice>Unknown admin module: {module}</Notice>;
}
