import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { Building2, Handshake, Inbox, LayoutGrid, Loader2, LogOut, Package, Settings, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BrandPattern } from "@/components/site/Brand";
import { Wordmark } from "@/components/site/SiteHeader";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Staff sign in | Peregam" }, { name: "description", content: "Staff access to Peregam administration." }, { property: "og:title", content: "Staff sign in | Peregam" }, { property: "og:description", content: "Staff access to Peregam administration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

export const adminField = "mt-1 w-full border border-input bg-background px-3 py-2 text-sm focus:border-primary";

function AdminLayout() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return setIsAdmin(null);
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  if (session === undefined || (session && isAdmin === null))
    return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin text-ink" /></div>;
  if (!session) return <Login />;
  if (!isAdmin)
    return (
      <div className="grid min-h-screen place-items-center bg-ivory p-6 text-center">
        <div>
          <h1 className="text-2xl font-light text-ink">Access restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your account ({session.user.email}) is not an administrator.</p>
          <Button variant="line" className="mt-6" onClick={() => supabase.auth.signOut()}>Sign out</Button>
        </div>
      </div>
    );

  const nav = [
    { to: "/admin", label: "Enquiries", icon: Inbox, exact: true },
    { to: "/admin/dealers", label: "Dealer applications", icon: Handshake },
    { to: "/admin/projects", label: "Projects", icon: Building2 },
    { to: "/admin/products", label: "Products", icon: Package },
    { to: "/admin/categories", label: "Categories & types", icon: LayoutGrid },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="bg-ink text-on-navy lg:min-h-screen">
        <div className="flex items-center justify-between p-6 lg:block">
          <Link to="/"><Wordmark light /></Link>
          <p className="eyebrow mt-1 hidden text-on-navy-muted lg:block">Admin</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: "exact" in n }} className="flex shrink-0 items-center gap-3 px-3 py-2 text-sm text-on-navy-muted hover:text-on-navy" activeProps={{ className: "bg-ink-soft text-on-navy" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
          <Link to="/" className="flex shrink-0 items-center gap-3 px-3 py-2 text-sm text-on-navy-muted hover:text-on-navy"><ExternalLink className="h-4 w-4" /> View site</Link>
          <button onClick={() => supabase.auth.signOut()} className="flex shrink-0 items-center gap-3 px-3 py-2 text-left text-sm text-on-navy-muted hover:text-on-navy">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </nav>
      </aside>
      <div className="min-w-0 p-5 md:p-10">
        <Outlet />
      </div>
    </div>
  );
}

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [hasAdmin, setHasAdmin] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.rpc("admin_exists").then(({ data }) => setHasAdmin(!!data));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email"));
    const password = String(fd.get("password"));
    setBusy(true);
    setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  return (
    <div className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-ink p-6">
      <BrandPattern variant="tiled" />
      <form onSubmit={submit} className="relative w-full max-w-sm bg-background p-8">
        <Wordmark />
        <h1 className="mt-6 text-2xl font-light text-ink">{mode === "in" ? "Staff sign in" : "Create administrator account"}</h1>
        {mode === "up" && <p className="mt-2 text-xs text-muted-foreground">The first account created becomes the site administrator.</p>}
        <label className="mt-6 block text-sm text-ink">Email<input name="email" type="email" required autoComplete="email" className={adminField} /></label>
        <label className="mt-4 block text-sm text-ink">Password<input name="password" type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} className={adminField} /></label>
        {msg && <p className="mt-4 text-sm text-destructive" role="alert">{msg}</p>}
        <Button type="submit" variant="navy" size="xl" className="mt-6 w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} {mode === "in" ? "Sign in" : "Create account"}
        </Button>
        {!hasAdmin && (
          <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 w-full text-center text-sm text-primary underline">
            {mode === "in" ? "First time? Create the administrator account" : "Back to sign in"}
          </button>
        )}
      </form>
    </div>
  );
}
