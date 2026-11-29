import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { PageHero } from "@/components/site/PageHero";
import { categoriesQuery, productsQuery } from "@/lib/data";

export const Route = createFileRoute("/tiles")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/tiles" }],
    meta: [
      { property: "og:url", content: "https://peregam.lovable.app/tiles" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Premium Tiles in Nigeria — Spanish Porcelain | Peregam" },
      { name: "description", content: "Browse luxury Spanish ceramic and porcelain tiles in Lagos and Port Harcourt: marble, stone, wood, cement, clay and metal effects for floors, walls and outdoors." },
      { property: "og:title", content: "Premium Spanish Tiles in Nigeria — Peregam" },
      { property: "og:description", content: "Search and filter TAU Cerámica tile collections by effect, application and size." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(productsQuery("tiles")),
      context.queryClient.ensureQueryData(categoriesQuery("tiles")),
    ]),
  component: TilesPage,
});

function TilesPage() {
  const { category } = Route.useSearch();
  return (
    <>
      <PageHero eyebrow="Tile collections" title="Spanish ceramic surfaces for every space." text="Search by name, collection, effect, SKU or size — and combine filters to find the perfect surface." />
      <Catalog key={category ?? "all"} catalog="tiles" initialCategory={category} />
    </>
  );
}
