// Endereços partilháveis: /entidade/<NIF>?anos=2026,2025
// O parâmetro `anos` só aparece quando difere do ano corrente sozinho.

export interface EntityRoute {
  nif: string;
  years: number[]; // ordem decrescente, nunca vazio
}

const MIN_YEAR = 2012;

type LocationLike = Pick<Location, 'pathname' | 'search'>;

export function parseEntityRoute(loc: LocationLike, currentYear: number): EntityRoute | null {
  const match = loc.pathname.match(/^\/entidade\/(\d{9})\/?$/);
  if (!match) return null;

  const rawYears = new URLSearchParams(loc.search).get('anos') || '';
  const years = [
    ...new Set(
      rawYears
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((y) => Number.isInteger(y) && y >= MIN_YEAR && y <= currentYear)
    ),
  ].sort((a, b) => b - a);

  return { nif: match[1], years: years.length > 0 ? years : [currentYear] };
}

export function buildEntityPath(nif: string, years: number[], currentYear: number): string {
  const sorted = [...new Set(years)].sort((a, b) => b - a);
  const isDefault = sorted.length === 0 || (sorted.length === 1 && sorted[0] === currentYear);
  return `/entidade/${nif}${isDefault ? '' : `?anos=${sorted.join(',')}`}`;
}

/** Texto de pesquisa em /?q=... (usado pelo SearchAction do JSON-LD). */
export function readSearchQuery(loc: LocationLike): string {
  if (loc.pathname !== '/') return '';
  return (new URLSearchParams(loc.search).get('q') || '').trim().slice(0, 120);
}

export function currentPath(): string {
  return window.location.pathname + window.location.search;
}
