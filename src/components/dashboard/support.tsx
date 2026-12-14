import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeftRight, ArrowUpRight, Layers, LifeBuoy, Plus, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAccount } from "@/components/auth/account-context";
import {
  createMySupportTicket,
  getMySupportConversation,
  getMySupportTickets,
  replyMySupportTicket,
} from "@/lib/support.functions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button, EmptyState, Notice, PageHeading, Panel, StatusBadge } from "./shared";

export function SupportPage() {
  const { user, loading } = useAccount();
  const [create, setCreate] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const queryClient = useQueryClient();
  const listFn = useServerFn(getMySupportTickets);
  const conversationFn = useServerFn(getMySupportConversation);
  const createFn = useServerFn(createMySupportTicket);
  const replyFn = useServerFn(replyMySupportTicket);
  const tickets = useQuery({
    queryKey: ["support", "my-tickets"],
    queryFn: () => listFn(),
    enabled: Boolean(user),
    retry: false,
  });
  const conversation = useQuery({
    queryKey: ["support", "my-conversation", selectedId],
    queryFn: () => conversationFn({ data: { ticketId: selectedId! } }),
    enabled: Boolean(user && selectedId),
    retry: false,
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["support"] });
  };
  const createMutation = useMutation({
    mutationFn: (value: { subject: string; description: string }) => createFn({ data: value }),
    onSuccess: async (ticket) => {
      setCreate(false);
      setSubject("");
      setDescription("");
      setSelectedId(ticket.id);
      toast.success("Support ticket created");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const replyMutation = useMutation({
    mutationFn: (value: { ticketId: string; body: string }) => replyFn({ data: value }),
    onSuccess: async () => {
      setReply("");
      toast.success("Reply sent to support");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const ticket = conversation.data?.ticket;
  return (
    <>
      <PageHeading
        title="Support"
        description="A little help goes a long way. We’re here for your next question."
      >
        {user && (
          <Button onClick={() => setCreate(true)}>
            <Plus size={16} /> Create ticket
          </Button>
        )}
      </PageHeading>
      <Notice>
        Tickets and replies are saved to your account. Administrator responses appear in this
        conversation view.
      </Notice>
      <div className="support-cards">
        <Panel>
          <LifeBuoy size={24} />
          <h3>Account & access</h3>
          <p>Sign-in, profile, and account settings.</p>
        </Panel>
        <Panel>
          <ArrowLeftRight size={24} />
          <h3>Transfers & transactions</h3>
          <p>Deposits, withdrawals, and asset movement.</p>
        </Panel>
        <Panel>
          <Layers size={24} />
          <h3>Investments & earnings</h3>
          <p>Product terms, positions, and recorded earnings.</p>
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Your tickets</h2>
          <span className="muted text-sm">
            {user ? `${tickets.data?.length ?? 0} tickets` : "Account required"}
          </span>
        </div>
        {loading && <p className="muted support-message">Checking your account…</p>}
        {!loading && !user && (
          <EmptyState
            title="Sign in for support"
            description="Sign in to create a ticket and read administrator replies. Your existing conversations are linked to your account."
          />
        )}
        {!loading && !user && (
          <Link to="/auth" className="support-sign-in">
            Sign in or create an account <ArrowUpRight size={15} />
          </Link>
        )}
        {user && tickets.isPending && (
          <p className="muted support-message">Loading your saved tickets…</p>
        )}
        {user && tickets.isError && <p className="admin-error">{tickets.error.message}</p>}
        {user &&
          tickets.data?.map((item) => (
            <button className="ticket-row" key={item.id} onClick={() => setSelectedId(item.id)}>
              <span className="stat-icon">
                <LifeBuoy size={19} />
              </span>
              <span>
                <strong>{item.subject}</strong>
                <small>
                  {item.id} ·{" "}
                  {item.last_reply_at
                    ? `Last reply ${new Date(item.last_reply_at).toLocaleString("en-US")}`
                    : "No replies yet"}
                </small>
              </span>
              <StatusBadge status={item.status[0]!.toUpperCase() + item.status.slice(1)} />
              <ArrowUpRight size={17} />
            </button>
          ))}
        {user && tickets.data?.length === 0 && (
          <EmptyState
            title="A clean slate"
            description="You don’t have any support tickets. Create one to start a saved conversation with support."
          />
        )}
      </Panel>
      <Dialog open={create} onOpenChange={setCreate}>
        <DialogContent>
          <DialogTitle>Create support ticket</DialogTitle>
          <DialogDescription>
            Your ticket and subsequent conversation are saved to your account.
          </DialogDescription>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              createMutation.mutate({ subject: subject.trim(), description: description.trim() });
            }}
          >
            <div className="form-field">
              <label htmlFor="support-subject">Ticket subject</label>
              <input
                id="support-subject"
                required
                minLength={3}
                maxLength={200}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="How can we help?"
              />
            </div>
            <div className="form-field">
              <label htmlFor="support-description">Message</label>
              <textarea
                id="support-description"
                required
                minLength={3}
                maxLength={5000}
                rows={5}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Tell us a little more…"
              />
            </div>
            <Button
              className="w-full"
              type="submit"
              disabled={
                createMutation.isPending ||
                subject.trim().length < 3 ||
                description.trim().length < 3
              }
            >
              {createMutation.isPending ? "Creating…" : "Create ticket"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="support-conversation-dialog">
          <DialogTitle>{ticket?.subject ?? "Conversation"}</DialogTitle>
          <DialogDescription>Saved customer and administrator messages.</DialogDescription>
          {conversation.isPending && <p className="muted">Loading conversation…</p>}
          {conversation.isError && <p className="admin-error">{conversation.error.message}</p>}
          {ticket && (
            <>
              <div className="conversation">
                <div className="message-bubble customer">
                  <small>You · {new Date(ticket.created_at).toLocaleString("en-US")}</small>
                  <p>{ticket.description}</p>
                </div>
                {conversation.data?.messages.map((message) => (
                  <div className={`message-bubble ${message.author_role}`} key={message.id}>
                    <small>
                      {message.author_role === "admin" ? "Quvio support" : "You"} ·{" "}
                      {new Date(message.created_at).toLocaleString("en-US")}
                    </small>
                    <p>{message.body}</p>
                  </div>
                ))}
              </div>
              {ticket.status !== "closed" ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (reply.trim())
                      replyMutation.mutate({ ticketId: ticket.id, body: reply.trim() });
                  }}
                >
                  <div className="form-field">
                    <label htmlFor="support-reply">Reply</label>
                    <textarea
                      id="support-reply"
                      required
                      maxLength={5000}
                      rows={3}
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      placeholder="Add a follow-up…"
                    />
                  </div>
                  <Button type="submit" disabled={!reply.trim() || replyMutation.isPending}>
                    {replyMutation.isPending ? "Sending…" : "Send reply"} <Send size={15} />
                  </Button>
                </form>
              ) : (
                <Notice>
                  This ticket is closed. Support can reopen it if more help is needed.
                </Notice>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
