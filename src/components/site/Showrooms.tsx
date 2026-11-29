import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { showroomsQuery, settingsQuery, DEFAULT_SETTINGS } from "@/lib/data";

export function Showrooms() {
  const { data: rooms = [] } = useQuery(showroomsQuery());
  const { data: settings = DEFAULT_SETTINGS } = useQuery(settingsQuery());
  return (
    <section className="border-t bg-ivory" aria-labelledby="showrooms">
      <div className="container-wide py-20 md:py-24">
        <p className="eyebrow text-primary">Locations</p>
        <h2 id="showrooms" className="display mt-4 text-4xl text-ink md:text-5xl">Visit Our Showrooms</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Experience our collections and connect with the Peregam team at our locations across Nigeria.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {rooms.map((r) => {
            const soon = r.status === "coming_soon";
            return (
              <article key={r.id} className={`flex flex-col border bg-background p-8 ${soon ? "border-dashed" : "border-border"}`}>
                <div className="flex items-start justify-between gap-3">
                  <MapPin className={`h-6 w-6 shrink-0 ${soon ? "text-muted-foreground" : "text-primary"}`} strokeWidth={1.5} />
                  <span className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-widest ${soon ? "bg-amber/30 text-ink" : "bg-leaf/15 text-ink"}`}>
                    {soon ? "Coming Soon" : "Open"}
                  </span>
                </div>
                <h3 className="mt-6 text-2xl font-light text-ink">{r.city}</h3>
                {!soon && <p className="text-sm text-muted-foreground">{r.area}</p>}
                {!soon && <address className="mt-5 text-sm not-italic text-ink">{r.address}</address>}
                {!soon && (
                  <a href={`tel:${(r.phone || settings.contact.primary_phone).replace(/\s/g, "")}`} className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:text-ink">
                    <Phone className="h-4 w-4" /> {r.phone || settings.contact.primary_phone}
                  </a>
                )}
                {!soon && r.hours && (
                  <p className="mt-4 flex gap-2 whitespace-pre-line text-sm text-muted-foreground">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" /> {r.hours}
                  </p>
                )}
                <div className="mt-auto pt-6">
                  {soon ? (
                    <Link to="/contact" hash="enquiry" className="inline-flex items-center gap-2 border-b border-primary pb-0.5 text-sm text-primary">
                      Register Your Interest
                    </Link>
                  ) : (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.address ?? "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border-b border-primary pb-0.5 text-sm text-primary"
                    >
                      <Navigation className="h-4 w-4" /> Get Directions
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
