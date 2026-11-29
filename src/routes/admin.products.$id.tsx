import { adminHead } from "@/lib/page-head";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Loader2, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { slugify, type Product } from "@/lib/data";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/products/$id")({ head: () => adminHead("Product editor", "Edit Peregam tile specifications, images and review status."), component: ProductEditor });

type Form = Omit<Product, "id" | "created_at" | "updated_at"> & { id?: string };

const EMPTY: Form = {
  catalog: "tiles", slug: "", name: "", collection: "", sku: "", description: "", material: "", dimensions: "", sizes: [], color: "", finish: "", style: "",
  brand: "", materials: "", upholstery: "", suitability: "", specs: [], documents: [], price: null, currency: "NGN", price_mode: "request_quote", price_unit: "m²",
  units: ["m²", "boxes"], status: "draft", featured: false, featured_order: 0, tags: [], images: [], related: [], seo_title: "", seo_description: "", is_sample: false, needs_review: false,
};

const toLines = (arr: unknown, a: string, b: string, sep: string) =>
  (Array.isArray(arr) ? arr : []).map((x: any) => `${x[a]}${sep}${x[b]}`).join("\n");
const fromLines = (s: string, a: string, b: string, sep: string) =>
  s.split("\n").map((l) => l.split(sep)).filter((p) => p.length >= 2 && (p[0] ?? "").trim()).map((p) => ({ [a]: (p[0] ?? "").trim(), [b]: p.slice(1).join(sep).trim() }));

