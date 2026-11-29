import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about/AboutPage";
import { leadersQuery, settingsQuery } from "@/lib/data";

export const Route = createFileRoute("/about")({
  head: () => ({ links: [{ rel: "canonical", href: "https://peregam.lovable.app/about" }], meta: [
      { property: "og:url", content: "https://peregam.lovable.app/about" },
    { title: "About Peregam | Exclusive Distributor of TAU Cerámica in Nigeria" },
    { name: "description", content: "Peregam Universal Services Limited connects Nigerian projects with premium Spanish tiles through its exclusive TAU Cerámica partnership." },
    { property: "og:title", content: "About Peregam — Our company and strategic partnership" },
    { property: "og:description", content: "Our vision, mission, values and exclusive distribution of TAU Cerámica in Nigeria." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(settingsQuery()), context.queryClient.ensureQueryData(leadersQuery())]); },
  errorComponent: () => <div className="container-wide py-20" role="alert">Unable to load company information. Please try again.</div>,
  notFoundComponent: () => <div className="container-wide py-20">Company information not found.</div>,
  component: AboutPage,
});
