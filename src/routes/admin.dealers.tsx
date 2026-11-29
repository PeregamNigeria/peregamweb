import { adminHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import type { Database } from "@/integrations/supabase/types";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/dealers")({ head: () => adminHead("Dealer applications administration", "Review Peregam dealer applications."), component: Dealers });

type App = Database["public"]["Tables"]["dealer_applications"]["Row"];
const STATUSES = ["New", "Under Review", "Contacted", "Approved", "Declined", "Archived"];

function Dealers() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "dealers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("dealer_applications").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const list = data.filter((d) => (!status || d.status === status) && `${d.ref} ${d.full_name} ${d.company_name} ${d.city} ${d.other_city ?? ""} ${d.email}`.toLowerCase().includes(q.toLowerCase()));

  async function save(id: string, patch: Partial<App>) {
    const { error } = await supabase.from("dealer_applications").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["admin", "dealers"] });
  }

  return (
    <div>
      <h1 className="text-3xl font-light text-ink">Dealer applications</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input placeholder="Search applicant, company, city, email…" value={q} onChange={(e) => setQ(e.target.value)} className={`${adminField} mt-0 max-w-sm`} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${adminField} mt-0 w-auto`}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {isLoading ? <p className="mt-8 text-sm text-muted-foreground">Loading…</p> : list.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No dealer applications yet.</p>
      ) : (
        <ul className="mt-6 divide-y border bg-background">
          {list.map((d) => (
            <li key={d.id}>
              <button onClick={() => setOpenId(openId === d.id ? null : d.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-4 p-4 text-left hover:bg-secondary">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{d.company_name} <span className="text-xs font-normal text-muted-foreground">· {d.full_name}</span></p>
                  <p className="truncate text-xs text-muted-foreground">{d.ref} · {new Date(d.created_at).toLocaleString()} · {d.city === "Other" ? d.other_city : d.city}</p>
                </div>
                <span className={`self-center px-2 py-1 text-xs ${d.status === "New" ? "bg-amber text-amber-foreground" : "bg-secondary text-ink"}`}>{d.status}</span>
              </button>
              {openId === d.id && <Detail d={d} onSave={save} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Detail({ d, onSave }: { d: App; onSave: (id: string, p: Partial<App>) => void }) {
  const [notes, setNotes] = useState(d.notes ?? "");
  return (
    <div className="grid gap-6 border-t bg-ivory p-5 md:grid-cols-2">
      <dl className="space-y-1 text-sm">
        <p><a className="text-primary underline" href={`mailto:${d.email}`}>{d.email}</a> · <a className="text-primary underline" href={`tel:${d.phone}`}>{d.phone}</a></p>
        <p>Address: {d.business_address}</p>
        <p>City: {d.city}{d.other_city ? ` — ${d.other_city}` : ""}</p>
        {d.additional_info && <p className="whitespace-pre-wrap pt-3 text-muted-foreground">{d.additional_info}</p>}
        <p className="pt-3 text-xs text-muted-foreground">Email notification: {d.email_status}{d.email_error ? ` — ${d.email_error}` : ""}</p>
      </dl>
      <div className="space-y-3">
        <label className="block text-sm text-ink">Status
          <select defaultValue={d.status} onChange={(e) => onSave(d.id, { status: e.target.value })} className={adminField}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block text-sm text-ink">Internal notes
          <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className={adminField} />
        </label>
        <Button variant="navy" size="sm" onClick={() => onSave(d.id, { notes })}>Save notes</Button>
      </div>
    </div>
  );
}
