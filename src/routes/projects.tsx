import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Building2, Factory, Home, Hotel, Landmark, ArrowDown, ArrowRight } from 'lucide-react';
import { EnquiryForm } from '@/components/site/EnquiryForm';
import { BrandPattern } from '@/components/site/Brand';
import { Button } from '@/components/ui/button';
import { projectsQuery } from '@/lib/data';
export const Route = createFileRoute('/projects')({
  head: () => ({ links: [{ rel: "canonical", href: "https://peregam.lovable.app/projects" }], meta: [
      { property: "og:url", content: "https://peregam.lovable.app/projects" },
    { title: 'Project Solutions | Peregam' }, { name:'description', content:'Support for architects, developers, contractors and interior designers: specification guidance, technical consultation and quotations for tile projects across Nigeria.' },
    { property:'og:title', content:'Project Solutions | Peregam' }, { property:'og:description', content:'Support for architects, developers, contractors and interior designers: specification guidance, technical consultation and quotations for tile projects across Nigeria.' },
    { property:'og:type', content:'website' }, { name:'twitter:card', content:'summary_large_image' },
  ] }), loader: ({context}) => context.queryClient.ensureQueryData(projectsQuery()), component: ProjectsPage,
});
const sectors = [
  { icon:Home, name:'Residential', text:'Homes and residential developments.' }, { icon:Building2, name:'Commercial', text:'Offices, retail and public spaces.' }, { icon:Hotel, name:'Hospitality', text:'Hotels, restaurants and leisure venues.' }, { icon:Factory, name:'Industrial', text:'Factories, warehouses and industrial facilities.' }, { icon:Landmark, name:'Infrastructure', text:'Infrastructure and government projects.' },
];
const support = [
  ['Product and specification guidance.', 'Help choosing coordinated wall and floor tile collections.'], ['Technical consultation.', 'Discuss your project requirements with our team.'], ['Quotations for larger and multi-product requirements.', 'One consolidated quote across the products you need.'], ['After-sales support.', 'Dedicated customer service throughout the project lifecycle.'],
];
function ProjectsPage() {
  const { data: projects } = useSuspenseQuery(projectsQuery());
  return <>
    <section className="relative isolate overflow-hidden border-b bg-ivory">
      <BrandPattern variant="tiled" className="w-full opacity-[0.04]" />
      <div className="container-wide relative py-14 md:py-20">
        <p className="eyebrow text-primary">Project Solutions</p>
        <h1 className="display mt-5 max-w-4xl text-4xl text-ink sm:text-5xl lg:text-6xl">Partnering on projects of every scale.</h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">Specification guidance, technical consultation and quotations for architects, developers, contractors, interior designers and property owners across Nigeria.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="navy" size="lg"><a href="#project-enquiry">Start a Project Enquiry <ArrowDown /></a></Button><Button asChild variant="outline" size="lg"><Link to="/contact">Speak to Our Team</Link></Button></div>
      </div>
    </section>
    <section className="container-wide scroll-reveal py-12 md:py-16"><h2 className="text-2xl font-light text-ink">Sectors we serve</h2><div className="mt-4 h-px w-14 bg-amber" /><div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-5">{sectors.map(({icon:Icon,name,text})=><div key={name}><Icon className="h-6 w-6 text-primary" strokeWidth={1.5} /><h3 className="mt-4 text-base font-medium text-ink">{name}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}</div></section>
    <section className="scroll-reveal bg-ivory"><div className="container-wide scroll-reveal py-14 md:py-20"><h2 className="display text-3xl text-ink md:text-4xl">How we support your project</h2><div className="mt-5 h-px w-14 bg-amber" /><div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-4">{support.map(([title,text],i)=><div key={title}><span className="text-2xl font-light text-primary">0{i+1}</span><h3 className="mt-4 text-lg font-medium text-ink">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}</div></div></section>
    <section className="container-wide scroll-reveal py-14 md:py-20"><h2 className="display text-3xl text-ink md:text-4xl">How it works</h2><div className="mt-5 h-px w-14 bg-amber" /><div className="mt-10 grid gap-8 md:grid-cols-3">{[['Share your scope.',"Tell us your project’s location, application and requirements."],['Consult.','Our team reviews your enquiry and discusses the right products.'],['Quotation.','We prepare a quotation for your project.']].map(([title,text],i)=><div key={title} className="border-t pt-5"><span className="text-sm font-semibold text-primary">0{i+1}</span><h3 className="mt-3 text-lg font-medium text-ink">{title}</h3><p className="mt-3 text-sm text-muted-foreground">{text}</p></div>)}</div></section>
    <section className="relative isolate overflow-hidden bg-ink text-on-navy"><BrandPattern variant="bands" className="opacity-[0.05]" /><div className="container-wide relative flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between"><div className="max-w-3xl"><h2 className="eyebrow text-amber">Beyond tiles</h2><p className="mt-3 text-base font-light leading-relaxed">Peregam also offers civil engineering, town planning, interior decoration and procurement for homes, developers and organisations.</p></div><Button asChild variant="ghostLight" className="self-start shrink-0"><Link to="/about" hash="peregam-group">See all Peregam services <ArrowRight /></Link></Button></div></section>
    {projects.length > 0 && <section className="container-wide scroll-reveal py-16"><h2 className="display text-3xl text-ink">Completed projects</h2><div className="mt-5 h-px w-14 bg-amber" /><div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{projects.map(p=><article key={p.id}>{p.image && <img src={p.image} alt={p.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />}<h3 className="mt-4 text-xl text-ink">{p.title}</h3><p className="mt-2 text-sm text-muted-foreground">{[p.location,p.sector].filter(Boolean).join(' · ')}</p>{p.description && <p className="mt-3 text-sm text-muted-foreground">{p.description}</p>}</article>)}</div></section>}
    <section id="project-enquiry" className="scroll-mt-24 bg-ivory"><div className="container-wide grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_2fr]"><div><h2 className="display text-3xl text-ink md:text-4xl">Project enquiry</h2><div className="mt-5 h-px w-14 bg-amber" /><p className="mt-5 text-sm leading-relaxed text-muted-foreground">Share the scope, location and timeline of your project and our team will be in touch.</p></div><div><EnquiryForm kind="project" defaultType="Project / Bulk Order" /><p className="mt-6 text-sm text-muted-foreground">Are you a retailer or distributor? <Link to="/become-a-dealer" className="text-primary underline">Become a Peregam dealer →</Link></p></div></div></section>
  </>;
}
