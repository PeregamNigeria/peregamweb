import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Building2, ChevronDown, HardHat, Leaf, Package, Paintbrush, ShieldCheck, Users, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandPattern } from './Brand';
import type { CompanyContent } from '@/lib/company-content';
const icons = [Package, Leaf, Map, Building2, HardHat, Paintbrush, ShieldCheck, Users];
export function BusinessUnits({ company }: { company: CompanyContent }) {
  const [open, setOpen] = useState<string[]>([]);
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!company.units.some(unit => unit.id === id)) return;
      setOpen(current => current.includes(id) ? current : [...current, id]);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    };
    reveal(); window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, [company.units]);
  return <section id="peregam-group" className="relative isolate scroll-mt-24 overflow-hidden border-y bg-ivory">
    <BrandPattern variant="tiled" className="w-full opacity-[0.04]" />
    <div className="container-wide relative py-16 md:py-20">
      <h2 className="display text-3xl text-ink md:text-4xl">The wider Peregam group</h2>
      <div className="mt-5 h-px w-14 bg-amber" />
      <div className="mt-10 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {company.units.map((unit, i) => {
          const Icon = icons[i] ?? Building2; const expanded = open.includes(unit.id);
          return <article id={unit.id} key={unit.id} className="scroll-mt-24 border bg-background p-6">
            <Icon className="h-6 w-6 text-primary" strokeWidth={1.5} />
            <h3 className="mt-5 text-lg font-medium text-ink">{unit.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{unit.summary}</p>
            {unit.id === 'unit-manpower' ? <Button asChild variant="link" className="mt-4 h-auto px-0"><Link to="/about" hash="manpower-supply">View the three levels →</Link></Button> : <>
              <Button variant="ghost" className="mt-4 h-auto gap-2 px-0 text-primary" aria-expanded={expanded} aria-controls={`${unit.id}-details`} onClick={()=>setOpen(current => expanded ? current.filter(id => id !== unit.id) : [...current, unit.id])}>Details <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} /></Button>
              <div id={`${unit.id}-details`} hidden={!expanded} className="mt-5 space-y-4 border-t pt-5 text-sm leading-relaxed text-muted-foreground">
                {unit.id === 'unit-town-planning' && <><span className="inline-block border border-amber px-2 py-1 text-xs text-gold-text">{company.top_rec_badge}</span><p>{company.top_rec_sentence}</p><p>{company.planners_experience}</p></>}
                {unit.paragraphs.map(p => <p key={p}>{p}</p>)}
                {unit.services.length > 0 && <ul className="list-disc space-y-2 pl-4">{unit.services.map(s => <li key={s}>{s}</li>)}</ul>}
                {unit.id === 'unit-procurement' && <Button asChild variant="link" className="h-auto px-0"><Link to="/contact">Make an enquiry →</Link></Button>}
              </div>
            </>}
          </article>;
        })}
      </div>
    </div>
  </section>;
}
