import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  accountStatusSchema,
  adminUserDetailsSchema,
  adminUserDirectorySchema,
} from "./admin-users";

const directoryInputSchema = z.object({
  page: z.number().int().min(1).max(100000),
  q: z.string().max(100),
  sort: z.enum(["newest", "oldest", "name"]),
  status: z.enum(["all", "active", "suspended"]),
});
const userIdSchema = z.object({ userId: z.string().uuid() });

export const getAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(directoryInputSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_user_directory", {
      _page: data.page,
      _query: data.q,
      _sort: data.sort,
      _status: data.status,
    });
    if (error) throw new Error("Accounts could not be loaded or access was denied.");
    return adminUserDirectorySchema.parse(result);
  });

export const getAdminUserDetails = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(userIdSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_user_details", {
      _user_id: data.userId,
    });
    if (error) throw new Error("Account details could not be loaded or access was denied.");
    return adminUserDetailsSchema.parse(result);
  });

export const updateAdminUsername = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    userIdSchema.extend({
      username: z
        .string()
        .regex(/^[A-Za-z0-9_-]{3,30}$/, "Use 3–30 letters, numbers, underscores or hyphens."),
    }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_update_profile", {
      _user_id: data.userId,
      _username: data.username,
    });
    if (error) throw new Error(error.message || "The username could not be updated.");
    return { saved: true };
  });

export const changeAdminAccountStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(userIdSchema.extend({ status: accountStatusSchema }))
  .handler(async ({ context, data }) => {
    const { data: target, error: checkError } = await context.supabase.rpc(
      "admin_assert_account_action",
      { _user_id: data.userId },
    );
    if (checkError) throw new Error(checkError.message || "This account action is not permitted.");
    const previousStatus = z.object({ status: accountStatusSchema }).parse(target).status;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const desiredBan = data.status === "suspended" ? "876000h" : "none";
    const previousBan = previousStatus === "suspended" ? "876000h" : "none";
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: desiredBan,
    });
    if (authError) throw new Error("The account sign-in status could not be changed.");
    const { error } = await context.supabase.rpc("admin_set_account_status", {
      _user_id: data.userId,
      _status: data.status,
    });
    if (error) {
      await supabaseAdmin.auth.admin.updateUserById(data.userId, { ban_duration: previousBan });
      throw new Error(error.message || "The account status could not be saved.");
    }
    return { saved: true };
  });

export const deleteAdminAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(userIdSchema)
  .handler(async ({ context, data }) => {
    const { error: checkError } = await context.supabase.rpc("admin_assert_account_action", {
      _user_id: data.userId,
    });
    if (checkError) throw new Error(checkError.message || "This account cannot be deleted.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error("The account could not be deleted. No deletion was confirmed.");
    const { error: auditError } = await supabaseAdmin.from("admin_audit_logs").insert({
      actor_id: context.userId,
      action: "admin.account_deleted",
      target: data.userId,
    });
    return { deleted: true, auditRecorded: !auditError };
  });
