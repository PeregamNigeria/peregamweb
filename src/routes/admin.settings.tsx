import { adminHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DEFAULT_SETTINGS } from "@/lib/data";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/settings")({ head: () => adminHead("Website settings", "Manage Peregam company content, contacts and credentials."), component: SettingsAdmin });

function SettingsAdmin() {
  const qc = useQueryClient();
  const { data: rows } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await supabase.from("site_settings").select("*")).data ?? [] });
  const { data: leaders = [] } = useQuery({ queryKey: ["admin", "leaders"], queryFn: async () => (await supabase.from("leaders").select("*").order("sort_order")).data ?? [] });
  const { data: rooms = [] } = useQuery({ queryKey: ["admin", "showrooms"], queryFn: async () => (await supabase.from("showrooms").select("*").order("sort_order")).data ?? [] });
  const { data: certs = [] } = useQuery({ queryKey: ["admin", "certs"], queryFn: async () => (await supabase.from("certifications").select("*").order("sort_order")).data ?? [] });

  const [companyText, setCompanyText] = useState(JSON.stringify(DEFAULT_SETTINGS.company, null, 2));
  const [notify, setNotify] = useState("");
  const [email, setEmail] = useState(DEFAULT_SETTINGS.contact.email);
  const [phone, setPhone] = useState(DEFAULT_SETTINGS.contact.phone);
  const [phones, setPhones] = useState(DEFAULT_SETTINGS.contact.phones.join("\n"));
  const [emails, setEmails] = useState(DEFAULT_SETTINGS.contact.emails.join("\n"));
  const [teamPublished, setTeamPublished] = useState(false);
  const [teamGroups, setTeamGroups] = useState<Record<string, string>>({});
  const [showrooms, setShowrooms] = useState(DEFAULT_SETTINGS.showrooms.join("\n"));
  const [headline, setHeadline] = useState(DEFAULT_SETTINGS.homepage.headline);
  const [subtext, setSubtext] = useState(DEFAULT_SETTINGS.homepage.subtext);

  useEffect(() => {
    for (const r of rows ?? []) {
      const v = r.value as any;
      if (r.key === "company") setCompanyText(JSON.stringify({ ...DEFAULT_SETTINGS.company, ...v }, null, 2));
      if (r.key === "notification_email") setNotify(v);
      if (r.key === "contact") { setEmail(v.email); setPhone(v.primary_phone ?? v.phone); setPhones((v.phones ?? DEFAULT_SETTINGS.contact.phones).join("\n")); setEmails((v.emails ?? DEFAULT_SETTINGS.contact.emails).join("\n")); }
      if (r.key === "primary_phone") setPhone(v);
      if (r.key === "team_published") setTeamPublished(v === true);
      if (r.key === "team_groups") setTeamGroups(v);
      if (r.key === "showrooms") setShowrooms(v.join("\n"));
      if (r.key === "homepage") { setHeadline(v.headline); setSubtext(v.subtext); }
    }
  }, [rows]);

  async function saveSettings() {
    let company; try { company = JSON.parse(companyText); if (!company || typeof company !== "object" || Array.isArray(company)) throw new Error(); if (!/^https:\/\//.test(company.production_url)) throw new Error(); } catch { toast.error("Check company content and use a valid HTTPS production URL."); return; }
    const { error } = await supabase.from("site_settings").upsert([
      { key: "company", value: company },
      { key: "notification_email", value: notify.trim() },
      { key: "contact", value: { email: email.trim(), phone: phone.trim(), primary_phone: phone.trim(), phones: [phone.trim(), ...phones.split("\n").map(s => s.trim()).filter(s => s && s !== phone.trim())], emails: [email.trim(), ...emails.split("\n").map(s => s.trim()).filter(s => s && s !== email.trim())] } },
      { key: "primary_phone", value: phone.trim() },
      { key: "showrooms", value: showrooms.split("\n").map((s) => s.trim()).filter(Boolean) },
      { key: "homepage", value: { headline, subtext } },
    ]);
    if (error) { toast.error(error.message); return; }
    toast.success("Settings saved");
    qc.invalidateQueries();
  }

  async function run(p: PromiseLike<{ error: { message: string } | null }>, ok = "Saved") {
    const { error } = await p;
    if (error) toast.error(error.message); else toast.success(ok);
    qc.invalidateQueries();
  }

  return (
    <div className="max-w-4xl space-y-10">
      <h1 className="text-3xl font-light text-ink">Website settings</h1>
      <section className="grid gap-4 border bg-background p-6 md:grid-cols-2">
        <label className="text-sm text-ink md:col-span-2">Enquiry notification email<input type="email" value={notify} onChange={(e) => setNotify(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink">Public contact email<input value={email} onChange={(e) => setEmail(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink">Primary phone / WhatsApp<input value={phone} onChange={(e) => setPhone(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink">Company phone numbers<textarea rows={3} value={phones} onChange={(e) => setPhones(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink">Company email addresses<textarea rows={2} value={emails} onChange={(e) => setEmails(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink md:col-span-2">Homepage headline<input value={headline} onChange={(e) => setHeadline(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink md:col-span-2">Homepage supporting text<textarea rows={2} value={subtext} onChange={(e) => setSubtext(e.target.value)} className={adminField} /></label>
        <label className="text-sm text-ink md:col-span-2">Company, credentials and business units<textarea rows={18} value={companyText} onChange={e=>setCompanyText(e.target.value)} className={`${adminField} font-mono`} /></label>
        <div><Button variant="navy" onClick={saveSettings}>Save settings</Button></div>
        <p className="text-xs text-muted-foreground md:col-span-2">Featured homepage products are managed on each product (Featured + order).</p>
      </section>

      <section className="border bg-background p-6">
        <h2 className="eyebrow text-muted-foreground">Showrooms (Contact page)</h2>
        <div className="mt-4 space-y-4">
          {rooms.map((r) => (
            <div key={r.id} className="grid gap-2 border p-4 md:grid-cols-2">
              <input defaultValue={r.city} onBlur={(e) => run(supabase.from("showrooms").update({ city: e.target.value }).eq("id", r.id))} className={adminField} aria-label="City" />
              <input defaultValue={r.area ?? ""} onBlur={(e) => run(supabase.from("showrooms").update({ area: e.target.value }).eq("id", r.id))} className={adminField} aria-label="Area" placeholder="Area / neighbourhood" />
              <input defaultValue={r.address ?? ""} onBlur={(e) => run(supabase.from("showrooms").update({ address: e.target.value }).eq("id", r.id))} className={`${adminField} md:col-span-2`} aria-label="Address" placeholder="Address" />
              <input defaultValue={r.phone ?? ""} onBlur={(e) => run(supabase.from("showrooms").update({ phone: e.target.value || null }).eq("id", r.id))} className={adminField} aria-label="Showroom phone" placeholder="Showroom phone" />
              <select defaultValue={r.status} onChange={(e) => run(supabase.from("showrooms").update({ status: e.target.value }).eq("id", r.id))} className={adminField} aria-label="Status">
                <option value="open">Open</option><option value="coming_soon">Coming soon</option>
              </select>
              <textarea defaultValue={r.hours ?? ""} rows={2} onBlur={(e) => run(supabase.from("showrooms").update({ hours: e.target.value }).eq("id", r.id))} className={`${adminField} md:col-span-2`} aria-label="Opening hours" placeholder="Opening hours" />
              <button onClick={() => confirm("Remove this showroom?") && run(supabase.from("showrooms").delete().eq("id", r.id), "Removed")} className="justify-self-start text-sm text-destructive"><Trash2 className="inline h-4 w-4" /> Remove</button>
            </div>
          ))}
          <Button variant="line" onClick={() => run(supabase.from("showrooms").insert({ city: "New city", status: "coming_soon", sort_order: rooms.length + 1 }), "Added")}><Plus /> Add showroom</Button>
        </div>
      </section>

      <section className="border bg-background p-6">
        <h2 className="eyebrow text-muted-foreground">Our team</h2>
        <label className="mt-4 flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={teamPublished} onChange={e => { setTeamPublished(e.target.checked); run(supabase.from("site_settings").upsert({ key: "team_published", value: e.target.checked })); }} className="accent-primary" /> Publish approved team profiles</label>
        <div className="mt-4 space-y-4">
          {leaders.map((l) => (
            <div key={l.id} className="grid gap-2 border p-4 md:grid-cols-2">
              <input defaultValue={l.name} onBlur={(e) => run(supabase.from("leaders").update({ name: e.target.value }).eq("id", l.id))} className={adminField} aria-label="Name" />
              <input defaultValue={l.role} onBlur={(e) => run(supabase.from("leaders").update({ role: e.target.value }).eq("id", l.id))} className={adminField} aria-label="Role" />
              <select aria-label="Team group" value={teamGroups[l.id] ?? "Executive Leadership"} onChange={e => { const next = { ...teamGroups, [l.id]: e.target.value }; setTeamGroups(next); run(supabase.from("site_settings").upsert({ key: "team_groups", value: next })); }} className={adminField}>{["Executive Leadership", "Senior Management", "Administrative and Sales"].map(group => <option key={group}>{group}</option>)}</select>
              <textarea defaultValue={l.bio ?? ""} rows={2} onBlur={(e) => run(supabase.from("leaders").update({ bio: e.target.value }).eq("id", l.id))} className={`${adminField} md:col-span-2`} aria-label="Biography" />
              <input defaultValue={l.photo_url ?? ""} placeholder="Approved photo URL (optional)" onBlur={(e) => run(supabase.from("leaders").update({ photo_url: e.target.value || null }).eq("id", l.id))} className={adminField} aria-label="Photo URL" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked={l.published} onChange={e => run(supabase.from("leaders").update({ published: e.target.checked }).eq("id", l.id))} /> Published profile</label>
              <button onClick={() => confirm("Remove this person?") && run(supabase.from("leaders").delete().eq("id", l.id), "Removed")} className="justify-self-end text-sm text-destructive"><Trash2 className="inline h-4 w-4" /> Remove</button>
            </div>
          ))}
          <Button variant="line" onClick={() => run(supabase.from("leaders").insert({ name: "New person", role: "Role", sort_order: leaders.length + 1 }), "Added")}><Plus /> Add person</Button>
        </div>
      </section>

      <section className="border bg-background p-6">
        <h2 className="eyebrow text-muted-foreground">Certifications</h2>
        <p className="mt-2 text-xs text-muted-foreground">Only display credentials verified for the relevant products or business.</p>
        <div className="mt-4 space-y-3">
          {certs.map((c) => (
            <div key={c.id} className="grid items-center gap-2 md:grid-cols-[1fr_2fr_auto_auto]">
              <input defaultValue={c.name} onBlur={(e) => run(supabase.from("certifications").update({ name: e.target.value }).eq("id", c.id))} className={adminField} aria-label="Name" />
              <input defaultValue={c.description ?? ""} onBlur={(e) => run(supabase.from("certifications").update({ description: e.target.value }).eq("id", c.id))} className={adminField} aria-label="Description" />
              <label className="flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={c.visible} onChange={(e) => run(supabase.from("certifications").update({ visible: e.target.checked }).eq("id", c.id))} className="accent-primary" /> Visible</label>
              <button aria-label="Delete" onClick={() => confirm("Delete?") && run(supabase.from("certifications").delete().eq("id", c.id), "Deleted")} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <Button variant="line" onClick={() => run(supabase.from("certifications").insert({ name: "New credential", sort_order: certs.length + 1, visible: false }), "Added")}><Plus /> Add credential</Button>
        </div>
      </section>
    </div>
  );
}
