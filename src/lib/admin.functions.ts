import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { accessSchema, dashboardSchema, directorySchema } from "./admin";

export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: user, error: sessionError } = await context.supabase.auth.getUser();
    if (sessionError || !user.user) throw new Error("Your session expired. Sign in again.");
    const { data, error } = await context.supabase.rpc("admin_access");
    if (error) throw new Error("Administration access could not be verified.");
    return accessSchema.parse(data);
  });
export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data, error } = await context.supabase.rpc("admin_dashboard");
    if (error) throw new Error("Administration summary is unavailable or access was denied.");
    const { data: access, error: accessError } = await context.supabase.rpc("admin_access");
    if (accessError) throw new Error("Administration permissions could not be verified.");
    const auditAllowed = accessSchema
      .parse(access)
      .roles.some((role) => role === "super_admin" || role === "admin");
    const activity = auditAllowed
      ? await context.supabase
          .from("admin_audit_logs")
          .select("id,action,target,created_at")
          .order("created_at", { ascending: false })
          .limit(5)
      : null;
    return {
      ...dashboardSchema.parse(data),
      auditAllowed,
      latestActivity: activity?.data ?? [],
      activityUnavailable: Boolean(activity?.error),
    };
  });
export const getAdminDirectory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page: z.number().int().min(1).max(100000),
      q: z.string().max(100),
      sort: z.enum(["newest", "oldest", "name"]),
      staff: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_directory", {
      _page: data.page,
      _query: data.q,
      _sort: data.sort,
      _staff: data.staff,
    });
    if (error)
      throw new Error("This account cannot read this directory, or the directory is unavailable.");
    return directorySchema.parse(result);
  });
export const recordAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase.rpc("admin_record_access");
    if (error) throw new Error("Administrative session could not be recorded.");
    return { recorded: true };
  });
export const getAdminAudit = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page: z.number().int().min(1).max(100000),
      q: z.string().max(100),
      sort: z.enum(["newest", "oldest", "name"]),
    }),
  )
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: access, error: accessError } = await context.supabase.rpc("admin_access");
    if (
      accessError ||
      !accessSchema.parse(access).roles.some((role) => role === "super_admin" || role === "admin")
    )
      throw new Error("Audit access denied.");
    let query = context.supabase
      .from("admin_audit_logs")
      .select("id,actor_id,action,target,created_at", { count: "exact" })
      .order("created_at", { ascending: data.sort === "oldest" })
      .range((data.page - 1) * 10, data.page * 10 - 1);
    if (data.q) query = query.ilike("action", `%${data.q}%`);
    const { data: rows, count, error } = await query;
    if (error) throw new Error("Audit records could not be loaded.");
    return { rows: rows ?? [], total: count ?? 0 };
  });
