import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, Save, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { adminField } from './admin';
import type { Database } from '@/integrations/supabase/types';
type Project = Database['public']['Tables']['projects']['Row'];
export const Route = createFileRoute('/admin/projects')({ head:()=>({meta:[{title:'Projects administration | Peregam'},{name:'description',content:'Manage published Peregam projects.'},{property:'og:title',content:'Projects administration | Peregam'},{property:'og:description',content:'Manage published Peregam projects.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]}), component: ProjectsAdmin });
function ProjectsAdmin() {
  const qc = useQueryClient();
  const {data:projects=[]} = useQuery({queryKey:['admin','projects'],queryFn:async()=>{ const {data,error}=await supabase.from('projects').select('*').order('display_order'); if(error) throw error; return data; }});
  async function add() { const {error}=await supabase.from('projects').insert({}); if(error) toast.error(error.message); else qc.invalidateQueries(); }
  return <div><div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-light text-ink">Projects</h1><Button variant="navy" onClick={add}><Plus /> Add project</Button></div><div className="mt-8 space-y-6">{projects.map(p=><ProjectEditor key={p.id} project={p} />)}</div></div>;
}
function ProjectEditor({project}:{project:Project}) {
  const [value,setValue]=useState(project); const [busy,setBusy]=useState(false); const qc=useQueryClient();
  async function save() { if(value.published && (!value.title.trim() || !value.location.trim() || !value.sector.trim() || !value.image.trim())) {toast.error('Add a title, location, sector and image before publishing.'); return;} setBusy(true); const {error}=await supabase.from('projects').update(value).eq('id',project.id); setBusy(false); if(error) toast.error(error.message); else {toast.success('Project saved');qc.invalidateQueries();} }
  async function upload(file:File|undefined) { if(!file)return;setBusy(true);const path=`projects/${crypto.randomUUID()}-${file.name}`;const {error}=await supabase.storage.from('product-images').upload(path,file);if(error)toast.error(error.message);else {const {data}=await supabase.storage.from('product-images').createSignedUrl(path,60*60*24*365*10);if(data)setValue(v=>({...v,image:data.signedUrl}));}setBusy(false); }
  return <article className="grid gap-4 border bg-background p-6 md:grid-cols-2">{(['title','location','sector','image'] as const).map(key=><label key={key} className="text-sm capitalize text-ink">{key}<input value={value[key]} onChange={e=>setValue(v=>({...v,[key]:e.target.value}))} className={adminField} /></label>)}<label className="text-sm text-ink md:col-span-2">Short description<textarea value={value.description} onChange={e=>setValue(v=>({...v,description:e.target.value}))} className={adminField} /></label><label className="text-sm text-ink">Display order<input type="number" value={value.display_order} onChange={e=>setValue(v=>({...v,display_order:Number(e.target.value)}))} className={adminField} /></label><label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={value.published} onChange={e=>setValue(v=>({...v,published:e.target.checked}))} className="accent-primary" /> Published</label><div className="flex gap-3"><Button variant="navy" onClick={save} disabled={busy}>{busy?<Loader2 className="animate-spin" />:<Save />} Save</Button><Button asChild variant="outline"><label className="cursor-pointer"><Upload /> Image<input type="file" accept="image/*" className="hidden" onChange={e=>upload(e.target.files?.[0])} /></label></Button></div>{value.image && <img src={value.image} alt={value.title} className="aspect-[4/3] w-40 object-cover" />}</article>;
}
