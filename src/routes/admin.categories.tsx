import { adminHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/data";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/categories")({ head: () => adminHead("Categories administration", "Manage Peregam tile categories and enquiry types."), component: CategoriesAdmin });

const GROUPS = [
  { catalog: "tiles", kind: "material", label: "Tile materials / effects" },
  { catalog: "tiles", kind: "application", label: "Tile applications & settings" },
];

function CategoriesAdmin() {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({ queryKey: ["admin", "categories"], queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [] });
  const { data: types = [] } = useQuery({ queryKey: ["admin", "types"], queryFn: async () => (await supabase.from("enquiry_types").select("*").order("sort_order")).data ?? [] });
  const refresh = () => qc.invalidateQueries();

  async function run(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p;
    if (error) toast.error(error.message);
    refresh();
  }

  return (
    <div className="max-w-4xl space-y-10">
      <h1 className="text-3xl font-light text-ink">Categories & enquiry types</h1>
      {GROUPS.map((g) => {
        const list = cats.filter((c) => c.catalog === g.catalog && c.kind === g.kind && !c.parent_id);
        return (
          <Group
            key={g.label}
            title={g.label}
            items={list.map((c) => ({ id: c.id, name: c.name, active: c.active, sort: c.sort_order }))}
            onAdd={(name) => run(supabase.from("categories").insert({ catalog: g.catalog, kind: g.kind, name, slug: slugify(name), sort_order: list.length + 1 }))}
            onRename={(id, name) => run(supabase.from("categories").update({ name }).eq("id", id))}
            onToggle={(id, active) => run(supabase.from("categories").update({ active }).eq("id", id))}
            onDelete={(id) => run(supabase.from("categories").delete().eq("id", id))}
            onSwap={(a, b) => run(Promise.all([supabase.from("categories").update({ sort_order: b.sort }).eq("id", a.id), supabase.from("categories").update({ sort_order: a.sort }).eq("id", b.id)]).then((r) => r[0]))}
          />
        );
      })}
      <section className="border bg-background p-6">
        <h2 className="eyebrow text-muted-foreground">Collections by look</h2>
        <div className="mt-4 space-y-3">{cats.filter(c => c.parent_id).map(c => <div key={c.id} className="grid gap-2 sm:grid-cols-2">
          <input aria-label="Collection name" defaultValue={c.name} className={adminField} onBlur={e => run(supabase.from("categories").update({ name: e.target.value }).eq("id", c.id))} />
          <select aria-label={`Look for ${c.name}`} value={c.parent_id ?? ""} className={adminField} onChange={async e => {
            const nextParent = e.target.value;
            const links = await supabase.from("product_categories").select("product_id").eq("category_id", c.id);
            for (const link of links.data ?? []) {
              if (!link.product_id) continue;
              const others = await supabase.from("product_categories").select("category_id").eq("product_id", link.product_id).neq("category_id", c.id);
              const needsOld = (others.data ?? []).some(linked => cats.some(cat => cat.id === linked.category_id && cat.parent_id === c.parent_id));
              if (c.parent_id && !needsOld) await supabase.from("product_categories").delete().eq("product_id", link.product_id).eq("category_id", c.parent_id);
              await supabase.from("product_categories").upsert({product_id:link.product_id,category_id:nextParent});
            }
            await run(supabase.from("categories").update({ parent_id: nextParent }).eq("id", c.id));
          }}>{cats.filter(look => look.catalog === "tiles" && look.kind === "material" && !look.parent_id).map(look => <option key={look.id} value={look.id}>{look.name}</option>)}</select>
        </div>)}</div>
        {cats.filter(look => look.catalog === "tiles" && look.kind === "material" && !look.parent_id).map(look => <Group key={look.id} title={look.name} items={cats.filter(c => c.parent_id === look.id).map(c => ({id:c.id,name:c.name,active:c.active,sort:c.sort_order}))}
          onAdd={name => run(supabase.from("categories").insert({catalog:"tiles",kind:"material",name,slug:`collection-${slugify(name)}`,parent_id:look.id,sort_order:cats.filter(c => c.parent_id === look.id).length+1}))}
          onRename={(id,name) => run(supabase.from("categories").update({name}).eq("id",id))} onToggle={(id,active) => run(supabase.from("categories").update({active}).eq("id",id))} onDelete={id => run(supabase.from("categories").delete().eq("id",id))}
          onSwap={(a,b) => run(Promise.all([supabase.from("categories").update({sort_order:b.sort}).eq("id",a.id),supabase.from("categories").update({sort_order:a.sort}).eq("id",b.id)]).then(r=>r[0]))} />)}
      </section>
      {(["contact", "quote"] as const).map((form) => {
        const list = types.filter((t) => t.form === form && !/furniture/i.test(t.name));
        return (
          <Group
            key={form}
            title={form === "contact" ? "Contact form enquiry types" : "Quote form enquiry types"}
            items={list.map((t) => ({ id: t.id, name: t.name, active: t.active, sort: t.sort_order }))}
            onAdd={(name) => run(supabase.from("enquiry_types").insert({ form, name, sort_order: list.length + 1 }))}
            onRename={(id, name) => run(supabase.from("enquiry_types").update({ name }).eq("id", id))}
            onToggle={(id, active) => run(supabase.from("enquiry_types").update({ active }).eq("id", id))}
            onDelete={(id) => run(supabase.from("enquiry_types").delete().eq("id", id))}
            onSwap={(a, b) => run(Promise.all([supabase.from("enquiry_types").update({ sort_order: b.sort }).eq("id", a.id), supabase.from("enquiry_types").update({ sort_order: a.sort }).eq("id", b.id)]).then((r) => r[0]))}
          />
        );
      })}
    </div>
  );
}

