import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Globe2,
  HardHat,
  Layers3,
  Leaf,
  Map,
  MapPin,
  Package,
  Paintbrush,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandPattern } from "@/components/site/Brand";
import { QuoteAction } from "@/components/site/ProductCard";
import {
  availableCategories,
  categoriesQuery,
  featuredQuery,
  MANUFACTURER_URL,
  productsQuery,
  type Product,
} from "@/lib/data";
import tau from "@/assets/tau-ceramica-logo.asset.json";
import "./home.css";

const proof = [
  [
    "Exclusive market representation",
    "Exclusive distribution rights within Nigeria and a direct partnership with TAU Cerámica.",
  ],
  [
    "Reliable supply chain",
    "Direct sourcing from Spain and efficient procurement and distribution for projects of all sizes.",
  ],
  [
    "Technical and customer support",
    "Product and specification guidance, technical consultation and after-sales support.",
  ],
];
const services = [
  {
    name: "Procurement and General Merchandise",
    text: "We procure and supply equipment and materials for homes and offices, including tiles, sanitary ware, building materials and finishing.",
    icon: Package,
  },
  {
    name: "Manpower Supply",
    text: "Three levels of manpower, from skilled trades and general support, to office and administrative staff, to engineers, architects, surveyors and other professionals.",
    icon: Users,
    tag: "3 levels",
  },
  {
    name: "Environmental Services",
    text: "Qualified environmental experts delivering impact assessments, environmental monitoring, waste management, and oil spill control, clean-up and remediation.",
    icon: Leaf,
  },
  {
    name: "Town Planning Consultancy",
    text: "Registered town planners offering layout design, building plans, landscape design, site analysis and survey plans, and support with building approvals.",
    icon: Map,
    tag: "TOPREC-registered",
  },
  {
    name: "Estate Management",
    text: "Property valuation, land and building purchases, and the renting of residential houses and office spaces.",
    icon: Building2,
  },
  {
    name: "Civil Engineering",
    text: "Qualified civil engineers and project managers to supervise construction of buildings, estates and roads, with support for utilities such as electricity and boreholes.",
    icon: HardHat,
  },
  {
    name: "Interior Decoration",
    text: "We help you beautify your home or office at completion, working with original manufacturers of home design materials to suit your budget.",
    icon: Paintbrush,
  },
  {
    name: "Occupational Health and Safety Consultancy",
    text: "HSE policy development, in-house training, incident investigation and safety inspections, management system setup, and supply of protective equipment and clothing.",
    icon: ShieldCheck,
  },
];
function FeaturedCard({
  product: p,
  application,
}: {
  product: Product;
  application: string | undefined;
}) {
  return (
    <article
      className="home-featured-card relative isolate flex flex-col overflow-hidden rounded-lg bg-accent"
    >
      <div
        className="relative flex min-h-72 flex-1 items-center justify-center overflow-hidden"
      >
        {p.images[0] ? (
          <img
            src={p.images[0]}
            alt={p.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <>
            <BrandPattern variant="tiled" className="w-full opacity-20" />
            <span
              className="relative mb-28 max-w-full break-words px-5 text-center text-3xl font-semibold text-ink"
            >
              {p.name}
            </span>
          </>
        )}
        <div className="home-bottom-shade absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-on-navy">
          {application && (
            <span className="mb-3 inline-flex border border-amber/60 px-2 py-1 text-xs text-amber">
              {application}
            </span>
          )}
          <h3 className="text-xl font-semibold">
            <Link to="/products/$slug" params={{ slug: p.slug }}>
              {p.name}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-on-navy-muted">
            {[p.material, p.dimensions].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <div className="relative flex min-h-24 flex-wrap items-center justify-between gap-3 bg-background px-5 py-3">
        <QuoteAction p={p} />
        <Link
          to="/products/$slug"
          params={{ slug: p.slug }}
          className="inline-flex items-center gap-1 text-sm text-ink underline decoration-primary underline-offset-4"
        >
          View Details <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
export function HomePage() {
  const { data: featured } = useSuspenseQuery(featuredQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: products } = useSuspenseQuery(productsQuery("tiles"));
  const looks = availableCategories(categories, products).filter((c) => c.kind === "material" && !c.parent_id);
  const featuredRef = useRef<HTMLDivElement>(null);
  const scrollFeatured = (direction: number) => {
    const row = featuredRef.current;
    const card = row?.querySelector<HTMLElement>("article");
    if (row && card) row.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const elements = pageRef.current?.querySelectorAll("[data-reveal]");
    if (!elements) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="home-page" ref={pageRef}>
      <section
        aria-label="Creating beautiful spaces"
        className="home-hero relative isolate overflow-hidden bg-ink"
      >
        <img
          src="/images/hero.jpg"
          alt="Large-format marble-effect porcelain in a spacious living room"
          width={1920}
          height={1088}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="home-hero-shade absolute inset-0 -z-10" />
        <BrandPattern variant="diamond" className="-right-28 w-2/3 opacity-10" />
        <div className="home-hero-content container-wide relative flex flex-col justify-center">
          <p className="home-enter flex items-center gap-3 text-xs font-semibold text-amber">
            <span className="h-px w-8 bg-amber" />
            Peregam Universal Services Limited
          </p>
          <h1 className="home-enter home-motto mt-7 text-on-navy">
            <span className="block">Creating beautiful spaces,</span>{" "}
            <span className="relative mt-1 inline-block pb-7 text-amber">
              one tile at a time.
              <svg
                className="home-underline absolute bottom-0 left-0 h-7 w-full text-amber"
                viewBox="0 0 650 36"
                fill="none"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 28 Q290 -8 646 23"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="home-enter mt-6 max-w-xl text-base leading-relaxed text-on-navy md:text-lg">
            Premium Spanish wall and floor tiles from TAU Cerámica, exclusively distributed in
            Nigeria.
          </p>
          <div className="home-enter mt-8 flex flex-wrap gap-3">
            <Button asChild variant="navy" size="xl">
              <Link to="/tiles">
                Explore Tile Collections <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghostLight" size="xl">
              <Link to="/quote">Request a Quote</Link>
            </Button>
          </div>
        </div>
      </section>
      <section aria-label="Peregam at a glance" className="relative z-10 -mt-10 bg-transparent">
        <div className="container-wide">
          <div className="home-glance grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-background lg:grid-cols-4">
            <div className="col-span-2 flex items-center justify-center gap-3 border-b p-3 sm:gap-4 sm:p-5 sm:col-span-1 sm:border-r lg:border-b-0">
              <ShieldCheck className="h-7 w-7 shrink-0 text-primary" strokeWidth={1.5} />
              <div className="flex items-center gap-3 text-xs text-ink sm:block">
                <p>
                  Exclusive
                  <br className="sm:hidden" /> Distributor of
                </p>
                <a
                  href={MANUFACTURER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="my-1 block"
                  aria-label="TAU Cerámica manufacturer website"
                >
                  <img
                    src={tau.url}
                    alt="TAU Cerámica"
                    width={600}
                    height={602}
                    loading="lazy"
                    className="home-tau-logo h-[50px] w-[120px] bg-logo-surface object-contain"
                  />
                </a>
                <p>in Nigeria</p>
              </div>
            </div>
            <Link
              to="/contact"
              hash="showrooms"
              className="flex items-start gap-3 border-b p-3 sm:p-5 sm:border-b lg:border-b-0 lg:border-r"
            >
              <MapPin className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-semibold text-ink">Showrooms</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Port Harcourt, Lagos and Abuja: coming soon
                </p>
              </div>
            </Link>
            <div className="flex items-start gap-3 border-b p-3 sm:p-5 sm:border-b-0 sm:border-r">
              <Globe2 className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-ink">Direct sourcing from Spain.</p>
            </div>
            <Link
              to="/"
              hash="services"
              className="col-span-2 flex items-start justify-center gap-3 p-3 sm:p-5 sm:col-span-1 sm:justify-start"
            >
              <Layers3 className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-semibold text-ink">8 business units</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Tiles, procurement, engineering and more
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <section aria-labelledby="home-partnership" className="bg-ivory">
        <div className="home-space container-wide grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <div data-reveal className="relative isolate mx-3">
            <div className="absolute -bottom-5 -left-3 -z-10 h-1/2 w-2/3 overflow-hidden rounded-lg bg-accent">
              <BrandPattern variant="tiled" className="w-full opacity-30" />
            </div>
            <img
              src="/images/craft.jpg"
              alt="Large porcelain slabs displayed in a showroom"
              width={1200}
              height={1504}
              loading="lazy"
              className="aspect-[4/5] max-h-[620px] w-full rounded-lg object-cover"
            />
            <span className="absolute -right-3 -top-3 h-16 w-16 border-r-2 border-t-2 border-amber" />
          </div>
          <div data-reveal>
            <p className="eyebrow text-primary">Our partnership</p>
            <h2
              id="home-partnership"
              className="mt-4 text-3xl font-semibold leading-tight text-ink md:text-4xl"
            >
              Spanish craftsmanship.
              <br />
              Delivered in Nigeria.
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              Peregam Universal Services Limited is the exclusive Nigerian distributor of premium
              ceramic and porcelain tiles from TAU Cerámica, one of Europe's foremost tile
              manufacturers. We connect architects, developers, contractors, interior designers and
              homeowners with collections made in Spain.
            </p>
            <div className="mt-7">
              {proof.map(([title, text], i) => (
                <div key={title} className="flex gap-5 border-t py-5">
                  <span className="text-3xl font-light text-primary">0{i + 1}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <Button asChild variant="line">
                <a href={MANUFACTURER_URL} target="_blank" rel="noopener noreferrer">
                  Discover TAU Cerámica <ArrowUpRight />
                </a>
              </Button>
              <Link to="/about" className="inline-flex items-center gap-2 text-sm text-primary">
                About Peregam <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="home-tiles" className="bg-background">
        <div className="home-space container-wide">
          <div data-reveal>
            <h2 id="home-tiles" className="text-3xl font-semibold text-ink md:text-4xl">
              Wall and Floor Tiles
            </h2>
            <p className="mt-4 text-muted-foreground">
              Ceramic and porcelain surfaces from TAU Cerámica for every room and every project.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              {
                type: "Wall",
                image: "/images/space-bathroom.jpg",
                title: "Wall tiles: elegant designs for every room.",
                text: "For kitchens, bathrooms, utility areas and living spaces. Marble, limestone and concrete-inspired looks in glossy and matte finishes, including large formats for a seamless finish.",
                category: "wall",
              },
              {
                type: "Floor",
                image: "/images/space-residential.jpg",
                title: "Floor tiles: practical and stylish surfaces.",
                text: "Durable, easy-to-clean ceramic and porcelain for living areas, hallways and commercial spaces, with selected large formats that reduce grout lines and matching wall tiles for a coordinated scheme.",
                category: "floor",
              },
            ].map((panel) => (
              <Link
                key={panel.type}
                data-reveal
                to="/tiles"
                search={{ category: panel.category }}
                className="home-panel group relative isolate flex min-h-[480px] flex-col justify-end overflow-hidden rounded-lg p-6 md:min-h-[60vh] lg:p-8"
              >
                <img
                  src={panel.image}
                  alt={`${panel.type} tiles in a ${panel.type === "Wall" ? "bathroom" : "living room"}`}
                  width={1200}
                  height={1500}
                  loading="lazy"
                  className="absolute inset-0 -z-20 h-full w-full object-cover"
                />
                <div className="home-bottom-shade absolute inset-0 -z-10" />
                <span className="mb-5 h-px w-12 bg-amber" />
                <h3 className="max-w-sm text-2xl font-semibold leading-tight text-on-navy lg:text-3xl">
                  {panel.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-on-navy">{panel.text}</p>
                <span className="mt-7 flex items-center justify-between gap-4 text-sm font-semibold text-on-navy">
                  Explore {panel.type} Tiles
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-on-navy/60">
                    <ArrowRight className="panel-arrow h-5 w-5" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <div data-reveal className="mt-7 flex flex-wrap items-center gap-3">
            <span className="mr-1 text-sm font-semibold text-ink">Shop by look:</span>
            {looks.map((c) => (
              <Button asChild key={c.id} variant="outline" size="sm">
                <Link to="/tiles" search={{ category: c.slug }}>
                  {c.name}
                </Link>
              </Button>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Ideal for bathrooms, kitchens, living areas, hallways and commercial spaces. Performance
            varies by product, and our team can confirm suitability for your project.
          </p>
        </div>
      </section>
      {featured.length > 0 && (
        <section aria-labelledby="home-featured" className="bg-ivory">
          <div className="home-space container-wide">
            <div data-reveal className="flex items-center justify-between gap-5">
              <h2 id="home-featured" className="text-3xl font-semibold text-ink md:text-4xl">
                Featured Collections
              </h2>
              <Link
                to="/tiles"
                className="inline-flex shrink-0 items-center gap-2 text-sm text-primary"
              >
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div data-reveal ref={featuredRef} className="home-featured-row mt-10" tabIndex={0} aria-label="Featured collections" onKeyDown={e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); scrollFeatured(e.key === "ArrowRight" ? 1 : -1); } }}>
              {featured.slice(0, 12).map((p) => {
                const linked = products.find((item) => item.id === p.id);
                const application = categories.find(
                  (c) =>
                    linked?.category_ids.includes(c.id) &&
                    c.kind === "application" &&
                    (c.slug === "wall" || c.slug === "floor"),
                );
                return (
                  <FeaturedCard
                    key={p.id}
                    product={p}
                    application={application ? `${application.name} tile` : undefined}
                  />
                );
              })}
            </div>
            <div className="mt-4 flex justify-end gap-2 md:hidden">
              <Button variant="outline" size="icon" aria-label="Previous featured collection" onClick={() => scrollFeatured(-1)}><ArrowLeft /></Button>
              <Button variant="outline" size="icon" aria-label="Next featured collection" onClick={() => scrollFeatured(1)}><ArrowRight /></Button>
            </div>
          </div>
        </section>
      )}
      <section
        id="services"
        aria-labelledby="home-services"
        className="relative isolate scroll-mt-24 overflow-hidden bg-ink"
      >
        <BrandPattern variant="tiled" className="w-full opacity-[0.06]" />
        <div className="home-space container-wide relative">
          <div data-reveal>
            <p className="eyebrow text-amber">Peregam Universal Services Limited</p>
            <h2 id="home-services" className="mt-4 text-4xl font-semibold text-on-navy md:text-5xl">
              More Than Tiles.
            </h2>
            <div className="mt-5 h-px w-16 bg-amber" />
            <p className="mt-6 max-w-2xl leading-relaxed text-on-navy-muted">
              Alongside our exclusive tile distribution, Peregam brings together eight business
              units serving homes, developers and organisations in Nigeria.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {services.map(({ name, text, icon: Icon, tag }, i) => (
              <article
                data-reveal
                key={name}
                className={`home-service relative isolate overflow-hidden rounded-lg border border-primary/40 p-6 ${i < 2 ? "sm:col-span-2 lg:col-span-3 lg:p-8" : "lg:col-span-2"}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-0 -z-10 text-8xl font-bold text-on-navy opacity-[0.04]"
                >
                  0{i + 1}
                </span>
                <div className="flex items-center justify-between gap-3">
                  <Icon
                    strokeWidth={1.5}
                    className={`${i < 2 ? "h-10 w-10" : "h-7 w-7"} text-amber`}
                  />
                  {tag && (
                    <span className="border border-amber/40 px-2 py-1 text-xs text-amber">
                      {tag}
                    </span>
                  )}
                </div>
                <h3 className="mt-6 text-xl font-semibold text-on-navy">{name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-on-navy-muted">{text}</p>
                {i === 0 && (
                  <Link
                    to="/contact"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-on-navy"
                  >
                    Make an enquiry <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {i === 1 && (
                  <Link
                    to="/about"
                    hash="manpower-supply"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-on-navy"
                  >
                    View the three levels <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </article>
            ))}
          </div>
          <div data-reveal className="mt-10 text-center">
            <Button asChild variant="ghostLight" size="xl">
              <Link to="/about" hash="peregam-group">
                Learn more about Peregam <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="home-closing"
        className="home-closing relative isolate overflow-hidden"
      >
        <BrandPattern variant="bands" className="-right-32 w-full opacity-10" />
        <div data-reveal className="home-space container-wide relative text-center">
          <h2
            id="home-closing"
            className="text-4xl font-semibold leading-tight text-on-navy md:text-5xl"
          >
            Let's Build Something Beautiful.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-on-navy-muted">
            Whether you are finishing a home, specifying surfaces for a development or looking for a
            dependable project partner, our team is ready to help.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="secondary" size="xl">
              <Link to="/quote">
                Request a Quote <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghostLight" size="xl">
              <Link to="/contact">Speak to Our Team</Link>
            </Button>
          </div>
          <div className="mt-10 border-t border-on-navy/20 pt-7 text-sm leading-relaxed text-on-navy-muted">
            <p>
              Visit our Showrooms at Port Harcourt, Lagos and Abuja (coming soon).
            </p>
            <p className="mt-3">
              Are you a business?{" "}
              <Link to="/become-a-dealer" className="font-semibold text-on-navy">
                Become a Peregam Dealer →
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
