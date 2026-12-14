import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { useAccount } from "./account-context";
import { accountSignupSchema, usernameSchema } from "@/lib/account-validation";

export function AccountPage({ mode }: { mode: "signin" | "signup" | "forgot" }) {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [notice, setNotice] = useState("");
  const [socialError, setSocialError] = useState("");
  const [socialBusy, setSocialBusy] = useState(false);
  const profile = useQuery({
    queryKey: ["account-profile", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("username").eq("id", user!.id).single();
      if (error) throw error;
      return data;
    }, retry: false,
  });
  useEffect(() => { setNotice(""); setSocialError(""); }, [mode]);
  useEffect(() => {
    if (user && profile.data?.username) void navigate({ to: "/overview", replace: true });
  }, [user, profile.data, navigate]);
  const action = useMutation({
    mutationFn: async () => {
      setNotice("");
      if (user) {
        const parsed = usernameSchema.parse(username);
        const { error } = await supabase.from("profiles").update({ username: parsed }).eq("id", user.id);
        if (error) throw error;
        return "profile";
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        return "reset";
      }
      if (mode === "signup") {
        const input = accountSignupSchema.parse({ username, email: email.trim(), password });
        const { data, error } = await supabase.auth.signUp({ email: input.email, password: input.password, options: { data: { username: input.username }, emailRedirectTo: window.location.origin } });
        if (error) throw error;
        return data.session ? "signed-in" : "confirm";
      }
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      return "signed-in";
    },
    onSuccess: async result => {
      setPassword("");
      if (result === "confirm") setNotice("Check your email to confirm your account, then sign in. No account session starts until confirmation.");
      else if (result === "reset") setNotice("If an account exists for this email, you’ll receive a password reset link.");
      else {
        await queryClient.invalidateQueries({ queryKey: ["account-profile"] });
        if (result === "profile") await navigate({ to: "/overview", replace: true });
      }
    },
  });
  async function social(provider: "google" | "lovable") {
    setSocialBusy(true); setSocialError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) setSocialError(result.error.message);
    } catch { setSocialError("Sign-in could not finish. Please try again."); }
    finally { setSocialBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); action.mutate(); }
  const title = user ? "Choose your username" : mode === "signup" ? "Create your Quvio account" : mode === "forgot" ? "Reset your password" : "Welcome back";
  const error = action.error;
  const errorText = error && "issues" in error && Array.isArray(error.issues) ? error.issues[0]?.message : error?.message;
  return <main className="account-screen">
    <Link to="/" className="account-home">← Quvio home</Link>
    <section className="account-card">
      <span className="account-eyebrow">QUVIO · ACCOUNT ACCESS</span>
      <h1>{title}</h1>
      <p>{user ? "This is your display name. Your email stays private." : "Your account is real. Financial activity remains a demo."}</p>
      {!user && mode !== "forgot" && <nav className="account-tabs" aria-label="Account access">
        <Link to="/auth" search={{ mode: "signup" }} className={mode === "signup" ? "selected" : ""}>Sign up</Link>
        <Link to="/auth" search={{ mode: "signin" }} className={mode === "signin" ? "selected" : ""}>Sign in</Link>
      </nav>}
      {loading || (user && profile.isPending) ? <p role="status">Loading your account…</p> : <form onSubmit={submit} className="account-form">
        {(user || mode === "signup") && <label>Username<input autoComplete="username" required minLength={3} maxLength={30} value={username} onChange={e => setUsername(e.target.value)} placeholder="Your username" /></label>}
        {!user && <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>}
        {!user && mode !== "forgot" && <label>Password<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} /></label>}
        <Button type="submit" disabled={action.isPending || socialBusy}>{action.isPending ? "Please wait…" : user ? "Save username & open dashboard" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}</Button>
      </form>}
      {(errorText || socialError || profile.error) && <p className="account-error" role="alert">{errorText || socialError || "Your profile could not load. Please refresh and try again."}</p>}
      {notice && <p className="account-notice" role="status">{notice}</p>}
      {!user && mode !== "forgot" && <>
        <Link className="account-forgot" to="/auth" search={{ mode: "forgot" }}>Forgot password?</Link>
        <div className="account-divider">or continue with</div>
        <div className="account-social">
          <Button type="button" variant="outline" className="google-signin" disabled={socialBusy || action.isPending} onClick={() => void social("google")}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google
          </Button>
          <Button type="button" variant="outline" disabled={socialBusy || action.isPending} onClick={() => void social("lovable")}><LovableMark />Continue with Lovable</Button>
        </div>
      </>}
      {mode === "forgot" && <Link className="account-forgot" to="/auth" search={{ mode: "signin" }}>Back to sign in</Link>}
    </section>
  </main>;
}
