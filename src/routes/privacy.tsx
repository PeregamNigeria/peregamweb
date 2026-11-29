import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { useQuery } from "@tanstack/react-query";
import { DEFAULT_SETTINGS, settingsQuery } from "@/lib/data";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/privacy" }],
    meta: [
      { property: "og:url", content: "https://peregam.lovable.app/privacy" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Privacy Policy — Peregam" },
      { name: "description", content: "How Peregam and Peregam Universal Services Limited collect and use the personal information you share with us." },
      { property: "og:title", content: "Privacy Policy — Peregam" },
      { property: "og:description", content: "How we handle the information you submit through our website." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { data: settings = DEFAULT_SETTINGS } = useQuery(settingsQuery());
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" />
      <article className="container-wide max-w-3xl space-y-6 py-16 leading-relaxed text-muted-foreground [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-ink">
        <p>This website is operated by Peregam Universal Services Limited ("Peregam", "we", "us"). This policy explains how we handle information you provide through this website.</p>
        <h2>Information we collect</h2>
        <p>When you submit a contact or quote form we collect your name, email address, phone number, company (if supplied), enquiry details, and any products and quantities you select.</p>
        <h2>How we use it</h2>
        <p>We use this information only to respond to your enquiry, prepare quotations, and follow up on your request. We do not sell your personal information.</p>
        <h2>Storage and security</h2>
        <p>Submissions are stored securely and are accessible only to authorised Peregam staff.</p>
        <h2>Your rights</h2>
        <p>You may ask us to access, correct, or delete your personal information by contacting <a href={`mailto:${settings.contact.email}`} className="text-primary underline">{settings.contact.email}</a>.</p>
        <p className="text-xs">This policy should be reviewed by the business before launch to ensure it reflects actual practices and applicable Nigerian data-protection requirements.</p>
      </article>
    </>
  );
}