type Item = { id: string; name: string; active: boolean; sort: number };

function Group(props: {
  title: string; items: Item[]; onAdd: (n: string) => void; onRename: (id: string, n: string) => void;
  onToggle: (id: string, a: boolean) => void; onDelete: (id: string) => void; onSwap: (a: Item, b: Item) => void;
}) {
  const [name, setName] = useState("");
  return (
    <section className="border bg-background p-6">
      <h2 className="eyebrow text-muted-foreground">{props.title}</h2>
      <ul className="mt-4 divide-y">
        {props.items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2 py-2">
            <div className="flex flex-col">
              <Button variant="ghost" size="icon" aria-label="Move up" disabled={i === 0} onClick={() => { const o = props.items[i - 1]; if (o) props.onSwap(it, { ...o, sort: o.sort === it.sort ? it.sort - 1 : o.sort }); }} className="disabled:opacity-20"><ArrowUp className="h-3 w-3" /></Button>
              <Button variant="ghost" size="icon" aria-label="Move down" disabled={i === props.items.length - 1} onClick={() => { const o = props.items[i + 1]; if (o) props.onSwap(it, { ...o, sort: o.sort === it.sort ? it.sort + 1 : o.sort }); }} className="disabled:opacity-20"><ArrowDown className="h-3 w-3" /></Button>
            </div>
            <input defaultValue={it.name} onBlur={(e) => e.target.value !== it.name && e.target.value.trim() && props.onRename(it.id, e.target.value.trim())} className={`${adminField} mt-0 flex-1 ${it.active ? "" : "opacity-50"}`} aria-label="Name" />
            <label className="flex items-center gap-1 text-xs text-muted-foreground"><input type="checkbox" checked={it.active} onChange={(e) => props.onToggle(it.id, e.target.checked)} className="accent-primary" /> Active</label>
            <button aria-label="Delete" onClick={() => confirm(`Delete “${it.name}”?`) && props.onDelete(it.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { props.onAdd(name.trim()); setName(""); } }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add new…" className={`${adminField} mt-0`} />
        <Button type="submit" variant="navy"><Plus /> Add</Button>
      </form>
    </section>
  );
}
