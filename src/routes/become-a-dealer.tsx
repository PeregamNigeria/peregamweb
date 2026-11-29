import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, CheckCircle2, DraftingCompass, GraduationCap, Loader2, MapPinned, Warehouse } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { BrandPattern, PartnerLockup } from "@/components/site/Brand";
import { MANUFACTURER_URL } from "@/lib/data";
import { DEALER_TRADE_CREDIT_DAYS } from "@/lib/brand-rules";
import { DEALER_CITIES, dealerSchema, submitDealerApplication } from "@/lib/dealer.functions";

const TITLE = "Become a Peregam Dealer | Trade Partnerships in Nigeria";
const DESC =
  "Apply to become a Peregam dealer. Partner with TAU Cerámica's exclusive Nigerian distributor for premium Spanish ceramic tiles, technical specification support and trade opportunities across Nigeria.";

export const Route = createFileRoute("/become-a-dealer")({
  head: () => ({
    meta: [
      { property: "og:url", content: "https://peregam.lovable.app/become-a-dealer" },
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/become-a-dealer" }],
  }),
  component: DealerPage,
});

const BENEFITS = [
  { icon: MapPinned, t: "Exclusive Territory Rights", d: "Secure exclusive distribution rights in select Nigerian cities, subject to territory availability and agreed partnership terms." },
  { icon: CalendarClock, t: `${DEALER_TRADE_CREDIT_DAYS}-Day Trade Credit`, d: "Flexible payment terms for qualified dealers to help protect working capital and support business growth." },
  { icon: DraftingCompass, t: "Full Specification Support", d: "Access comprehensive technical support, including available CAD drawings, BIM/Revit objects, specification sheets, and product documentation." },
  { icon: BadgeCheck, t: "Certified Global Quality", d: "Bring decades of expertise from TAU Cerámica to your projects, with ISO 9001, EPD and LEED-related credentials, as applicable to specific products." },
];

const STEPS = [
  { t: "Apply", d: "Tell us about your business, location, and partnership interests through the dealer application form." },
  { t: "Review", d: "Our team reviews your submission and evaluates your business and partnership requirements." },
  { t: "Connect", d: "Qualified applicants can discuss territory availability, commercial arrangements, product support, and next steps with the Peregam team." },
];

function DealerPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink">
        <img src="/images/dealer-hero.jpg" alt="Large-format porcelain slabs displayed in an architectural tile showroom" width={1920} height={1088} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-ink/45" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <BrandPattern variant="tiled" />
        <div className="container-wide relative py-28 md:py-40">
          <PartnerLockup className="mb-8" />
          <p className="eyebrow fade-up text-amber">Trade & Partnerships</p>
          <h1 className="display fade-up mt-6 max-w-3xl text-5xl text-on-navy md:text-7xl">Become a Peregam Dealer</h1>
          <p className="fade-up mt-8 max-w-2xl text-lg font-light text-on-navy-muted">
            Join Nigeria's growing premium tile network. We partner with top-tier professionals to bring Spain's finest ceramics to high-value projects across the country.
          </p>
          <div className="fade-up mt-10 flex flex-wrap gap-3">
            <Button asChild variant="navy" size="xl"><a href="#apply">Submit Dealer Application <ArrowRight /></a></Button>
            <Button asChild variant="ghostLight" size="xl"><Link to="/contact">Contact Our Team</Link></Button>
          </div>
          <p className="mt-10 max-w-xl text-xs text-on-navy-muted">
            Powered by the heritage of{" "}
            <a href={MANUFACTURER_URL} target="_blank" rel="noopener noreferrer" className="text-amber underline-offset-4 hover:underline">TAU Cerámica</a>{" "}
            and the Nigerian expertise of Peregam Universal Services Limited.
          </p>
        </div>
      </section>

      {/* Why partner */}
      <section className="container-wide py-24 md:py-32">
        <div className="max-w-2xl">
          <p className="eyebrow text-primary">Benefits</p>
          <h2 className="display mt-4 text-4xl text-ink md:text-5xl">Why Partner With Us?</h2>
          <p className="mt-5 text-muted-foreground">Build your business with access to premium ceramic collections, trade-focused support, and a partner committed to the Nigerian market.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, t, d }) => (
            <article key={t} className="flex flex-col border-t-2 border-primary bg-secondary p-8">
              <Icon className="h-7 w-7 text-primary" strokeWidth={1.4} />
              <h3 className="mt-6 text-lg font-medium text-ink">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Territory rights and trade credit are offered to qualified dealers only, subject to review and agreed terms. Certification coverage varies by product.</p>
      </section>

      {/* Support & training */}
      <section className="bg-ivory">
        <div className="container-wide py-24 md:py-32">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">Dealer support & training</p>
            <h2 className="display mt-4 text-4xl text-ink md:text-5xl">More Than a Supplier. A Partner in Your Growth.</h2>
            <p className="mt-5 text-muted-foreground">We work with our dealer network to provide professional support, product knowledge, and access to premium collections for projects throughout Nigeria.</p>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <article className="group overflow-hidden bg-background">
              <div className="overflow-hidden"><img src="/images/dealer-training.jpg" alt="Professionals reviewing tile samples and architectural drawings" loading="lazy" className="img-zoom aspect-[16/10] w-full object-cover" /></div>
              <div className="p-8 md:p-10">
                <GraduationCap className="h-7 w-7 text-primary" strokeWidth={1.4} />
                <h3 className="mt-5 text-2xl font-light text-ink">CPD Programmes & Technical Training</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Participate in professional development sessions, showroom showcases, and technical installation workshops designed to help industry professionals understand products, materials, and applications.</p>
              </div>
            </article>
            <article className="group overflow-hidden bg-background">
              <div className="overflow-hidden"><img src="/images/space-commercial.jpg" alt="Commercial reception finished in large-format porcelain" loading="lazy" className="img-zoom aspect-[16/10] w-full object-cover" /></div>
              <div className="p-8 md:p-10">
                <Warehouse className="h-7 w-7 text-primary" strokeWidth={1.4} />
                <h3 className="mt-5 text-2xl font-light text-ink">Local Inventory & Fulfillment</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Benefit from local operations supporting customers and projects in Lagos and Port Harcourt.</p>
                <ul className="mt-5 space-y-1 text-sm text-ink"><li>Lagos</li><li>Port Harcourt</li></ul>
                <Link to="/contact" hash="showrooms" className="mt-6 inline-flex items-center gap-2 border-b border-primary pb-0.5 text-sm text-primary">Showroom details <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="container-wide py-24 md:py-32">
        <h2 className="display max-w-2xl text-4xl text-ink md:text-5xl">Start Your Dealer Partnership Journey</h2>
        <ol className="mt-14 grid gap-px bg-border md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="bg-background p-8 md:p-10">
              <span className="text-5xl font-extralight text-gold-text">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-medium text-ink">{s.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-xs text-muted-foreground">Submitting an application does not guarantee dealer approval, an exclusive territory, or trade credit.</p>
        <Button asChild variant="navy" size="xl" className="mt-10"><a href="#apply">Apply to Become a Dealer <ArrowRight /></a></Button>
      </section>

      {/* Form */}
      <section id="apply" className="scroll-mt-24 border-t bg-secondary">
        <div className="container-wide grid gap-12 py-24 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow text-primary">Application</p>
            <h2 className="display mt-4 text-4xl text-ink">Apply to Become a Dealer</h2>
            <p className="mt-5 text-muted-foreground">Tell us a little about your business. Our team will review your application and contact you regarding potential partnership opportunities.</p>
          </div>
          <DealerForm />
        </div>
      </section>

      {/* Closing */}
      <section className="relative isolate overflow-hidden bg-ink">
        <img src="/images/space-hotel.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />
        <BrandPattern variant="diamond" />
        <div className="container-wide relative py-28 text-center md:py-36">
          <h2 className="display mx-auto max-w-3xl text-4xl text-on-navy md:text-6xl">Let's Build Something Exceptional Together.</h2>
          <p className="mx-auto mt-6 max-w-2xl text-on-navy-muted">Partner with Peregam to bring premium Spanish ceramic collections to more customers, developments, and design projects across Nigeria.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild variant="navy" size="xl"><a href="#apply">Submit Dealer Application</a></Button>
            <Button asChild variant="ghostLight" size="xl"><Link to="/contact">Contact Our Team</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}

