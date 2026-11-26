export const SHL_IMAGES = {
  londonSummit: '/src/assets/images/shl_london_summit_1795688508131.jpg',
  delhiForum: '/src/assets/images/shl_delhi_forum_1795688509398.jpg',
  leadershipWorkshop: '/src/assets/images/shl_leadership_workshop_1795688514084.jpg',
  partnerCampus: '/src/assets/images/shl_partner_campus_1795688507818.jpg',
} as const;

export const SHL_BRAND = {
  name: 'Social House Learning',
  shortName: 'SHL',
  platform: 'NEXUS',
  email: 'info.socialhouselearning@gmail.com',
  phones: '+91 8882783164 · +60 11-5161 2770',
  headquarters: 'Gurugram, Haryana · Global Delegations',
  website: 'https://www.socialhouselearning.com/',
} as const;

export function exportToCsv<T extends Record<string, unknown>>(filename: string, rows: T[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]).filter((k) => k !== 'createdAt' && k !== 'updatedAt');
  const csvHeader = keys.join(',');
  const csvLines = rows.map((row) =>
    keys
      .map((k) => {
        const val = row[k] ?? '';
        const escaped = String(val).replace(/"/g, '""');
        return `"${escaped}"`;
      })
      .join(',')
  );
  const blob = new Blob([[csvHeader, ...csvLines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCsvLeads(csvText: string): Array<{
  name: string;
  email: string;
  phone: string;
  organization: string;
  persona: 'Student' | 'Parent' | 'School / College' | 'Corporate / NGO';
  programInterest: string;
  source: string;
}> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/"/g, ''));
  const validPersonas = new Set(['Student', 'Parent', 'School / College', 'Corporate / NGO']);
  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const getCol = (name: string) => {
      const idx = headers.findIndex((h) => h.includes(name));
      return idx >= 0 ? cols[idx] || '' : '';
    };
    const rawPersona = getCol('persona');
    const persona = (validPersonas.has(rawPersona) ? rawPersona : 'Student') as
      | 'Student'
      | 'Parent'
      | 'School / College'
      | 'Corporate / NGO';
    return {
      name: getCol('name') || 'Imported Lead',
      email: getCol('email') || `lead_${Date.now()}@example.com`,
      phone: getCol('phone') || '',
      organization: getCol('org') || getCol('school') || 'Independent',
      persona,
      programInterest: getCol('program') || 'London Global Youth Summit 2026',
      source: getCol('source') || 'CSV Import',
    };
  });
}