function ProductEditor() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const qc = useQueryClient();
  const [f, setF] = useState<Form>(EMPTY);
  const [catIds, setCatIds] = useState<string[]>([]);
  const [specsText, setSpecsText] = useState("");
  const [docsText, setDocsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data: cats = [] } = useQuery({ queryKey: ["admin", "categories"], queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [] });
  const { data: all = [] } = useQuery({ queryKey: ["admin", "products"], queryFn: async () => (await supabase.from("products").select("*").order("created_at", { ascending: false })).data ?? [] });

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (!data) return;
      if (data.catalog !== "tiles") { nav({ to: "/admin/products" }); return; }
      setF(data);
      setSpecsText(toLines(data.specs, "label", "value", ": "));
      setDocsText(toLines(data.documents, "label", "url", " | "));
      const pc = await supabase.from("product_categories").select("category_id").eq("product_id", id);
      setCatIds((pc.data ?? []).flatMap((r) => r.category_id ? [r.category_id] : []));
    })();
  }, [id, isNew]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((cur) => ({ ...cur, [k]: v }));
  const txt = (k: keyof Form) => ({ value: (f[k] as string) ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never) });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
      if (error) { toast.error(error.message); continue; }
      const { data } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (data) urls.push(data.signedUrl);
    }
    set("images", [...f.images, ...urls]);
    setUploading(false);
  }
  const move = (i: number, d: number) => {
    const imgs = [...f.images];
    const j = i + d;
    if (j < 0 || j >= imgs.length) return;
    const current = imgs[i]; const target = imgs[j];
    if (!current || !target) return;
    [imgs[i], imgs[j]] = [target, current];
    set("images", imgs);
  };

  async function save() {
    if (f.catalog !== "tiles") return;
    if (!f.name.trim()) { toast.error("Name is required"); return; }
    if (f.price_mode === "price" && (f.price == null || isNaN(Number(f.price)))) { toast.error("Enter a price or choose another display mode"); return; }
    setSaving(true);
    const { id: _id, ...rest } = f as Form & { created_at?: string; updated_at?: string };
    delete (rest as any).created_at;
    const payload = {
      ...rest,
      slug: f.slug?.trim() ? slugify(f.slug) : slugify(f.name),
      specs: fromLines(specsText, "label", "value", ":"),
      documents: fromLines(docsText, "label", "url", "|"),
      price: f.price === null || (f.price as unknown) === "" ? null : Number(f.price),
      updated_at: new Date().toISOString(),
    };
    const res = isNew
      ? await supabase.from("products").insert(payload).select("id").single()
      : await supabase.from("products").update(payload).eq("id", id).select("id").single();
    if (res.error) { setSaving(false); toast.error(res.error.message); return; }
    const pid = res.data.id;
    await supabase.from("product_categories").delete().eq("product_id", pid);
    const selectedCats = cats.filter(c => catIds.includes(c.id) && c.catalog === f.catalog);
    const valid = [...new Set([...selectedCats.map(c => c.id), ...selectedCats.flatMap(c => c.parent_id ? [c.parent_id] : [])])];
    if (valid.length) await supabase.from("product_categories").insert(valid.map((category_id) => ({ product_id: pid, category_id })));
    qc.invalidateQueries();
    setSaving(false);
    toast.success("Product saved");
    if (isNew) nav({ to: "/admin/products/$id", params: { id: pid } });
  }

  async function del() {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries();
    toast.success("Product deleted");
    nav({ to: "/admin/products" });
  }

  const catalogCats = cats.filter((c) => c.catalog === f.catalog);
  const L = ({ children, label, span }: { children: React.ReactNode; label: string; span?: boolean }) => (
    <label className={`block text-sm text-ink ${span ? "md:col-span-2" : ""}`}>{label}{children}</label>
  );

  return (
    <div className="max-w-5xl">
      <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-ink"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-light text-ink">{isNew ? "New product" : f.name}</h1>
        <div className="flex gap-2">
          {!isNew && (
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="outline"><Trash2 /> Delete</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Delete this product?</AlertDialogTitle><AlertDialogDescription>This permanently removes “{f.name}”. Consider archiving instead.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={del}>Delete</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button variant="navy" onClick={save} disabled={saving}>{saving && <Loader2 className="animate-spin" />} Save</Button>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        <section className="grid gap-4 border bg-background p-6 md:grid-cols-2">
          <h2 className="eyebrow text-muted-foreground md:col-span-2">Basics</h2>
          <L label="Catalogue">
            <select className={adminField} value={f.catalog} onChange={(e) => { const c = e.target.value; set("catalog", c); set("units", c === "tiles" ? ["m²", "boxes"] : ["units"]); set("price_unit", c === "tiles" ? "m²" : "unit"); }}>
              <option value="tiles">Tiles</option>
            </select>
          </L>
          <L label="Status">
            <select className={adminField} value={f.status} onChange={(e) => set("status", e.target.value)}>
              <option value="published">Published</option><option value="draft">Draft (hidden)</option><option value="archived">Archived (hidden)</option>
            </select>
          </L>
          <L label="Name *"><input className={adminField} {...txt("name")} /></L>
          <L label="URL slug (auto from name if empty)"><input className={adminField} {...txt("slug")} /></L>
          <L label="Collection / series"><input className={adminField} {...txt("collection")} /></L>
          <L label="SKU / reference"><input className={adminField} {...txt("sku")} /></L>
          <L label="Description" span><textarea rows={4} className={adminField} {...txt("description")} /></L>
          <label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-primary" /> Featured on homepage</label>
          <L label="Featured order (lower first)"><input type="number" className={adminField} value={f.featured_order} onChange={(e) => set("featured_order", Number(e.target.value))} /></L>
          <label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={f.needs_review} onChange={(e) => set("needs_review", e.target.checked)} className="accent-primary" /> Needs review</label>
        </section>

        <section className="border bg-background p-6">
          <h2 className="eyebrow text-muted-foreground">Images</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {f.images.map((img, i) => (
              <div key={img + i} className="relative">
                <img src={img} alt="" className="aspect-square w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/80 p-1 text-on-navy">
                  <button aria-label="Move earlier" onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4 -rotate-90" /></button>
                  <span className="text-xs">{i === 0 ? "Main" : i + 1}</span>
                  <button aria-label="Move later" onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4 -rotate-90" /></button>
                  <button aria-label="Remove" onClick={() => set("images", f.images.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center border border-dashed text-sm text-muted-foreground hover:border-primary">
              {uploading ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-2"><Upload className="h-5 w-5" /> Upload</span>}
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
            </label>
          </div>
        </section>

        <section className="border bg-background p-6">
          <h2 className="eyebrow text-muted-foreground">Categories & tags</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {catalogCats.map((c) => (
              <label key={c.id} className={`cursor-pointer border px-3 py-1.5 text-sm ${catIds.includes(c.id) ? "border-primary bg-primary text-primary-foreground" : "text-ink"}`}>
                <input type="checkbox" className="sr-only" checked={catIds.includes(c.id)} onChange={() => setCatIds((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))} />
                {c.name} <span className="opacity-60">· {c.kind}</span>
              </label>
            ))}
            {catalogCats.length === 0 && <p className="text-sm text-muted-foreground">No categories yet — add some under Categories.</p>}
          </div>
          <L label="Search tags (comma-separated)">
            <input className={adminField} value={f.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
          </L>
        </section>

        <section className="grid gap-4 border bg-background p-6 md:grid-cols-2">
          <h2 className="eyebrow text-muted-foreground md:col-span-2">Specifications (leave blank to hide)</h2>
          {f.catalog === "tiles" ? (
            <>
              <L label="Brand / manufacturer"><input className={adminField} {...txt("brand")} /></L>
              <L label="Material / effect"><input className={adminField} {...txt("material")} /></L>
              <L label="Indoor / outdoor suitability"><input className={adminField} {...txt("suitability")} /></L>
            </>
          ) : (
            <>
              <L label="Brand / manufacturer"><input className={adminField} {...txt("brand")} /></L>
              <L label="Materials"><input className={adminField} {...txt("materials")} /></L>
              <L label="Upholstery / configuration"><input className={adminField} {...txt("upholstery")} /></L>
            </>
          )}
          <L label="Dimensions"><input className={adminField} {...txt("dimensions")} /></L>
          <L label="Available sizes (comma-separated)"><input className={adminField} value={f.sizes.join(", ")} onChange={(e) => set("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} /></L>
          <L label="Colour"><input className={adminField} {...txt("color")} /></L>
          <L label="Finish"><input className={adminField} {...txt("finish")} /></L>
          <L label="Style"><input className={adminField} {...txt("style")} /></L>
          <L label="Extra technical specs (one per line, Label: value)" span><textarea rows={4} className={adminField} value={specsText} onChange={(e) => setSpecsText(e.target.value)} /></L>
          <L label="Documents (one per line, Label | https://link)" span><textarea rows={3} className={adminField} value={docsText} onChange={(e) => setDocsText(e.target.value)} /></L>
        </section>

        <section className="grid gap-4 border bg-background p-6 md:grid-cols-2">
          <h2 className="eyebrow text-muted-foreground md:col-span-2">Pricing & quote units</h2>
          <L label="Price display">
            <select className={adminField} value={f.price_mode} onChange={(e) => set("price_mode", e.target.value)}>
              <option value="price">Show price</option><option value="request_price">Show “Request Price”</option><option value="request_quote">Show “Request a Quote”</option>
            </select>
          </L>
          <L label="Price (NGN)"><input type="number" min={0} className={adminField} value={f.price ?? ""} onChange={(e) => set("price", (e.target.value === "" ? null : Number(e.target.value)) as never)} /></L>
          <L label="Currency"><input className={adminField} {...txt("currency")} /></L>
          <L label="Price unit (e.g. m², box, unit)"><input className={adminField} {...txt("price_unit")} /></L>
          <L label="Quote units offered to visitors (comma-separated)" span>
            <input className={adminField} value={f.units.join(", ")} onChange={(e) => set("units", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
          </L>
        </section>

        <section className="grid gap-4 border bg-background p-6 md:grid-cols-2">
          <h2 className="eyebrow text-muted-foreground md:col-span-2">SEO & related products</h2>
          <L label="SEO title"><input className={adminField} {...txt("seo_title")} /></L>
          <L label="SEO description"><input className={adminField} {...txt("seo_description")} /></L>
          <div className="md:col-span-2">
            <p className="text-sm text-ink">Related products</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {all.filter((p) => p.id !== id && p.catalog === "tiles").map((p) => (
                <label key={p.id} className={`cursor-pointer border px-3 py-1 text-xs ${f.related.includes(p.id) ? "border-primary bg-primary text-primary-foreground" : "text-ink"}`}>
                  <input type="checkbox" className="sr-only" checked={f.related.includes(p.id)} onChange={() => set("related", f.related.includes(p.id) ? f.related.filter((x) => x !== p.id) : [...f.related, p.id])} />
                  {p.name}
                </label>
              ))}
            </div>
          </div>
        </section>
        <Button variant="navy" size="xl" onClick={save} disabled={saving}>{saving && <Loader2 className="animate-spin" />} Save product</Button>
      </div>
    </div>
  );
}