const field = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-primary";

function DealerForm() {
  const [city, setCity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");
  const [serverError, setServerError] = useState("");
  const token = useMemo(() => crypto.randomUUID(), []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      fullName: String(fd.get("fullName") ?? ""),
      companyName: String(fd.get("companyName") ?? ""),
      businessAddress: String(fd.get("businessAddress") ?? ""),
      city: String(fd.get("city") ?? ""),
      otherCity: String(fd.get("otherCity") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      additionalInfo: String(fd.get("additionalInfo") ?? ""),
      website: String(fd.get("website") ?? ""),
      clientToken: token,
    };
    const errs: Record<string, string> = {};
    const parsed = dealerSchema.safeParse(payload);
    if (!parsed.success) for (const iss of parsed.error.issues) errs[String(iss.path[0])] ??= iss.message;
    if (!fd.get("consent")) errs["consent"] = "Please accept the privacy policy";
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`dealer-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setStatus("sending");
    setServerError("");
    try {
      const res = await submitDealerApplication({ data: payload });
      setRef(res.ref);
      setStatus("done");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done")
    return (
      <div className="border bg-background p-10" role="status">
        <CheckCircle2 className="h-10 w-10 text-leaf" />
        <h3 className="mt-5 text-2xl font-light text-ink">Thank you for your interest in becoming a Peregam dealer.</h3>
        <p className="mt-3 text-sm text-muted-foreground">Your application has been received successfully. Our team will review your information and contact you regarding the next steps.</p>
        <p className="mt-5 text-sm text-ink">Application reference: <strong>{ref}</strong></p>
      </div>
    );

  const Err = ({ n }: { n: string }) => (errors[n] ? <p id={`${n}-err`} className="mt-1 text-xs text-destructive">{errors[n]}</p> : null);
  const a = (n: string) => ({ id: `dealer-${n}`, name: n, "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 bg-background p-6 sm:grid-cols-2 md:p-10">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="text-sm text-ink">Full Name *<input autoComplete="name" className={field} {...a("fullName")} /><Err n="fullName" /></label>
      <label className="text-sm text-ink">Company Name *<input autoComplete="organization" className={field} {...a("companyName")} /><Err n="companyName" /></label>
      <label className="text-sm text-ink sm:col-span-2">Business Address *<textarea rows={2} autoComplete="street-address" className={field} {...a("businessAddress")} /><Err n="businessAddress" /></label>
      <label className="text-sm text-ink">City *
        <select value={city} onChange={(e) => setCity(e.target.value)} className={field} {...a("city")}>
          <option value="" disabled>Select…</option>
          {DEALER_CITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <Err n="city" />
      </label>
      {city === "Other" ? (
        <label className="text-sm text-ink">Specify Your City *<input className={field} {...a("otherCity")} /><Err n="otherCity" /></label>
      ) : <div className="hidden sm:block" />}
      <label className="text-sm text-ink">Email Address *<input type="email" autoComplete="email" className={field} {...a("email")} /><Err n="email" /></label>
      <label className="text-sm text-ink">Phone Number *<input type="tel" autoComplete="tel" placeholder="+234 803 000 0000" className={field} {...a("phone")} /><Err n="phone" /></label>
      <label className="text-sm text-ink sm:col-span-2">Tell Us About Your Business <span className="text-muted-foreground">(optional)</span>
        <textarea rows={5} placeholder="Tell us about your business, current product offering, customer base, project experience, or the type of dealership you are interested in." className={field} {...a("additionalInfo")} />
      </label>
      <label className="flex items-start gap-3 text-sm text-muted-foreground sm:col-span-2">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-primary" {...a("consent")} />
        <span>I agree that Peregam may use these details to review my application, as described in the <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.<Err n="consent" /></span>
      </label>
      {serverError && <p className="text-sm text-destructive sm:col-span-2" role="alert">{serverError}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" variant="navy" size="xl" disabled={status === "sending"}>
          {status === "sending" && <Loader2 className="animate-spin" />} Submit Application
        </Button>
      </div>
    </form>
  );
}
