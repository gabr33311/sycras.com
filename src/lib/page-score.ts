/** What makes a booking page complete; the Negócio list and "A tua página" both use it. */
export function pageScore(p: {
  logo: string | null;
  cover: string | null;
  description: string;
  gallery: number;
  phone: string;
  address: string;
  hasPin: boolean;
  links: number;
}): { percent: number; missing: string[] } {
  const checks: [boolean, string][] = [
    [!!p.logo, "logótipo"],
    [!!p.cover, "capa"],
    [p.description.trim().length >= 20, "descrição"],
    [p.gallery >= 3, "3 fotos"],
    [!!p.phone.trim(), "telemóvel"],
    [!!p.address.trim() || p.hasPin, "morada"],
    [p.links > 0, "uma rede social"],
  ];
  const missing = checks.filter(([ok]) => !ok).map(([, label]) => label);
  return { percent: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}
