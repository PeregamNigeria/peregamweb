import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home/HomePage";
import { categoriesQuery, featuredQuery, productsQuery } from "@/lib/data";
const title = "Peregam | Exclusive Distributor of TAU Cerámica in Nigeria";
const description =
  "Exclusive Nigerian distributor of TAU Cerámica wall and floor tiles. Also procurement, engineering, planning and more.";
export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/" }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://peregam.lovable.app/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(featuredQuery()),
      context.queryClient.ensureQueryData(categoriesQuery()),
      context.queryClient.ensureQueryData(productsQuery("tiles")),
    ]),
  component: HomePage,
});
