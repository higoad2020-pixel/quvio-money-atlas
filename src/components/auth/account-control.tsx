import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "./account-context";
export function AccountControl() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const profile = useQuery({ queryKey: ["account-profile", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("profiles").select("username").eq("id", user!.id).single();
    if (error) throw error;
    return data;
  }, retry: false });
  async function signOut() {
    setBusy(true); setError("");
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { setError("Sign-out did not finish. Please try again."); setBusy(false); return; }
    await navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
  }
  if (loading) return <span className="account-header-status">Checking account…</span>;
  if (!user) return <Link to="/auth" search={{ mode: "signin" }} className="account-header-link">Sign in</Link>;
  const name = profile.data?.username || "Your account";
  return <div className="account-header"><Link to="/auth" className="account-header-link" aria-label="Your account">{name}</Link><button type="button" disabled={busy} onClick={() => void signOut()}>{busy ? "Signing out…" : "Sign out"}</button>{error && <span role="alert">{error}</span>}</div>;
}
