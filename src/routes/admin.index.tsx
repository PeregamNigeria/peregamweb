import { adminHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/")({ head: () => adminHead("Enquiries administration", "Manage Peregam enquiries and historical quotations."), component: Enquiries });

const STATUSES = ["New", "In Progress", "Quoted", "Completed", "Archived"];

function Enquiries() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "enquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*, enquiry_items(*)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const list = data.filter((e) => {
    if (status && e.status !== status) return false;
    const hay = `${e.ref} ${e.full_name} ${e.email} ${e.phone} ${e.company ?? ""} ${e.enquiry_type} ${e.message}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  async function save(id: string, patch: { status?: string; notes?: string }) {
    const { error } = await supabase.from("enquiries").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["admin", "enquiries"] });
  }

  return (
    <div>
      <h1 className="text-3xl font-light text-ink">Enquiries</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input placeholder="Search name, email, reference…" value={q} onChange={(e) => setQ(e.target.value)} className={`${adminField} mt-0 max-w-sm`} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${adminField} mt-0 w-auto`}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {isLoading ? <p className="mt-8 text-sm text-muted-foreground">Loading…</p> : list.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No enquiries yet.</p>
      ) : (
        <ul className="mt-6 divide-y border bg-background">
          {list.map((e) => (
            <li key={e.id}>
              <button onClick={() => setOpenId(openId === e.id ? null : e.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-4 p-4 text-left hover:bg-secondary">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{e.full_name} <span className="text-xs font-normal text-muted-foreground">· {e.enquiry_type}</span></p>
                  <p className="truncate text-xs text-muted-foreground">{e.ref} · {new Date(e.created_at).toLocaleString()} · {e.kind}</p>
                </div>
                <span className={`self-center px-2 py-1 text-xs ${e.status === "New" ? "bg-amber text-amber-foreground" : "bg-secondary text-ink"}`}>{e.status}</span>
              </button>
              {openId === e.id && <Detail e={e} onSave={save} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Detail({ e, onSave }: { e: any; onSave: (id: string, p: { status?: string; notes?: string }) => void }) {
  const [notes, setNotes] = useState(e.notes ?? "");
  return (
    <div className="grid gap-6 border-t bg-ivory p-5 md:grid-cols-2">
      <div className="space-y-1 text-sm">
        <p><a className="text-ink underline" href={`mailto:${e.email}`}>{e.email}</a> · <a className="text-ink underline" href={`tel:${e.phone}`}>{e.phone}</a></p>
        {e.company && <p>Company: {e.company}</p>}
        {e.project_location && <p>Location: {e.project_location}</p>}
        {e.application && <p>Application: {e.application}</p>}
        <p className="whitespace-pre-wrap pt-3 text-muted-foreground">{e.message}</p>
        {e.enquiry_items?.length > 0 && (
          <table className="mt-4 w-full text-left text-xs">
            <thead><tr className="border-b"><th className="py-1">Product</th><th>Ref</th><th>Qty</th></tr></thead>
            <tbody>{e.enquiry_items.map((i: any) => <tr key={i.id} className="border-b"><td className="py-1">{i.product_name}</td><td>{i.sku}</td><td>{i.quantity} {i.unit}</td></tr>)}</tbody>
          </table>
        )}
        <p className="pt-3 text-xs text-muted-foreground">Email notification: {e.email_status}{e.email_error ? ` — ${e.email_error}` : ""}</p>
      </div>
      <div className="space-y-3">
        <label className="block text-sm text-ink">Status
          <select defaultValue={e.status} onChange={(ev) => onSave(e.id, { status: ev.target.value })} className={adminField}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block text-sm text-ink">Internal notes
          <textarea rows={4} value={notes} onChange={(ev) => setNotes(ev.target.value)} className={adminField} />
        </label>
        <Button variant="navy" size="sm" onClick={() => onSave(e.id, { notes })}>Save notes</Button>
      </div>
    </div>
  );
}
