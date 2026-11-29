import { useId } from "react";
import peregam from "@/assets/peregam-logo.asset.json";
import tau from "@/assets/tau-ceramica-logo.asset.json";
import { MANUFACTURER_URL } from "@/lib/data";
import { cn } from "@/lib/utils";

export function BrandLogo({ light = false, className }: { light?: boolean | undefined; className?: string }) {
  return <span className={cn("inline-flex shrink-0 items-center justify-center bg-logo-surface", light && "p-2", className)}><img src={peregam.url} alt="Peregam" width={977} height={768} className="h-16 w-24 object-contain" /></span>;
}

export function PartnerLockup({ className }: { className?: string }) {
  return <div className={cn("inline-flex max-w-full flex-wrap items-center gap-4 bg-logo-surface p-4 text-ink", className)}>
    <BrandLogo />
    <div className="border-l border-border pl-4">
      <p className="text-[10px] font-semibold text-ink-soft">Exclusive Distributor of</p>
      <a href={MANUFACTURER_URL} target="_blank" rel="noopener noreferrer" aria-label="TAU Cerámica manufacturer website" className="mt-2 block bg-background"><img src={tau.url} alt="TAU Cerámica" width={600} height={602} className="h-16 w-24 object-contain" /></a>
      <p className="mt-1 text-[10px] text-muted-foreground">in Nigeria</p>
    </div>
  </div>;
}

export function BrandPattern({ variant = "diamond", className }: { variant?: "diamond" | "tiled" | "bands"; className?: string }) {
  const id = useId().replace(/:/g, "");
  const motif = <g fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M50 7 Q57 7 63 14 L87 38 Q99 50 87 62 L62 87 Q50 99 38 87 L13 62 Q1 50 13 38 L38 13 Q44 7 50 7Z" />{[30,43,56,69].map((y) => <path key={y} d={`M${y===30?25:y===69?29:13} ${y} Q50 ${y-19} ${y===30?75:y===69?71:87} ${y}`} />)}</g>;
  return <svg aria-hidden="true" className={cn("pointer-events-none absolute right-0 top-0 h-full w-1/2 text-logo-cyan opacity-[0.08]", className)} viewBox={variant === "bands" ? "0 0 500 100" : "0 0 500 500"} preserveAspectRatio="xMidYMid slice">
    {variant === "tiled" ? <><defs><pattern id={id} width="110" height="110" patternUnits="userSpaceOnUse">{motif}</pattern></defs><rect width="500" height="500" fill={`url(#${id})`} /></> : variant === "bands" ? <g fill="none" stroke="currentColor" strokeWidth="2">{[30,45,60,75].map(y=><path key={y} d={`M0 ${y} Q250 ${y-50} 500 ${y}`} />)}</g> : <g transform="translate(60 60) scale(4)">{motif}</g>}
  </svg>;
}