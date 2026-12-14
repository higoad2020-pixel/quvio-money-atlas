import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Search, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { canReadDirectory } from "@/lib/admin";
import {
  adminSupportAssigneesOptions,
  adminSupportConversationOptions,
  adminSupportTicketsOptions,
} from "@/lib/admin.queries";
import { canManageSupport, supportInput, type supportStatusSchema } from "@/lib/support";
import {
  assignAdminSupportTicket,
  replyAdminSupportTicket,
  setAdminSupportStatus,
  getAdminSupportSummary,
} from "@/lib/admin-support.functions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Pagination } from "./users";
import type { z } from "zod";

const gate = getRouteApi("/_admin");
type Status = z.infer<typeof supportStatusSchema>;
export function AdminSupport() {
  const { adminAccess } = gate.useRouteContext();
  if (!canManageSupport(adminAccess.roles))
    return (
      <div className="admin-state">
        <h1>Support restricted</h1>
        <p>Your verified staff role does not permit access to customer conversations.</p>
      </div>
    );
  return <SupportRecords canAssign={canReadDirectory(adminAccess.roles, true)} />;
}
function SupportRecords({ canAssign }: { canAssign: boolean }) {
  const search = supportInput(useSearch({ strict: false }));
  const rawSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(adminSupportTicketsOptions(search));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [nextStatus, setNextStatus] = useState<Status | null>(null);
  const [statusConfirm, setStatusConfirm] = useState(false);
  const [assignee, setAssignee] = useState<string>("");
  const queryClient = useQueryClient();
  const conversation = useQuery({
    ...adminSupportConversationOptions(selectedId ?? "00000000-0000-0000-0000-000000000000"),
    enabled: selectedId !== null,
  });
  const assignees = useQuery({
    ...adminSupportAssigneesOptions(),
    enabled: canAssign && selectedId !== null,
  });
  const replyFn = useServerFn(replyAdminSupportTicket);
  const statusFn = useServerFn(setAdminSupportStatus);
  const assignFn = useServerFn(assignAdminSupportTicket);
  const summaryFn = useServerFn(getAdminSupportSummary);
  const summary = useQuery({
    queryKey: ["admin", "support-summary", selectedId],
    queryFn: () => summaryFn({ data: { ticketId: selectedId! } }),
    enabled: Boolean(selectedId && conversation.data),
    retry: false,
    staleTime: 0,
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
    await queryClient.invalidateQueries({ queryKey: ["support"] });
  };
  const replyMutation = useMutation({
    mutationFn: (value: { ticketId: string; body: string }) => replyFn({ data: value }),
    onSuccess: async () => {
      setReply("");
      toast.success("Reply saved and visible to the customer");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const statusMutation = useMutation({
    mutationFn: (value: { ticketId: string; status: Status }) => statusFn({ data: value }),
    onSuccess: async () => {
      toast.success("Ticket status updated");
      setStatusConfirm(false);
      setNextStatus(null);
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const assignMutation = useMutation({
    mutationFn: (value: { ticketId: string; assignee: string }) => assignFn({ data: value }),
    onSuccess: async () => {
      toast.success("Ticket assignment updated");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const update = (values: Record<string, string | number>) =>
    void navigate({ to: ".", search: { ...rawSearch, ...values }, replace: true });
  const ticket = conversation.data?.ticket;
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PLATFORM</span>
          <h1>Support Tickets</h1>
          <p>Persistent customer conversations, staff replies, assignment and ticket status.</p>
        </div>
        <span className="admin-tag">Live conversations</span>
      </div>
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              aria-label="Search support tickets"
              placeholder="Search user, email, subject or ticket ID…"
              value={search.q}
              onChange={(event) => update({ q: event.target.value, page: 1 })}
            />
          </label>
          <label className="admin-sort">
            Status
            <select
              aria-label="Filter support status"
              value={search.status}
              onChange={(event) => update({ status: event.target.value, page: 1 })}
            >
              <option value="all">All tickets</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="answered">Answered</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <span>{data.total} tickets</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Assigned</th>
                <th>Created</th>
                <th>Last reply</th>
                <th>Conversation</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Ticket">
                    <strong>{row.subject}</strong>
                    <span className="admin-table-sub admin-mono">{row.id}</span>
                  </td>
                  <td data-label="Customer">
                    <strong>{row.username || "Username not set"}</strong>
                    <span className="admin-table-sub">{row.email}</span>
                  </td>
                  <td data-label="Status">
                    <span className={`admin-status ${row.status}`}>{row.status}</span>
                  </td>
                  <td data-label="Assigned">{row.assigned_username || "Unassigned"}</td>
                  <td data-label="Created">{new Date(row.created_at).toLocaleString("en-US")}</td>
                  <td data-label="Last reply">
                    {row.last_reply_at
                      ? new Date(row.last_reply_at).toLocaleString("en-US")
                      : "No replies"}
                  </td>
                  <td data-label="Conversation">
                    <button
                      className="admin-icon-button"
                      aria-label={`Open ticket ${row.id}`}
                      onClick={() => {
                        setSelectedId(row.id);
                        setReply("");
                        setNextStatus(null);
                        setAssignee(row.assigned_to ?? "");
                      }}
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.rows.length && (
          <div className="admin-empty">
            <h3>No support tickets found</h3>
            <p>Real customer tickets appear here. Try another search or status filter.</p>
          </div>
        )}
        <Pagination page={search.page} total={data.total} onPage={(page) => update({ page })} />
      </section>
      <Dialog open={selectedId !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="admin-record-dialog admin-conversation-dialog">
          <DialogTitle>{ticket?.subject ?? "Support conversation"}</DialogTitle>
          <DialogDescription>
            {ticket
              ? `${ticket.username || ticket.email || ticket.user_id} · Ticket ${ticket.id}`
              : "Loading the complete conversation…"}
          </DialogDescription>
          {conversation.isPending && <p className="admin-panel-note">Loading conversation…</p>}
          {conversation.isError && <p className="admin-error">{conversation.error.message}</p>}
          {ticket && (
            <div className="admin-support-detail">
              <section className="admin-ai-summary" aria-label="AI-generated ticket summary">
                <h3>AI-generated summary</h3>
                {summary.isPending ? <p role="status">Preparing the ticket summary…</p>
                  : summary.isError || summary.data?.status === "unavailable" ? <p>Summary unavailable. Use the original customer message below; the ticket is saved.</p>
                  : !summary.data ? <p>AI summaries apply to new tickets only.</p>
                  : summary.data.status !== "ready" ? <p role="status">Summary generation is in progress. Reopen the ticket later to check.</p>
                  : <p>{summary.data.summary}</p>}
                <small>AI-generated from the initial ticket. Check against the original message; replies, status, and financial records are unchanged.</small>
              </section>
              <div className="admin-ticket-meta">
                <span>
                  Status{" "}
                  <strong className={`admin-status ${ticket.status}`}>{ticket.status}</strong>
                </span>
                <span>Created {new Date(ticket.created_at).toLocaleString("en-US")}</span>
                <span>
                  Last reply{" "}
                  {ticket.last_reply_at
                    ? new Date(ticket.last_reply_at).toLocaleString("en-US")
                    : "No replies"}
                </span>
              </div>
              <div className="admin-conversation" aria-live="polite">
                <article className="admin-message customer">
                  <div>
                    <strong>{ticket.username || "Customer"}</strong>
                    <time>{new Date(ticket.created_at).toLocaleString("en-US")}</time>
                  </div>
                  <p>{ticket.description}</p>
                </article>
                {conversation.data?.messages.map((message) => (
                  <article className={`admin-message ${message.author_role}`} key={message.id}>
                    <div>
                      <strong>
                        {message.author_role === "admin"
                          ? `${message.author_username || "Support"} · Quvio support`
                          : message.author_username || "Customer"}
                      </strong>
                      <time>{new Date(message.created_at).toLocaleString("en-US")}</time>
                    </div>
                    <p>{message.body}</p>
                  </article>
                ))}
              </div>
              {ticket.status !== "closed" && (
                <form
                  className="admin-reply-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (reply.trim())
                      replyMutation.mutate({ ticketId: ticket.id, body: reply.trim() });
                  }}
                >
                  <label htmlFor="admin-support-reply">Reply to customer</label>
                  <textarea
                    id="admin-support-reply"
                    required
                    maxLength={5000}
                    rows={4}
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Write a helpful response…"
                  />
                  <button
                    className="admin-primary"
                    disabled={!reply.trim() || replyMutation.isPending}
                  >
                    {replyMutation.isPending ? "Saving…" : "Send reply"}
                    <Send size={15} />
                  </button>
                </form>
              )}
              <div className="admin-ticket-controls">
                <label>
                  Change status
                  <select
                    aria-label="Change ticket status"
                    value={nextStatus ?? ticket.status}
                    onChange={(event) => setNextStatus(event.target.value as Status)}
                  >
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="answered">Answered</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
                <button
                  disabled={!nextStatus || nextStatus === ticket.status}
                  onClick={() => setStatusConfirm(true)}
                >
                  Save status
                </button>
              </div>
              {canAssign && (
                <div className="admin-ticket-controls">
                  <label>
                    Assign support staff
                    <select
                      aria-label="Assign support staff"
                      value={assignee}
                      onChange={(event) => setAssignee(event.target.value)}
                    >
                      <option value="" disabled>
                        Select staff
                      </option>
                      {assignees.data?.map((staff) => (
                        <option value={staff.id} key={staff.id}>
                          {staff.username || staff.email || staff.id}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    disabled={
                      !assignee ||
                      assignMutation.isPending ||
                      assignee === (ticket.assigned_to ?? "")
                    }
                    onClick={() => assignMutation.mutate({ ticketId: ticket.id, assignee })}
                  >
                    {assignMutation.isPending ? "Assigning…" : "Save assignment"}
                  </button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={statusConfirm}
        onOpenChange={(open) => !open && !statusMutation.isPending && setStatusConfirm(false)}
      >
        <DialogContent>
          <DialogTitle>
            {nextStatus === "closed"
              ? "Close this ticket?"
              : nextStatus && ticket?.status === "closed"
                ? "Reopen this ticket?"
                : "Change ticket status?"}
          </DialogTitle>
          <DialogDescription>
            {nextStatus === "closed"
              ? "The customer can read the conversation but cannot reply until staff reopen it."
              : "The new status is stored immediately and shown in the customer dashboard."}
          </DialogDescription>
          <div className="admin-dialog-actions">
            <button onClick={() => setStatusConfirm(false)}>Cancel</button>
            <button
              className="admin-primary"
              disabled={!ticket || !nextStatus || statusMutation.isPending}
              onClick={() =>
                ticket &&
                nextStatus &&
                statusMutation.mutate({ ticketId: ticket.id, status: nextStatus })
              }
            >
              {statusMutation.isPending ? "Saving…" : "Confirm status"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
