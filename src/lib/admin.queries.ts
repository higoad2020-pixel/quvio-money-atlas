import { queryOptions } from "@tanstack/react-query";
import { getAdminAudit, getAdminDashboard, getAdminDirectory } from "./admin.functions";
import { directoryInput } from "./admin";
export const adminDashboardOptions = () =>
  queryOptions({
    queryKey: ["admin", "dashboard"],
    queryFn: () => getAdminDashboard(),
    staleTime: 0,
    retry: false,
  });
export const adminDirectoryOptions = (search: ReturnType<typeof directoryInput>, staff: boolean) =>
  queryOptions({
    queryKey: ["admin", "directory", staff, search],
    queryFn: () => getAdminDirectory({ data: { ...search, staff } }),
    retry: false,
    staleTime: 0,
  });
export const adminAuditOptions = (search: ReturnType<typeof directoryInput>) =>
  queryOptions({
    queryKey: ["admin", "audit", search],
    queryFn: () => getAdminAudit({ data: search }),
    retry: false,
    staleTime: 0,
  });
