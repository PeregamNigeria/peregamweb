import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, Briefcase, Building2, CalendarCheck, ChevronDown, Compass, Droplets, Eye, Factory, FileCheck, Handshake, HardHat, Headset, Hotel, House, Landmark, Layers, Leaf, Lightbulb, Map, MapPinned, Package, Paintbrush, Palette, Route as RouteIcon, Ruler, ShieldCheck, Ship, Sparkles, Target, Truck, Users, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo, BrandPattern, PartnerLockup } from '@/components/site/Brand';
import { leadersQuery, MANUFACTURER_URL, settingsQuery } from '@/lib/data';
import tau from '@/assets/tau-ceramica-logo.asset.json';
import { teamInitials } from './initials';
import './about.css';

const tones = ['blue','purple','gold','ink'] as const;
const unitIcons = [Package, Leaf, Map, Building2, HardHat, Paintbrush, ShieldCheck, Users];
const valueIcons = [ShieldCheck, Zap, Award, Handshake, Compass];
const nav = [
  { id: 'who-we-are', label: 'Who we are', icon: Building2 },
  { id: 'vision-mission', label: 'Vision and Mission', icon: Target },
  { id: 'values', label: 'Values', icon: Compass },
  { id: 'partnership', label: 'Partnership', icon: Handshake },
  { id: 'team', label: 'Leadership', icon: Users },
  { id: 'peregam-group', label: 'Our group', icon: Package },
  { id: 'manpower-supply', label: 'Manpower', icon: Briefcase },
];
const advantages = [
  { title: 'Exclusive market representation', icon: BadgeCheck, text: 'Exclusive distribution rights within Nigeria and a direct strategic partnership with TAU Cerámica connect our customers to authentic products, manufacturer-backed quality assurance, and the latest collections and innovations from Spain.' },
  { title: 'Reliable supply chain and logistics', icon: Ship, text: 'We source directly from Spain and are committed to efficient procurement and distribution, aiming for consistent availability and timely delivery for projects of every scale. Availability and delivery arrangements are confirmed for each order.' },
  { title: 'Technical and customer support', icon: Headset, text: 'From product selection and specifications to technical consultation, after-sales support and dedicated customer service, we support customers throughout the project lifecycle.' },
];
function Chip({ icon: Icon, tone = 'blue' }: { icon: LucideIcon; tone?: string | undefined }) {
  return <span className="about-chip" data-tone={tone}><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>;
}
function Heading({ icon, eyebrow, title, tone = 'blue' }: { icon: LucideIcon; eyebrow: string; title: string; tone?: string }) {
  return <div className="relative"><div className="flex items-center gap-3"><Chip icon={icon} tone={tone} /><p className="eyebrow">{eyebrow}</p></div><h2 className="about-heading mt-5 max-w-4xl">{title}</h2><div className="about-gold-bar" /></div>;
}
export function AboutPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const { data: allLeaders } = useSuspenseQuery(leadersQuery());
  const company = settings.company;
  const leaders = settings.team_published ? allLeaders.filter(l => l.published) : [];
  const [active, setActive] = useState('who-we-are');
  const [open, setOpen] = useState<string[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const header = document.querySelector('header');
    const updateHeader = () => page.style.setProperty('--about-header-height', `${header?.getBoundingClientRect().height ?? 64}px`);
    updateHeader();
    const resize = new ResizeObserver(updateHeader);
    if (header) resize.observe(header);
    const revealHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (company.units.some(u => u.id === hash)) setOpen(v => v.includes(hash) ? v : [...v, hash]);
      if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: 'start' }));
    };
    revealHash(); window.addEventListener('hashchange', revealHash);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { (entry.target as HTMLElement).dataset['visible'] = 'true'; observer.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      page.dataset['motion'] = 'ready';
      page.querySelectorAll('.about-reveal').forEach(el => observer.observe(el));
    }
    const track = () => {
      const y = (header?.getBoundingClientRect().height ?? 64) + 130;
      let current = 'who-we-are';
      nav.forEach(n => { const el = document.getElementById(n.id); if (el && el.getBoundingClientRect().top <= y) current = n.id; });
      setActive(current);
    };
    window.addEventListener('scroll', track, { passive: true }); track();
    return () => { resize.disconnect(); observer.disconnect(); window.removeEventListener('hashchange', revealHash); window.removeEventListener('scroll', track); };
  }, [company.units]);
  const credentials = [
    { icon: FileCheck, text: `RC ${company.registration_number}` },
    { icon: CalendarCheck, text: `Incorporated ${company.incorporation_year}` },
    { icon: Landmark, text: company.registration_authority },
    { icon: MapPinned, text: company.top_rec_badge === 'TOPREC-registered consultancy' ? 'TOPREC-registered town planning consultancy' : company.top_rec_badge },
    { icon: BadgeCheck, text: 'Exclusive distributor of TAU Cerámica in Nigeria' },
  ];
  return <div className="about-page" ref={pageRef}>
    <section className="about-band relative isolate overflow-hidden">
      <BrandPattern className="-right-24 w-2/3 opacity-[0.12]" />
      <div className="container-wide relative py-16 pb-24 md:py-20 md:pb-28">
        <p className="eyebrow flex items-center gap-3 text-amber"><span className="h-px w-8 bg-amber" />About us</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.1] md:text-6xl">Peregam Universal<br className="hidden md:block" /> Services Limited</h1>
        <p className="mt-5 text-lg text-on-navy md:text-xl">Exclusive Distributor of TAU Cerámica in Nigeria</p>
        <PartnerLockup className="mt-8 rounded-3xl" />
      </div>
    </section>
    <section aria-label="Company credentials" className="container-wide relative z-10 -mt-10">
      <div className="about-credentials grid grid-cols-2 overflow-hidden rounded-lg border bg-background lg:grid-cols-5">
        {credentials.map((c, i) => <div key={c.text} className={`about-credential flex items-start gap-3 border-border p-4 sm:p-5 ${i === 4 ? 'col-span-2 lg:col-span-1' : ''} ${i > 0 ? 'lg:border-l' : ''}`}><Chip icon={c.icon} tone="gold" /><p className="self-center text-xs font-semibold leading-relaxed text-ink sm:text-sm">{c.text}</p></div>)}
      </div>
    </section>
    <nav className="about-nav mt-6" aria-label="About page sections"><div className="container-wide flex gap-2 overflow-x-auto py-3">{nav.filter(n => n.id !== 'team' || leaders.length > 0).map(n => <Button asChild variant="ghost" key={n.id} className="px-4"><a href={`#${n.id}`} aria-current={active === n.id ? 'location' : undefined}><n.icon aria-hidden="true" />{n.label}</a></Button>)}</div></nav>
    <section id="who-we-are" className="container-wide about-space grid items-center gap-12 lg:grid-cols-2">
      <div className="about-reveal"><Heading icon={Building2} eyebrow="Who we are" title="Bringing global quality to Nigerian spaces." /><div className="mt-7 space-y-5 leading-relaxed text-muted-foreground"><p>Peregam is a Nigerian company with a vision to help global brands develop their market in Nigeria by creating sustainable demand for their products, while ensuring Nigerians have access to quality products at affordable prices.</p><p>As the exclusive distributor of premium Spanish ceramic and porcelain tiles from TAU Cerámica within Nigeria, we connect projects with authentic collections from Spain. Peregam distributes tiles; TAU Cerámica manufactures them.</p></div></div>
      <div className="about-tint about-reveal relative isolate overflow-hidden rounded-lg border p-6 md:p-10"><BrandPattern className="w-full opacity-[0.05]" /><div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3"><div className="flex flex-col items-center text-center"><BrandLogo /><Chip icon={Truck} /><p className="mt-3 font-semibold">Distributes</p></div><ArrowRight size={32} className="text-gold-text" aria-hidden="true" /><div className="flex flex-col items-center text-center"><img src={tau.url} alt="TAU Cerámica" width={600} height={602} loading="lazy" className="mb-4 h-16 w-24 object-contain" /><Chip icon={Factory} tone="ink" /><p className="mt-3 font-semibold">Manufactures</p></div></div><p className="relative mt-8 border-t pt-5 text-center text-sm leading-relaxed text-muted-foreground">Peregam distributes tiles; TAU Cerámica manufactures them.</p></div>
    </section>
    <section id="vision-mission" className="bg-ivory"><div className="container-wide about-space"><Heading icon={Target} eyebrow="Our direction" title="Vision and Mission" tone="purple" /><div className="mt-10 grid gap-6 md:grid-cols-2">{[
      { title: 'Vision', icon: Eye, text: "To be the world's leading contractor, delivering exceptional projects and innovative solutions that shape industries and create lasting value across global markets.", purple: false },
      { title: 'Mission', icon: Target, text: 'To deliver world-class projects and innovative solutions safely, effectively and sustainably, creating enduring value for customers, stakeholders, employees and communities worldwide.', purple: true },
    ].map(v => <article key={v.title} className={`about-vision about-reveal ${v.purple ? 'about-purple-band' : 'about-band'}`}><BrandPattern className="-right-12 w-3/4 opacity-[0.1]" /><div className="flex items-center gap-4"><Chip icon={v.icon} tone="gold" /><h3 className="text-2xl font-semibold">{v.title}</h3></div><span aria-hidden="true" className="absolute right-6 top-8 text-8xl font-bold text-amber opacity-20">“</span><p className="mt-8 text-lg leading-relaxed md:text-xl">{v.text}</p></article>)}</div></div></section>
    <section id="values" className="container-wide about-space"><Heading icon={Compass} eyebrow="Our core values" title="The principles behind every partnership." tone="purple" /><div className="mt-10 grid gap-4 md:grid-cols-3 xl:grid-cols-5">{company.core_values.map((v,i) => <article key={v.name} className="about-card about-reveal" data-tone={tones[i % 4]}><span className="about-number" aria-hidden="true">0{i+1}</span><Chip icon={valueIcons[i] ?? Compass} tone={tones[i % 4]} /><h3 className="relative mt-6 text-lg font-semibold">{v.name}</h3><p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">{v.description}</p></article>)}</div></section>
    <section id="partnership" className="about-tint"><div className="container-wide about-space"><Heading icon={Handshake} eyebrow="Strategic partnership" title="Premium Spanish tiles. Dedicated Nigerian support." /><p className="mt-7 max-w-4xl leading-relaxed text-muted-foreground">We serve residential, commercial, hospitality, industrial and infrastructure projects, working with architects, developers, contractors, interior designers, government projects and property owners.</p><div className="mt-6 flex flex-wrap gap-2">{[{name:'Residential',icon:House},{name:'Commercial',icon:Building2},{name:'Hospitality',icon:Hotel},{name:'Industrial',icon:Factory},{name:'Infrastructure',icon:RouteIcon}].map(a => <span key={a.name} className="flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-xs font-medium text-ink"><a.icon size={16} strokeWidth={1.6} aria-hidden="true" />{a.name}</span>)}{['Architects','Developers','Contractors','Interior designers','Government projects','Property owners'].map(a => <span key={a} className="rounded-full border bg-background px-3 py-2 text-xs text-muted-foreground">{a}</span>)}</div><div className="mt-10 grid gap-5 md:grid-cols-3">{advantages.map((a,i) => <article className="about-card about-reveal" data-tone={tones[i]} key={a.title}><Chip icon={a.icon} tone={tones[i]} /><h3 className="mt-6 text-xl font-semibold">{a.title}</h3><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{a.text}</p></article>)}</div><div className="about-gold-tint mt-8 flex items-start gap-4 rounded-r-lg border-l-4 border-amber p-6"><Chip icon={Sparkles} tone="gold" /><p className="self-center text-lg leading-relaxed text-ink">Authentic Spanish collections, direct market representation and local project support — one committed distribution partner.</p></div></div></section>
    <section className="border-t border-amber bg-ink text-on-navy"><div className="container-wide about-space grid gap-12 lg:grid-cols-2"><div className="about-reveal"><a href={MANUFACTURER_URL} target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-logo-surface p-5"><img src={tau.url} alt="TAU Cerámica" width={600} height={602} loading="lazy" className="h-24 w-32 object-contain" /></a><div className="mt-8"><Heading icon={Factory} eyebrow="Our principal partner" title="TAU Cerámica" tone="ink" /></div><div className="mt-7 space-y-5 leading-relaxed text-on-navy-muted"><p className="text-on-navy">A globally recognised ceramic industry leader and one of Europe’s foremost manufacturers of premium ceramic and porcelain tiles, TAU Cerámica is known for innovation, quality and design excellence.</p><p>Its collections are engineered for strength, durability, low porosity and wear resistance, with options for high-traffic and moisture-sensitive spaces. Suitability varies by collection and specification.</p><p>From stone-inspired surfaces and natural textures to industrial and minimalist finishes, the range offers a considered palette for contemporary architecture.</p></div><Button asChild variant="ghostLight" size="xl" className="mt-8"><a href={MANUFACTURER_URL} target="_blank" rel="noopener noreferrer">Visit TAU Cerámica <ArrowUpRight /></a></Button></div><div className="about-reveal grid grid-cols-2 content-center gap-4">{[{name:'Innovation',icon:Lightbulb},{name:'Quality',icon:BadgeCheck},{name:'Design excellence',icon:Palette},{name:'Strength and durability',icon:Layers},{name:'Low porosity',icon:Droplets},{name:'Wear resistance',icon:ShieldCheck}].map(f => <div key={f.name} className="rounded-lg border border-on-navy/20 p-5"><Chip icon={f.icon} tone="ink" /><h3 className="mt-5 text-sm font-medium">{f.name}</h3></div>)}</div></div></section>
    {leaders.length > 0 && <section id="team" className="container-wide about-space"><Heading icon={Users} eyebrow="Leadership and team" title="Meet the People Behind Peregam" tone="purple" /><p className="mt-7 max-w-3xl leading-relaxed text-muted-foreground">A team of engineers, planners, sustainability specialists and sales professionals committed to delivering exceptional projects and service across Nigeria.</p>{['Executive Leadership','Senior Management','Administrative and Sales'].map((group,gi) => <div key={group} className="mt-12"><div className="mb-6 flex items-center gap-4"><h3 className="eyebrow">{group === 'Senior Management' ? 'Senior Management Team' : group === 'Administrative and Sales' ? 'Administrative and Sales Team' : group}</h3><span className="h-px flex-1 bg-amber" /></div><div className={'flex flex-wrap justify-center gap-5'}>{leaders.filter(l => (settings.team_groups[l.id] ?? 'Executive Leadership') === group).map(l => <article key={l.id} className={`about-card about-reveal ${gi === 0 ? 'w-full md:w-[calc(50%-10px)]' : 'w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]'}`} data-tone={gi === 0 ? 'blue' : gi === 1 ? 'purple' : 'ink'}><div className="about-initials" data-group={group} aria-hidden="true">{teamInitials(l.name)}</div><h3 className="mt-5 text-lg font-semibold">{l.name}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.role}</p>{l.bio && <p className="mt-4 border-t pt-4 text-sm leading-relaxed text-muted-foreground">{l.bio}</p>}</article>)}</div></div>)}<div className="mt-10 border-t pt-6"><Button asChild variant="line" size="xl"><Link to="/contact">Contact our team <ArrowRight /></Link></Button></div></section>}
    <section id="peregam-group" className="relative isolate overflow-hidden bg-ivory"><BrandPattern variant="tiled" className="w-full opacity-[0.04]" /><div className="container-wide about-space relative"><Heading icon={Package} eyebrow="Beyond tiles" title="The wider Peregam group" /><div className="mt-10 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">{company.units.map((u,i) => { const expanded = open.includes(u.id); return <article id={u.id} key={u.id} className="about-card about-reveal" data-tone={tones[i % 4]}><span className="about-number" aria-hidden="true">0{i+1}</span><Chip icon={unitIcons[i] ?? Building2} tone={tones[i % 4]} /><h3 className="relative mt-6 text-xl font-semibold">{u.name}</h3><p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">{u.summary}</p>{(u.id === 'unit-town-planning' || u.id === 'unit-manpower') && <span className="about-gold-tint mt-4 inline-block rounded px-2 py-1 text-xs font-semibold text-gold-text">{u.id === 'unit-manpower' ? '3 levels' : 'TOPREC-registered'}</span>}<div><Button variant="ghost" className="about-details mt-4 h-11 px-0" aria-expanded={expanded} aria-controls={`${u.id}-details`} onClick={() => setOpen(v => expanded ? v.filter(id => id !== u.id) : [...v,u.id])}>Details <ChevronDown className={`transition-transform ${expanded ? 'rotate-180' : ''}`} /></Button></div><div id={`${u.id}-details`} hidden={!expanded} className="mt-3 space-y-4 border-t pt-5 text-sm leading-relaxed text-muted-foreground">{u.id === 'unit-town-planning' && <><span className="inline-block border border-amber px-2 py-1 text-xs text-gold-text">{company.top_rec_badge}</span><p>{company.top_rec_sentence}</p><p>{company.planners_experience}</p></>}{u.paragraphs.map(p => <p key={p}>{p}</p>)}{u.services.length > 0 && <ul className="list-disc space-y-2 pl-4">{u.services.map(s => <li key={s}>{s}</li>)}</ul>}{u.id === 'unit-procurement' && <Button asChild variant="link" className="px-0"><Link to="/contact">Make an enquiry →</Link></Button>}</div>{u.id === 'unit-manpower' && <Button asChild variant="link" className="mt-2 h-auto min-h-11 whitespace-normal px-0 text-left"><Link to="/about" hash="manpower-supply">View the three levels <ArrowRight /></Link></Button>}</article>; })}</div></div></section>
    <section id="manpower-supply" className="about-gold-tint relative isolate overflow-hidden border-t border-amber"><BrandPattern className="w-2/3 opacity-[0.05]" /><div className="container-wide about-space relative"><Heading icon={Users} eyebrow="Beyond tiles" title="Manpower Supply" tone="gold" /><p className="mt-7 max-w-3xl leading-relaxed text-muted-foreground">Beyond premium tiles, Peregam supplies skilled and general manpower to businesses and project teams. We offer three levels of manpower supply.</p><div className="mt-10 grid gap-5 md:grid-cols-3">{company.manpower_levels.map((l,i) => <article key={l.title} className="about-card about-reveal" data-tone={tones[i]}><div className="flex items-center justify-between gap-3"><Chip icon={[Wrench,Briefcase,Ruler][i] ?? Users} tone={tones[i]} /><span className="about-gold-tint rounded-xl px-4 py-3 text-sm font-bold text-gold-text">Level {i+1}</span></div><h3 className="mt-6 text-xl font-semibold">Level {i+1}: {l.title}</h3><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{l.description}</p></article>)}</div><Button asChild size="xl" className="about-primary mt-8 w-full px-4 sm:w-auto"><Link to="/contact">Enquire about manpower supply <ArrowRight /></Link></Button></div></section>
    <section className="about-closing relative isolate overflow-hidden"><BrandPattern className="-right-24 w-2/3 opacity-[0.12]" /><div className="container-wide about-space relative text-center"><h2 className="text-3xl font-semibold leading-tight md:text-5xl">Creating beautiful spaces,<br /><span className="relative inline-block pb-5 text-amber">one tile at a time.<svg aria-hidden="true" viewBox="0 0 500 22" className="absolute bottom-0 left-0 h-5 w-full" fill="none"><path d="M8 15 Q240 -2 492 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span></h2><div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild variant="amber" size="xl"><Link to="/tiles">Explore Our Tiles <ArrowRight /></Link></Button><Button asChild variant="ghostLight" size="xl"><Link to="/projects">Discuss Your Project <ArrowUpRight /></Link></Button></div></div></section>
  </div>;
}
