export type BusinessUnit = { id: string; name: string; summary: string; paragraphs: string[]; services: string[] };
export type CoreValue = { name: string; description: string };
export type ManpowerLevel = { title: string; description: string };
export const COMPANY_DEFAULTS = {
  production_url: 'https://peregam.lovable.app', legal_name: 'Peregam Universal Services Limited', alternate_name: 'Peregam',
  description: 'Exclusive Nigerian distributor of premium ceramic and porcelain tiles from TAU Cerámica.', registration_number: '1229237', incorporation_year: '2014', registration_authority: 'Registered with the Corporate Affairs Commission, Nigeria',
  top_rec_badge: 'TOPREC-registered consultancy', top_rec_sentence: 'Peregam is registered by the Town Planners Registration Council of Nigeria (TOPREC) to render services as a consultancy firm.', top_rec_summary: 'Registered with TOPREC as a town planning consultancy.', planners_experience: "Registered town planners with over 35 years’ experience in urban and regional planning.",
  core_values: [
    { name: 'Probity', description: 'The highest standards of ethical behaviour and transparency, delivering on our promises and honouring our commitments.' },
    { name: 'Speed', description: 'Efficient procurement and timely delivery for projects of all sizes.' },
    { name: 'Excellence', description: 'A commitment to professional excellence, so clients receive the highest quality of service.' },
    { name: 'Understanding', description: 'Knowing what clients need so we can offer suggestions, recommendations and solutions.' },
    { name: 'Leadership', description: 'We strive to exceed customer satisfaction, and the spirit of leadership is instilled in every employee.' },
  ] as CoreValue[],
  manpower_levels: [
    { title: 'Skilled trades and general support', description: 'Professional cleaners (janitors), housekeeping services, electricians, plumbers, painters, carpenters, sales representatives and other casual workers.' },
    { title: 'Administrative and office support', description: 'Office assistants, receptionists, computer operators and secretaries.' },
    { title: 'Professional and technical specialists', description: 'Engineers and technicians, urban and regional planning consultants, architects, estate surveyors and valuers, and other skilled and experienced professionals.' },
  ] as ManpowerLevel[],
  units: [
    { id:'unit-procurement', name:'Procurement and General Merchandise', summary:'Tiles, sanitary ware, building materials and finishing.', paragraphs:['We procure and supply equipment and materials for homes and offices, including tiles, sanitary ware, building materials and finishing.'], services:[] },
    { id:'unit-environmental', name:'Environmental Services', summary:'Environmental services for projects and communities.', paragraphs:['Qualified environmental experts delivering:'], services:['Environmental impact assessment','Environmental monitoring (air, noise and effluents)','Waste management','Oil spill control, clean-up and remediation'] },
    { id:'unit-town-planning', name:'Town Planning Consultancy', summary:'Consultancy for town planning requirements.', paragraphs:[], services:['Layout design (commercial, residential, industrial and more)','Building plans and landscape designs','Site analysis reports and plans, including survey plans','Support with land purchase across Nigeria','Support with registering building plans and securing building approvals and C of O','Advocacy planning and preparation of slum improvement programmes','Geographic information systems (GIS)'] },
    { id:'unit-estate', name:'Estate Management', summary:'Estate management services.', paragraphs:[], services:['Property valuation','Land purchases','Purchase of buildings','Renting of residential houses and office spaces'] },
    { id:'unit-civil', name:'Civil Engineering', summary:'Civil engineering services for developments.', paragraphs:['Civil engineers qualified as project managers to supervise the construction of buildings, estates and roads.','Our engineering team can also support utility services such as electricity and boreholes for building projects.'], services:[] },
    { id:'unit-interior', name:'Interior Decoration', summary:'Interior decoration services for beautiful spaces.', paragraphs:['In addition to land purchase support and building plan designs and approvals, we help you beautify your home or office at completion, working with original manufacturers of home design materials to suit your budget.'], services:[] },
    { id:'unit-ohs', name:'Occupational Health and Safety Consultancy', summary:'Consultancy on occupational health and safety.', paragraphs:[], services:['HSE policy development','In-house HSE training and support with external certifications','Incident investigation and safety inspections','HSE management system setup','Supply of personal protective equipment and clothing'] },
    { id:'unit-manpower', name:'Manpower Supply', summary:'Three levels of manpower supply.', paragraphs:[], services:[] },
  ] as BusinessUnit[],
};
export type CompanyContent = typeof COMPANY_DEFAULTS;
export function normalizeCompany(value: unknown): CompanyContent {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const result = { ...COMPANY_DEFAULTS };
  for (const key of Object.keys(COMPANY_DEFAULTS)) {
    if (key === 'units' || key === 'core_values' || key === 'manpower_levels') continue;
    if (typeof source[key] === 'string') Object.assign(result, { [key]: source[key] });
  }
  if (Array.isArray(source['units'])) result.units = source['units'].filter((u): u is BusinessUnit => !!u && typeof u.id === 'string' && typeof u.name === 'string' && typeof u.summary === 'string' && Array.isArray(u.paragraphs) && u.paragraphs.every((p: unknown)=>typeof p === 'string') && Array.isArray(u.services) && u.services.every((p: unknown)=>typeof p === 'string'));
  if (Array.isArray(source['core_values'])) result.core_values = source['core_values'].filter((v): v is CoreValue => !!v && typeof v.name === 'string' && typeof v.description === 'string');
  if (Array.isArray(source['manpower_levels'])) result.manpower_levels = source['manpower_levels'].filter((v): v is ManpowerLevel => !!v && typeof v.title === 'string' && typeof v.description === 'string');
  return result;
}
