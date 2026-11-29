import logo from '@/assets/peregam-logo.asset.json';
import { normalizeSettings, type Settings, type Showroom } from './data';
export function organizationSchema(input: Settings) {
  const settings = normalizeSettings(input); const c = settings.company;
  const url = c.production_url.replace(/\/$/, '');
  return { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${url}/#organization`, name: c.legal_name, alternateName: c.alternate_name, url, logo: logo.url.startsWith('https://') ? logo.url : new URL(logo.url, url).href,
    email: settings.contact.email, description: c.description,
    contactPoint: settings.contact.phones.map((telephone, i) => ({ '@type': 'ContactPoint', telephone, contactType: 'customer service', areaServed: 'NG', availableLanguage: 'English', ...(settings.contact.emails[i] ? { email: settings.contact.emails[i] } : {}) })),
  };
}
export function showroomSchemas(input: Settings, rooms: Showroom[]) {
  const settings = normalizeSettings(input); const url = settings.company.production_url.replace(/\/$/, '');
  return rooms.filter(room => room.status === 'open' && !!room.address?.trim()).map(room => ({ '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${url}/contact#showroom-${room.id}`, name: `${settings.company.alternate_name} — ${room.city}${room.area ? ` (${room.area})` : ''}`, url: `${url}/contact`, image: organizationSchema(settings).logo, address: { '@type':'PostalAddress', streetAddress: room.address, addressLocality: room.city, addressCountry: 'NG' }, telephone: room.phone || settings.contact.primary_phone,
    ...(room.hours ? { openingHours: room.hours .replace(/Monday[–-]Friday:\s*9:00 AM[–-]6:00 PM/gi, "Mo-Fr 09:00-18:00").replace(/Saturday:\s*10:00 AM[–-]4:00 PM/gi, "Sa 10:00-16:00").replace(/Mon\s*[–-]\s*Fri\s*9am\s*[–-]\s*6pm/gi, 'Mo-Fr 09:00-18:00').replace(/Sat\s*10am\s*[–-]\s*4pm/gi, 'Sa 10:00-16:00').split(/\n|·/).map(h => h.trim()).filter(Boolean) } : {}),
    parentOrganization: { '@id': `${url}/#organization` },
  }));
}
