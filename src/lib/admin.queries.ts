import { queryOptions } from "@tanstack/react-query";
import { getAdminAudit, getAdminDashboard, getAdminDirectory } from "./admin.functions";
import { directoryInput } from "./admin";
import { getAdminUserDetails, getAdminUsers } from "./admin-users.functions";
import { userDirectoryInput } from "./admin-users";
import { getAdminAdjustments } from "./admin-adjustments.functions";
export const adminAdjustmentsOptions = (userId: string) =>
  queryOptions({
    queryKey: ["admin", "adjustments", userId],
    queryFn: () => getAdminAdjustments({ data: { userId } }),
    retry: false,
    staleTime: 0,
  });
import {
  getAdminDeposits,
  getAdminTransactions,
  getAdminWithdrawals,
} from "./admin-finance.functions";
import { financialInput, transactionInput, type FinancialList } from "./admin-finance";
import { getAdminReferrals, getAdminReferralStats } from "./admin-referrals.functions";
import { referralInput } from "./admin-referrals";
import {
  getAdminSupportAssignees,
  getAdminSupportConversation,
  getAdminSupportTickets,
} from "./admin-support.functions";
import { supportInput } from "./support";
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
export const adminUsersOptions = (search: ReturnType<typeof userDirectoryInput>) =>
  queryOptions({
    queryKey: ["admin", "users", search],
    queryFn: () => getAdminUsers({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminUserDetailsOptions = (userId: string) =>
  queryOptions({
    queryKey: ["admin", "user", userId],
    queryFn: () => getAdminUserDetails({ data: { userId } }),
    retry: false,
    staleTime: 0,
  });
export const adminDepositsOptions = (search: ReturnType<typeof financialInput>) =>
  queryOptions({
    queryKey: ["admin", "deposits", search],
    queryFn: () => getAdminDeposits({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminWithdrawalsOptions = (search: ReturnType<typeof financialInput>) =>
  queryOptions({
    queryKey: ["admin", "withdrawals", search],
    queryFn: () => getAdminWithdrawals({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminTransactionsOptions = (search: ReturnType<typeof transactionInput>) =>
  queryOptions({
    queryKey: ["admin", "transactions", search],
    queryFn: () => getAdminTransactions({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminFinancialOptions = (
  kind: "deposits" | "withdrawals",
  search: ReturnType<typeof financialInput>,
) =>
  queryOptions<FinancialList>({
    queryKey: ["admin", kind, search],
    queryFn: async () =>
      kind === "deposits"
        ? getAdminDeposits({ data: search })
        : getAdminWithdrawals({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminReferralsOptions = (search: ReturnType<typeof referralInput>) =>
  queryOptions({
    queryKey: ["admin", "referrals", search],
    queryFn: () => getAdminReferrals({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminReferralStatsOptions = () =>
  queryOptions({
    queryKey: ["admin", "referral-stats"],
    queryFn: () => getAdminReferralStats(),
    retry: false,
    staleTime: 0,
  });
export const adminSupportTicketsOptions = (search: ReturnType<typeof supportInput>) =>
  queryOptions({
    queryKey: ["admin", "support", search],
    queryFn: () => getAdminSupportTickets({ data: search }),
    retry: false,
    staleTime: 0,
  });
export const adminSupportConversationOptions = (ticketId: string) =>
  queryOptions({
    queryKey: ["admin", "support-conversation", ticketId],
    queryFn: () => getAdminSupportConversation({ data: { ticketId } }),
    retry: false,
    staleTime: 0,
  });
export const adminSupportAssigneesOptions = () =>
  queryOptions({
    queryKey: ["admin", "support-assignees"],
    queryFn: () => getAdminSupportAssignees(),
    retry: false,
    staleTime: 0,
  });
