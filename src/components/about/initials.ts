export function teamInitials(name: string): string {
  const words = name.replace(/\([^)]*\)/g, '').trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  const last = words.at(-1)?.split('-')[0];
  if (!first) return '';
  return `${first[0] ?? ''}${words.length > 1 ? last?.[0] ?? '' : ''}`.toUpperCase();
}