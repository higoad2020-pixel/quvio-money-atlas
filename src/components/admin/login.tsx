import { useState, type FormEvent } from "react";
import { Link, useNavigate, useHydrated } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminAccess, recordAdminAccess } from "@/lib/admin.functions";
export function AdminLogin() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const check = useServerFn(getAdminAccess);
  const record = useServerFn(recordAdminAccess);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error("Sign-in failed. Check your email and password.");
      const access = await check();
      if (!access.authorized) {
        await supabase.auth.signOut();
        throw new Error(
          "This account does not have administration access. Ask the owner to assign a staff role.",
        );
      }
      await record();
    },
    onSuccess: () => {
      void navigate({ to: "/admin", replace: true });
    },
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    login.mutate();
  }
  return (
    <main
      className="admin-login"
      data-testid={hydrated ? "admin-login-ready" : "admin-login-loading"}
    >
      <Link to="/" className="admin-back">
        <ArrowLeft size={16} /> Back to Quvio
      </Link>
      <section className="admin-login-card">
        <div className="admin-lock">
          <ShieldCheck size={32} />
        </div>
        <span className="admin-eyebrow">QUVIO · ADMINISTRATION</span>
        <h1>Authorized access only.</h1>
        <p>Sign in to your administration workspace. Every session is verified on the server.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-email">Administrator email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {login.error && (
            <p className="admin-error" role="alert">
              {login.error.message}
            </p>
          )}
          <button className="admin-primary" disabled={!hydrated || login.isPending}>
            {login.isPending ? "Verifying access…" : "Sign in to administration"}
          </button>
        </form>
        <p className="admin-login-note">
          Customer accounts cannot access this area. Staff roles can only be assigned through
          privileged setup.
        </p>
        <Link to="/auth" search={{ mode: "forgot" }}>
          Forgot your password?
        </Link>
      </section>
      <footer>Protected sessions · Role-based access · Audit trail</footer>
    </main>
  );
}
