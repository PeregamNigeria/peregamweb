import { describe, expect, it } from 'vitest';
import { teamInitials } from '@/components/about/initials';
import { normalizeCompany } from '@/lib/company-content';
describe('Approved About rules', () => {
  it('ignores Ph.D and uses the first hyphenated surname part for initials', () => {
    expect(teamInitials('Prosper Opara (Ph.D)')).toBe('PO');
    expect(teamInitials('Norah Ekpemandu-Opara')).toBe('NE');
    expect(teamInitials('Amanda Opara-Onyirioha')).toBe('AO');
    expect(teamInitials('Chukwuebuka Asomugha')).toBe('CA');
    expect(teamInitials('Pius Okere')).toBe('PO');
  });
  it('keeps the three supplied manpower levels and their concrete occupations', () => {
    const levels = normalizeCompany({}).manpower_levels;
    expect(levels).toHaveLength(3);
    expect(levels[0]?.description).toContain('electricians, plumbers, painters, carpenters');
    expect(levels[1]?.description).toBe('Office assistants, receptionists, computer operators and secretaries.');
    expect(levels[2]?.description).toContain('architects, estate surveyors and valuers');
  });
  it('preserves administrator edits to values and manpower instead of replacing them', () => {
    const edited = normalizeCompany({core_values:[{name:'Probity',description:'Approved update'}],manpower_levels:[{title:'Specialists',description:'Approved occupations'}]});
    expect(edited.core_values).toEqual([{name:'Probity',description:'Approved update'}]);
    expect(edited.manpower_levels).toEqual([{title:'Specialists',description:'Approved occupations'}]);
  });
});