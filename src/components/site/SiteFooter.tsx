import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { DEFAULT_SETTINGS, MANUFACTURER_URL, settingsQuery, showroomsQuery } from "@/lib/data";
import { Wordmark } from "./SiteHeader";
import { BrandPattern, PartnerLockup } from "./Brand";


export function SiteFooter() {
  const { data: s = DEFAULT_SETTINGS } = useQuery(settingsQuery());
  const { data: rooms = [] } = useQuery(showroomsQuery());
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-on-navy">
      <BrandPattern variant="tiled" />
      <div className="container-wide relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-3">
          <Wordmark light />
          <p className="mt-5 text-sm text-on-navy">Creating beautiful spaces, one tile at a time.</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-on-navy-muted">
            Peregam brings the design excellence of TAU Cerámica to Nigeria, exclusively distributed by Peregam
            Universal Services Limited.
          </p>
          <a
            href={MANUFACTURER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 border-b border-amber pb-1 text-sm text-amber"
          >
            Manufacturing partner: TAU Cerámica · Spain <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-on-navy-muted">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            {([
              ["/tiles", "Tiles"],
              ["/about", "About Us"],
              ["/projects", "Project Solutions"],
              ["/contact", "Contact"],
            ] as const).map(([to, l]) => (
              <li key={to}>
                <Link to={to} className="hover:text-amber">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-on-navy-muted">Trade & Partnerships</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/become-a-dealer" className="hover:text-amber">Become a Dealer</Link></li>
            <li><Link to="/quote" className="hover:text-amber">Request a Quote</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-on-navy-muted">Showrooms</p>
          <ul className="mt-5 space-y-3 text-sm">
            {rooms.map((r) => (
              <li key={r.id}>
                {r.city} — {r.area}
                {r.status === "coming_soon" && <span className="ml-2 text-xs text-amber">Coming soon</span>}
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow text-on-navy-muted">Company contact details</p>
          <ul className="mt-5 space-y-3 text-sm">
            {s.contact.phones.map(phone => <li key={phone}><a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-amber">{phone}</a></li>)}
            {s.contact.emails.map(email => <li key={email}><a href={`mailto:${email}`} className="break-all hover:text-amber">{email}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="container-wide relative pb-10"><PartnerLockup /></div>
      <div className="border-t border-on-navy/10">
        <div className="container-wide flex flex-col gap-3 py-6 text-xs text-on-navy-muted sm:flex-row sm:justify-between">
          <div><p>{s.company.legal_name} · RC {s.company.registration_number} · Incorporated {s.company.incorporation_year}</p><p className="mt-2">© {new Date().getFullYear()} Peregam Universal Services Limited. All rights reserved.</p></div>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-amber">
              Privacy Policy
            </Link>
            <Link to="/admin" className="hover:text-amber">
              Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
