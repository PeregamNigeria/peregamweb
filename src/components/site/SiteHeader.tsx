import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useQuote } from "@/lib/quote";
import { BrandLogo } from "./Brand";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" }, { to: "/tiles", label: "Tiles" },
  { to: "/projects", label: "Project Solutions" }, { to: "/become-a-dealer", label: "Become a Dealer" },
  { to: "/about", label: "About" }, { to: "/contact", label: "Contact" },
] as const;

export function Wordmark({ light }: { light?: boolean }) {
  return <BrandLogo light={light} />;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { items } = useQuote();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-background/95 backdrop-blur transition-all",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <div className={cn("container-wide flex items-center justify-between gap-6 transition-all", scrolled ? "h-16" : "h-20")}>
        <Link to="/" aria-label="Peregam home" className="shrink-0">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-6 xl:flex 2xl:gap-8" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="border-b-2 border-transparent py-1 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-primary"
              activeProps={{ className: "!border-primary !text-primary font-semibold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/quote"
            aria-label={`Quote basket, ${items.length} items`}
            className="relative grid h-10 w-10 place-items-center text-ink hover:text-primary"
          >
            <ShoppingBag className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-leaf px-1 text-[10px] font-bold text-leaf-foreground">
                {items.length}
              </span>
            )}
          </Link>
          <Button asChild variant="navy" size="lg" className="hidden sm:inline-flex">
            <Link to="/quote">Request a Quote</Link>
          </Button>
          <Button variant="ghost" size="icon"
            className="text-ink xl:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="border-t bg-background xl:hidden" aria-label="Mobile">
          <div className="container-wide flex flex-col py-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                activeProps={{ className: "text-primary font-semibold" }}
                className="border-b border-border py-3 text-lg font-light text-ink last:border-0"
              >
                {n.label}
              </Link>
            ))}
            <Button asChild variant="navy" size="xl" className="mt-4">
              <Link to="/quote" onClick={() => setOpen(false)}>
                Request a Quote
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
