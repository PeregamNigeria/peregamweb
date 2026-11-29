import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/PageHero";
import { Showrooms } from "@/components/site/Showrooms";
import { showroomSchemas } from "@/lib/structured-data";
import { DEFAULT_SETTINGS, settingsQuery, showroomsQuery, whatsappUrl } from "@/lib/data";

export const Route = createFileRoute("/contact")({
  head: ({ loaderData }) => ({
    scripts: (loaderData ? showroomSchemas(loaderData[1], loaderData[0]) : []).map(schema => ({ type: "application/ld+json", children: JSON.stringify(schema) })),
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/contact" }],
    meta: [
      { property: "og:url", content: "https://peregam.lovable.app/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact Peregam — Lagos, Port Harcourt & Abuja Showrooms" },
      { name: "description", content: "Contact Peregam for premium Spanish tiles in Nigeria. Speak to our team by phone, email or WhatsApp. Showrooms in Port Harcourt, Lagos and Abuja coming soon." },
      { property: "og:title", content: "Contact Peregam" },
      { property: "og:description", content: "Speak to the Peregam team. Showrooms in Port Harcourt, Lagos and Abuja coming soon." },
    ],
  }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(showroomsQuery()), context.queryClient.ensureQueryData(settingsQuery())]),
  component: ContactPage,
});

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.47 9.47 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.33 11.33 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2 .52 3.96 1.52 5.69L.55 23.6l6.03-1.58a11.36 11.36 0 0 0 5.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05z" />
    </svg>
  );
}

function ContactPage() {
  const { data: s = DEFAULT_SETTINGS } = useQuery(settingsQuery());
  return (
    <>
      <PageHero eyebrow="Contact" title="Speak to our team." text="Whether you have a question about a collection, pricing, or a project, we're here to help." />
      <div className="container-wide grid gap-16 py-16 lg:grid-cols-[1fr_2fr]">
        <aside className="space-y-10">
          <h2 className="text-xl font-light text-ink">Company contact details</h2>
          <div>
            <p className="eyebrow text-muted-foreground">Phone</p>
            {s.contact.phones.map(phone => <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`} className="mt-3 flex items-center gap-3 text-base text-ink hover:text-primary"><Phone className="h-5 w-5 shrink-0 text-primary" /> {phone}</a>)}
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">Email</p>
            {s.contact.emails.map(email => <a key={email} href={`mailto:${email}`} className="mt-3 flex items-center gap-3 break-all text-sm text-ink hover:text-primary"><Mail className="h-5 w-5 shrink-0 text-primary" /> {email}</a>)}
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">WhatsApp</p>
            <a
              href={whatsappUrl(s.contact.primary_phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-11 items-center gap-2 bg-whatsapp px-5 text-sm font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon className="h-5 w-5" /> Contact Us on WhatsApp
            </a>
          </div>
          <a href="#showrooms" className="inline-block border-b border-primary pb-0.5 text-sm text-primary">See showroom addresses & hours</a>
        </aside>
        <section id="enquiry" className="scroll-mt-28">
          <h2 className="text-2xl font-light text-ink">Send an enquiry</h2>
          <div className="mt-6">
            <EnquiryForm kind="contact" />
          </div>
        </section>
      </div>
      <Showrooms />
    </>
  );
}
