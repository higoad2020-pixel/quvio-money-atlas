import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/components/auth/account-context";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/reset-password")({ head: () => pageHead("Reset password"), component: ResetPassword });
function ResetPassword() {
  const { recovery, user, loading } = useAccount();
  const [fromRecovery, setFromRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => { setFromRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  const action = useMutation({ mutationFn: async () => {
    if (!user || !(recovery || fromRecovery)) throw new Error("Open the password reset link from your email.");
    if (password.length < 8) throw new Error("Use at least 8 characters.");
    if (password !== confirmation) throw new Error("The passwords do not match.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  } });
  function submit(e: FormEvent) { e.preventDefault(); action.mutate(); }
  return <main className="account-screen"><Link to="/" className="account-home">← Quvio home</Link><section className="account-card"><h1>Set a new password</h1>
    {action.isSuccess ? <><p role="status">Your password has been updated.</p><Link to="/overview">Open dashboard →</Link></> : loading ? <p role="status">Checking your reset link…</p> : !user || !(fromRecovery || recovery) ? <><p>Open the password reset link from your email to continue.</p><Link to="/auth" search={{ mode: "forgot" }}>Request a new reset link</Link></> : <form className="account-form" onSubmit={submit}>
      <label>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label>Confirm new password<input type="password" required minLength={8} autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label>
      <Button type="submit" disabled={action.isPending}>{action.isPending ? "Saving…" : "Update password"}</Button>
    </form>}{action.error && <p role="alert">{action.error.message}</p>}</section></main>;
}
