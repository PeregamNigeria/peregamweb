import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, publishedBasket } from "./data";
import { tileBasketItems } from "./brand-rules";

export type QuoteItem = {
  productId: string;
  slug: string;
  name: string;
  catalog: string;
  image?: string | undefined;
  sku?: string | null;
  spec?: string | null;
  quantity: number;
  unit: string;
  units: string[];
};

type Ctx = {
  items: QuoteItem[];
  add: (item: QuoteItem) => void;
  update: (productId: string, patch: Partial<QuoteItem>) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const QuoteContext = createContext<Ctx | null>(null);
const KEY = "tp-quote-basket";

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { data: products } = useQuery(productsQuery("tiles"));
  useEffect(() => { if (loaded && products) setItems(cur => publishedBasket(cur, products.map(p => p.id))); }, [loaded, products]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved)) setItems(tileBasketItems(saved.filter((item): item is QuoteItem => !!item && typeof item === "object" && typeof item.catalog === "string")));
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value: Ctx = {
    items,
    add: (item) =>
      setItems((cur) => {
        if (item.catalog !== "tiles") return cur;
        const ex = cur.find((i) => i.productId === item.productId);
        if (ex) return cur.map((i) => (i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i));
        return [...cur, item];
      }),
    update: (id, patch) => setItems((cur) => cur.map((i) => (i.productId === id ? { ...i, ...patch } : i))),
    remove: (id) => setItems((cur) => cur.filter((i) => i.productId !== id)),
    clear: () => setItems([]),
  };
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const c = useContext(QuoteContext);
  if (!c) throw new Error("useQuote outside provider");
  return c;
}
