import { BrandPattern } from "./Brand";

export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image?: string }) {
  if (image)
    return (
      <section className="relative isolate overflow-hidden bg-ink">
        <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="container-wide py-24 md:py-36">
          <p className="eyebrow text-amber">{eyebrow}</p>
          <h1 className="display mt-5 max-w-3xl text-4xl text-on-navy md:text-6xl">{title}</h1>
          {text && <p className="mt-6 max-w-xl text-on-navy-muted">{text}</p>}
        </div>
      </section>
    );
  return (
    <section className="relative isolate overflow-hidden border-b bg-ivory">
      <BrandPattern variant="bands" />
      <div className="container-wide relative py-16 md:py-24">
        <p className="eyebrow text-leaf">{eyebrow}</p>
        <h1 className="display mt-4 max-w-3xl text-4xl text-ink md:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-muted-foreground">{text}</p>}
      </div>
    </section>
  );
}
