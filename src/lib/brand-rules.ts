export const LEGACY_FURNITURE_REDIRECT = "/tiles" as const;
export const DEALER_TRADE_CREDIT_DAYS = 30;

export function dealerReference(token: string, year: number) {
  const suffix = token.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase();
  return `PG-DLR-${year}-${suffix}`;
}

export function tileBasketItems<T extends { catalog: string }>(items: T[]): T[] {
  return items.filter(item => item.catalog === "tiles");
}