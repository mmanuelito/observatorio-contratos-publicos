import fs from 'node:fs';
import path from 'node:path';
import { PT_MUNICIPALITIES } from './ptMunicipalitiesData';

export interface MunicipalityRef {
  name: string;
  district: string;
  slug: string;
  lat: number;
  lng: number;
}

export interface NearbyMunicipality extends MunicipalityRef {
  distanceKm: number;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearbyMunicipalities(
  lat: number,
  lng: number,
  limit = 4
): NearbyMunicipality[] {
  return MUNICIPALITIES.map((m) => ({
    ...m,
    distanceKm: Math.round(haversineKm(lat, lng, m.lat, m.lng) * 10) / 10,
  }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export type EntityCategory =
  | 'Município'
  | 'Saúde'
  | 'Educação'
  | 'Freguesia'
  | 'Empresa Pública'
  | 'Justiça / Estado'
  | 'Social / IPSS'
  | 'Entidade Pública';

export interface CachedEntity {
  nif: string;
  name: string;
  variants: string[];
  category: EntityCategory;
  district?: string;
  hits: number;
  lastSeenAt: string;
}

export interface EntitySearchResult {
  nif: string;
  name: string;
  category: EntityCategory;
  district?: string;
  matchScore: number;
  matchType: 'nif_exact' | 'nif_partial' | 'exact' | 'fuzzy' | 'cache' | 'upstream';
  matchReason: string;
  sampleContracts?: number;
}

// ---------------------------------------------------------------------------
// Load 308 official Portuguese municipalities (statically bundled for serverless)
// ---------------------------------------------------------------------------
const MUNICIPALITIES: readonly MunicipalityRef[] = PT_MUNICIPALITIES;

// ---------------------------------------------------------------------------
// Verified seed entities (only NIFs directly observed from API Aberta responses)
// ---------------------------------------------------------------------------
const SEED_ENTITIES: Array<{ nif: string; name: string; district?: string }> = [
  { nif: '501155996', name: 'Município de Arronches', district: 'Portalegre' },
  { nif: '500051070', name: 'Município de Lisboa', district: 'Lisboa' },
  { nif: '504828576', name: 'Município de Évora', district: 'Évora' },
  { nif: '506901173', name: 'Município de Braga', district: 'Braga' },
  { nif: '506415082', name: 'Município de Coimbra', district: 'Coimbra' },
  { nif: '501143718', name: 'Município de Portalegre', district: 'Portalegre' },
  { nif: '501272968', name: 'Município de Elvas', district: 'Portalegre' },
  { nif: '501175229', name: 'Município de Campo Maior', district: 'Portalegre' },
  { nif: '501294104', name: 'Município de Setúbal', district: 'Setúbal' },
  { nif: '505586401', name: 'Município de Porto de Mós', district: 'Leiria' },
  { nif: '501157280', name: 'Município de Santa Maria da Feira', district: 'Aveiro' },
  { nif: '501258027', name: 'Município de Arraiolos', district: 'Évora' },
  { nif: '506809560', name: 'Município de Sousel', district: 'Portalegre' },
  { nif: '508481287', name: 'Unidade Local de Saúde de Santa Maria, EPE', district: 'Lisboa' },
  { nif: '510103448', name: 'Unidade Local de Saúde de Coimbra, EPE', district: 'Coimbra' },
  { nif: '517392259', name: 'Unidade Local de Saúde de Santo António, EPE', district: 'Porto' },
  { nif: '508142156', name: 'Unidade Local de Saúde de Gaia/Espinho, EPE', district: 'Porto' },
  { nif: '501617582', name: 'Universidade de Coimbra', district: 'Coimbra' },
  { nif: '501201920', name: 'Universidade de Évora', district: 'Évora' },
  { nif: '600028348', name: 'Universidade Politécnica de Portalegre', district: 'Portalegre' },
  { nif: '503933813', name: 'Infraestruturas de Portugal, SA' },
  { nif: '508195446', name: 'Instituto da Mobilidade e dos Transportes, IP' },
  { nif: '510857043', name: 'Freguesia de Santa Maria Maior (Lisboa)', district: 'Lisboa' },
  { nif: '510836674', name: 'União das Freguesias de Évora (São Mamede, Sé, São Pedro e Santo Antão)', district: 'Évora' },
  { nif: '518013588', name: 'Associação Évora 2027', district: 'Évora' },
];

// ---------------------------------------------------------------------------
// Text Normalization & Similarity Algorithms
// ---------------------------------------------------------------------------
export function normText(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOPWORDS = new Set([
  'de', 'do', 'da', 'dos', 'das', 'e', 'em', 'no', 'na', 'nos', 'nas',
  'o', 'a', 'os', 'as', 'por', 'para', 'com', 'sa', 'lda', 'epe', 'ip', 'em',
]);

function tokenize(s: string, dropStopwords = true): string[] {
  const parts = normText(s).split(' ').filter(Boolean);
  if (!dropStopwords) return parts;
  const filtered = parts.filter((p) => p.length > 1 && !STOPWORDS.has(p));
  return filtered.length > 0 ? filtered : parts;
}

// Damerau-Levenshtein distance (catches insertions, deletions, substitutions, and adjacent transpositions!)
export function damerauLevenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;

  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[la][lb];
}

export function stringSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  return 1 - damerauLevenshtein(a, b) / maxLen;
}

function bigramDice(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const bg = (s: string) => {
    const map = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const pair = s.slice(i, i + 2);
      map.set(pair, (map.get(pair) || 0) + 1);
    }
    return map;
  };
  const m1 = bg(a);
  const m2 = bg(b);
  let overlap = 0;
  for (const [pair, c1] of m1.entries()) {
    const c2 = m2.get(pair) || 0;
    overlap += Math.min(c1, c2);
  }
  return (2 * overlap) / (a.length - 1 + (b.length - 1));
}

// ---------------------------------------------------------------------------
// Portuguese Public Entity Categorization & Intent Expansion
// ---------------------------------------------------------------------------
export function inferEntityCategory(name: string): EntityCategory {
  const n = normText(name);
  if (/\bmunicipio\b|\bcamara municipal\b/.test(n)) return 'Município';
  if (
    /\bunidade local de saude\b|\bhospital\b|\bcentro hospitalar\b|\bsaude\b|\bspms\b|\binem\b|\bars\b|\bipo\b/.test(n)
  ) {
    return 'Saúde';
  }
  if (
    /\buniversidade\b|\bpolitecnico\b|\bescola\b|\bagrupamento de escolas\b|\bfaculdade\b|\bensino\b|\binstituto superior\b/.test(n)
  ) {
    return 'Educação';
  }
  if (/\bfreguesia\b|\buniao das freguesias\b|\bjunta de freguesia\b/.test(n)) return 'Freguesia';
  if (
    /\bmisericordia\b|\bipss\b|\bfundacao\b|\bassociacao\b|\bcentro social\b|\bparoquial\b|\bappacdm\b|\bcerci\b/.test(n)
  ) {
    return 'Social / IPSS';
  }
  if (
    /\baguas\b|\btransportes\b|\binfraestruturas\b|\bmetro\b|\bcarris\b|\bcomboios\b|\bporto de\b|\bempresa municipal\b|\bdomussocial\b|\bemarsa\b|\bepal\b|\b,?\s*em\b|\b,?\s*eim\b/.test(n)
  ) {
    return 'Empresa Pública';
  }
  if (
    /\btribunal\b|\bministerio\b|\bdirecao geral\b|\bautoridade\b|\binstituto\b|\bguarda nacional\b|\bpolicia\b|\bexercito\b|\bmarinha\b|\bforca aerea\b|\basec\b|\bseguranca social\b|\bat\b|\brepublica\b/.test(n)
  ) {
    return 'Justiça / Estado';
  }
  return 'Entidade Pública';
}

// Common Portuguese accented token map (API Aberta full-text search is accent-sensitive!)
const ACCENT_MAP: Record<string, string> = {
  municipio: 'Município',
  camara: 'Câmara',
  saude: 'Saúde',
  acao: 'Ação',
  accao: 'Ação',
  sao: 'São',
  antonio: 'António',
  joao: 'João',
  jose: 'José',
  sebastiao: 'Sebastião',
  juliao: 'Julião',
  lourenco: 'Lourenço',
  goncalo: 'Gonçalo',
  ines: 'Inês',
  politecnico: 'Politécnico',
  politecnica: 'Politécnica',
  agencia: 'Agência',
  direcao: 'Direção',
  direccao: 'Direção',
  associacao: 'Associação',
  fundacao: 'Fundação',
  federacao: 'Federação',
  misericordia: 'Misericórdia',
  educacao: 'Educação',
  seguranca: 'Segurança',
  comercio: 'Comércio',
  aguas: 'Águas',
  energia: 'Energia',
  residuos: 'Resíduos',
  uniao: 'União',
  regiao: 'Região',
  evora: 'Évora',
  agueda: 'Águeda',
  obidos: 'Óbidos',
  santarem: 'Santarém',
  setubal: 'Setúbal',
  braganca: 'Bragança',
  guimaraes: 'Guimarães',
  famalicao: 'Famalicão',
  portimao: 'Portimão',
  covilha: 'Covilhã',
  loule: 'Loulé',
  nazare: 'Nazaré',
  lousa: 'Lousã',
  regua: 'Régua',
  pacos: 'Paços',
  povoa: 'Póvoa',
  grandola: 'Grândola',
  alcacer: 'Alcácer',
  serpa: 'Serpa',
  belem: 'Belém',
  penafiel: 'Penafiel',
  olhao: 'Olhão',
  fafe: 'Fafe',
  alcobaca: 'Alcobaça',
  maranhao: 'Maranhão',
  figueiro: 'Figueiró',
  gois: 'Góis',
  mertola: 'Mértola',
  moimenta: 'Moimenta',
  montemor: 'Montemor',
  olivença: 'Olivença',
  sabrosa: 'Sabrosa',
  sabugal: 'Sabugal',
  satao: 'Sátão',
  soure: 'Soure',
  tavira: 'Tavira',
  trofa: 'Trofa',
  valpacos: 'Valpaços',
  vindos: 'Vindos',
  vouzela: 'Vouzela',
};

// Restore common Portuguese accents + expand abbreviations for better API Aberta search
export function analyzeUserQuery(rawQuery: string): {
  raw: string;
  normalized: string;
  isExactNif: string | null;
  isPartialNif: string | null;
  intent: EntityCategory | null;
  expandedQuery: string;
  coreTerms: string[];
  matchedMunicipality: MunicipalityRef | null;
  upstreamQueries: string[];
} {
  const raw = rawQuery.trim().replace(/\s+/g, ' ');
  const compactDigits = raw.replace(/^PT/i, '').replace(/[\s.-]/g, '');

  if (/^\d{9}$/.test(compactDigits)) {
    return {
      raw,
      normalized: compactDigits,
      isExactNif: compactDigits,
      isPartialNif: null,
      intent: null,
      expandedQuery: compactDigits,
      coreTerms: [compactDigits],
      matchedMunicipality: null,
      upstreamQueries: [],
    };
  }

  if (/^\d{4,8}$/.test(compactDigits)) {
    return {
      raw,
      normalized: compactDigits,
      isExactNif: null,
      isPartialNif: compactDigits,
      intent: null,
      expandedQuery: compactDigits,
      coreTerms: [compactDigits],
      matchedMunicipality: null,
      upstreamQueries: [],
    };
  }

  const normalized = normText(raw);

  // Detect category intent and expand abbreviations
  let intent: EntityCategory | null = null;
  let working = normalized;

  const replaceWord = (rx: RegExp, target: string, cat?: EntityCategory) => {
    if (rx.test(working)) {
      if (cat && !intent) intent = cat;
      working = working.replace(rx, target);
    }
  };

  replaceWord(/\bcamara\s+municipal\b/g, 'municipio', 'Município');
  replaceWord(/\bcamara\b/g, 'municipio', 'Município');
  replaceWord(/\bcm\b/g, 'municipio', 'Município');
  replaceWord(/\bmunic\w*\b/g, 'municipio', 'Município');
  replaceWord(/\bautarquia\b/g, 'municipio', 'Município');

  replaceWord(/\buls\b/g, 'unidade local de saude', 'Saúde');
  replaceWord(/\bchu\b/g, 'unidade local de saude', 'Saúde');
  replaceWord(/\bcentro\s+hospitalar\b/g, 'unidade local de saude', 'Saúde');
  replaceWord(/\bhosp\w*\b/g, 'hospital', 'Saúde');
  replaceWord(/\bsaude\b/g, 'saude', 'Saúde');

  replaceWord(/\buniv\w*\b/g, 'universidade', 'Educação');
  replaceWord(/\bpolit\w*\b/g, 'politecnico', 'Educação');
  replaceWord(/\ba\.?e\.?\b/g, 'agrupamento de escolas', 'Educação');
  replaceWord(/\bescola\w*\b/g, 'escola', 'Educação');

  replaceWord(/\bjunta\s+de\s+freguesia\b/g, 'freguesia', 'Freguesia');
  replaceWord(/\bjf\b/g, 'freguesia', 'Freguesia');
  replaceWord(/\buf\b/g, 'uniao das freguesias', 'Freguesia');
  replaceWord(/\bfreg\w*\b/g, 'freguesia', 'Freguesia');

  replaceWord(/\bscm\b/g, 'santa casa da misericordia', 'Social / IPSS');
  replaceWord(/\bmisericordia\b/g, 'misericordia', 'Social / IPSS');
  replaceWord(/\bassoc\w*\b/g, 'associacao', 'Social / IPSS');
  replaceWord(/\bfundac\w*\b/g, 'fundacao', 'Social / IPSS');

  replaceWord(/\binfraestruturas\b/g, 'infraestruturas', 'Empresa Pública');
  replaceWord(/\baguas\b/g, 'aguas', 'Empresa Pública');

  working = working.replace(/\s+/g, ' ').trim();

  // Extract core words (removing boilerplate entity-type prefixes so we isolate the place/unique name!)
  // Keep "santa", "santo", "sao", "casa" when part of proper names like "Santa Maria" or "São João"
  const boilerplate = new Set([
    'municipio', 'unidade', 'local', 'saude', 'hospital', 'universidade',
    'politecnico', 'politecnica', 'instituto', 'freguesia', 'uniao', 'freguesias',
    'misericordia', 'agrupamento', 'escolas', 'escola',
    'associacao', 'fundacao', 'centro', 'servico', 'servicos', 'direcao', 'geral',
    'camara', 'municipal', 'portugal', 'epe', 'ip', 'sa', 'lda',
    ...STOPWORDS,
  ]);
  const allWorkingTokens = working.split(' ').filter((t) => t.length > 1);
  const coreTerms = allWorkingTokens.filter((t) => !boilerplate.has(t));
  const coreCandidate = coreTerms.join(' ').trim();

  // Match coreCandidate against all 308 Portuguese municipalities (fuzzy!)
  // Strict enough that "santa maria" does NOT falsely snap to "Maia" or "Santa Maria da Feira"!
  let matchedMunicipality: MunicipalityRef | null = null;
  let bestMunScore = 0;

  const GENERIC_GEO = new Set(['santa', 'santo', 'sao', 'vila', 'nova', 'novo', 'porto', 'campo', 'monte', 'torre', 'castelo', 'ponte', 'rio', 'maior', 'feira', 'maria', 'joao', 'pedro', 'casa', 'alta', 'baixa', 'velha', 'real', 'forte', 'serra', 'vale', 'foz', 'cabo', 'praia', 'lagoa', 'costa', 'lima', 'tejo', 'douro', 'minho']);

  if (coreCandidate.length >= 3 && !GENERIC_GEO.has(coreCandidate)) {
    for (const mun of MUNICIPALITIES) {
      const munNorm = normText(mun.name);
      let s = 0;
      if (munNorm === coreCandidate) {
        s = 1;
      } else if (munNorm.startsWith(coreCandidate) && coreCandidate.length >= 4 && !coreCandidate.includes(' ')) {
        s = 0.86 + (coreCandidate.length / munNorm.length) * 0.1;
      } else {
        const sim = stringSimilarity(coreCandidate, munNorm);
        const dice = bigramDice(coreCandidate, munNorm);
        s = Math.max(sim, sim * 0.72 + dice * 0.28);
        // Allow single-word shorthand like "gaia" -> "Vila Nova de Gaia" ONLY for single-word queries >= 4 chars
        if (!coreCandidate.includes(' ') && coreCandidate.length >= 4 && !GENERIC_GEO.has(coreCandidate)) {
          const munTokens = munNorm.split(' ').filter((t) => t.length >= 4 && !STOPWORDS.has(t));
          if (munTokens.some((mt) => stringSimilarity(coreCandidate, mt) >= 0.86)) {
            s = Math.max(s, 0.82);
          }
        }
      }
      if (s > bestMunScore) {
        bestMunScore = s;
        matchedMunicipality = mun;
      }
    }
    const minMunThreshold = coreCandidate.includes(' ') ? 0.86 : 0.78;
    if (bestMunScore < minMunThreshold) {
      matchedMunicipality = null;
    }
  }

  // Build accent-restored string
  const accentedTokens = raw.split(' ').map((tok) => {
    const k = normText(tok);
    return ACCENT_MAP[k] || tok;
  });
  const accentedRaw = accentedTokens.join(' ');

  // Prioritize MAX 2 upstream query strings to stay super polite with API Aberta's 30 req/min limit!
  const upstreamSet = new Set<string>();

  if (matchedMunicipality) {
    // Official accented municipality name ALWAYS hits accurately on API Aberta!
    upstreamSet.add(matchedMunicipality.name);
  }

  if (coreTerms.length > 0 && !matchedMunicipality) {
    // Prefer core accented multi-token or single strongest core token
    const restoredCore = coreTerms.map((t) => ACCENT_MAP[t] || t).join(' ');
    upstreamSet.add(restoredCore);
    if (coreTerms.length > 1) {
      // Fallback: longest core token (e.g. "coimbra", "lisboa", "alentejo")
      const longest = [...coreTerms].sort((a, b) => b.length - a.length)[0];
      if (longest.length >= 4) {
        upstreamSet.add(ACCENT_MAP[longest] || longest);
      }
    }
  } else if (!matchedMunicipality) {
    upstreamSet.add(accentedRaw);
  }

  // If raw had no intent words and differs from matched municipality, still keep raw as fallback if only 1 query
  if (upstreamSet.size === 0) {
    upstreamSet.add(accentedRaw || raw);
  }

  const upstreamQueries = [...upstreamSet].filter((q) => q.length >= 2).slice(0, 2);

  return {
    raw,
    normalized,
    isExactNif: null,
    isPartialNif: null,
    intent,
    expandedQuery: working,
    coreTerms,
    matchedMunicipality,
    upstreamQueries,
  };
}

// Clean up entity display name (prefer Title Case over ALL CAPS when variants exist)
export function pickBestDisplayName(variants: string[]): string {
  const unique = [...new Set(variants.map((v) => v.trim()).filter(Boolean))];
  if (unique.length === 0) return '';
  if (unique.length === 1) return unique[0];
  // Score: mixed-case (has both upper and lower letters) preferred, accented preferred
  const score = (s: string) => {
    const hasLower = /[a-zà-öø-ÿ]/.test(s);
    const hasUpper = /[A-ZÀ-ÖØ-Þ]/.test(s);
    const hasAccents = /[^\x00-\x7F]/.test(s);
    return (hasLower && hasUpper ? 10 : 0) + (hasAccents ? 3 : 0) + (s.length > 8 ? 1 : 0);
  };
  return unique.sort((a, b) => score(b) - score(a))[0];
}

// Parse "501155996 - Município de Arronches" -> { nif, name }
export function splitEntityString(raw: string): { nif: string; name: string } | null {
  if (!raw) return null;
  const s = String(raw).trim();
  const match = s.match(/^(\d{9})\s*-\s*(.+)$/);
  if (match) {
    return { nif: match[1], name: match[2].trim() };
  }
  const parenMatch = s.match(/^(.+?)\s*\((\d{9})\)$/);
  if (parenMatch) {
    return { nif: parenMatch[2], name: parenMatch[1].trim() };
  }
  return null;
}

// Fuzzy-score a candidate entity name against the analyzed query (0..100)
export function scoreEntityCandidate(
  entity: { nif: string; name: string; category: EntityCategory; hits?: number },
  analysis: ReturnType<typeof analyzeUserQuery>
): { score: number; reason: string } {
  const nameNorm = normText(entity.name);
  const nameTokens = tokenize(entity.name, true);
  const queryNorm = analysis.expandedQuery;
  const queryTokens = tokenize(analysis.expandedQuery, true);

  let score = 0;
  let reason = 'Correspondência por nome';
  let coreMatchRatio = 1;

  // 1. Exact full match
  if (nameNorm === queryNorm || nameNorm === analysis.normalized) {
    return { score: 100, reason: 'Nome exato' };
  }

  // 2. Substring match on full normalized query
  if (queryNorm.length >= 3 && nameNorm.includes(queryNorm)) {
    score = Math.max(score, 84);
    reason = 'Nome contém a pesquisa';
  }

  // 3. Token-by-token best fuzzy match (handles typos like "univesidade" -> "universidade"!)
  if (queryTokens.length > 0 && nameTokens.length > 0) {
    let tokenSum = 0;
    let coreSimSum = 0;
    let coreCount = 0;
    for (const qt of queryTokens) {
      let bestTok = 0;
      for (const nt of nameTokens) {
        let sim = stringSimilarity(qt, nt);
        if (nt.startsWith(qt) && qt.length >= 3) sim = Math.max(sim, 0.92);
        else if (qt.length >= 4 && nt.includes(qt)) sim = Math.max(sim, 0.85);
        if (sim > bestTok) bestTok = sim;
      }
      // If municipality corrected a typo'd token, also credit match against official municipality name
      if (analysis.matchedMunicipality) {
        const munNormTokens = tokenize(analysis.matchedMunicipality.name, true);
        for (const mt of munNormTokens) {
          if (stringSimilarity(qt, mt) >= 0.78) {
            for (const nt of nameTokens) {
              if (stringSimilarity(mt, nt) >= 0.88) {
                bestTok = Math.max(bestTok, 0.96);
              }
            }
          }
        }
      }
      tokenSum += bestTok;
      if (analysis.coreTerms.includes(qt)) {
        coreCount += 1;
        coreSimSum += bestTok;
      }
    }

    coreMatchRatio = coreCount > 0 ? coreSimSum / coreCount : 1;

    const avgTokScore = (tokenSum / queryTokens.length) * 82;
    if (avgTokScore > score) {
      score = avgTokScore;
      reason = avgTokScore >= 72 ? 'Correspondência aproximada' : 'Semelhança parcial';
    }

    // Core-term boost: if the distinguishing place/subject name matches strongly
    if (coreCount > 0 && coreMatchRatio >= 0.72) {
      score += coreMatchRatio * 10;
    } else if (coreCount > 0 && coreMatchRatio < 0.65) {
      // Penalize when the distinguishing word (e.g. "Bragança" vs "Braga" or "Coimbra" vs "Évora") does NOT match!
      score *= coreMatchRatio / 0.65;
    }
  }

  // 4. Bigram Dice similarity over whole phrase (only if core terms reasonably align)
  const dice = bigramDice(queryNorm, nameNorm) * 65;
  if (coreMatchRatio >= 0.65) {
    score = Math.max(score, dice);
  }

  // 5. Category intent alignment boost (only when core terms ALSO match well!)
  const matchesMunicipalityName =
    Boolean(analysis.matchedMunicipality) &&
    nameNorm.includes(normText(analysis.matchedMunicipality!.name));

  if (coreMatchRatio >= 0.72) {
    if (analysis.intent && entity.category === analysis.intent) {
      score += 12;
      reason = matchesMunicipalityName
        ? `${entity.category} de ${analysis.matchedMunicipality!.name}`
        : `Correspondência (${entity.category})`;
    } else if (matchesMunicipalityName && !analysis.intent && entity.category === 'Município') {
      score += 8;
      reason = `Município de ${analysis.matchedMunicipality!.name}`;
    }
  }

  // 6. Contract volume / seen hits small tiebreaker
  if (entity.hits && entity.hits > 1 && score >= 50) {
    score += Math.min(4, Math.log10(entity.hits + 1) * 2.5);
  }

  return { score: Math.min(99, Math.round(score)), reason };
}

// ---------------------------------------------------------------------------
// Persistent Entity Registry (.cache/entities.json locally, /tmp/.cache on serverless)
// ---------------------------------------------------------------------------
const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY
);
const CACHE_DIR = IS_SERVERLESS
  ? path.join('/tmp', 'contratos-cache')
  : path.join(process.cwd(), '.cache');
const ENTITIES_CACHE_FILE = path.join(CACHE_DIR, 'entities.json');

export class EntityRegistry {
  private map = new Map<string, CachedEntity>();
  private saveTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.seedDefaults();
    this.loadFromDisk();
  }

  private seedDefaults() {
    const now = new Date().toISOString();
    for (const e of SEED_ENTITIES) {
      this.map.set(e.nif, {
        nif: e.nif,
        name: e.name,
        variants: [e.name],
        category: inferEntityCategory(e.name),
        district: e.district,
        hits: 10,
        lastSeenAt: now,
      });
    }
  }

  private loadFromDisk() {
    try {
      if (!fs.existsSync(ENTITIES_CACHE_FILE)) return;
      const raw = fs.readFileSync(ENTITIES_CACHE_FILE, 'utf-8');
      const arr: CachedEntity[] = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      for (const e of arr) {
        if (!e?.nif || !/^\d{9}$/.test(e.nif) || !e.name) continue;
        const existing = this.map.get(e.nif);
        if (existing) {
          const mergedVars = [...new Set([...existing.variants, ...(e.variants || [e.name])])];
          existing.variants = mergedVars;
          existing.name = pickBestDisplayName(mergedVars);
          existing.hits = Math.max(existing.hits, e.hits || 1);
          if (!existing.district && e.district) existing.district = e.district;
        } else {
          this.map.set(e.nif, {
            nif: e.nif,
            name: pickBestDisplayName(e.variants || [e.name]),
            variants: e.variants || [e.name],
            category: e.category || inferEntityCategory(e.name),
            district: e.district,
            hits: e.hits || 1,
            lastSeenAt: e.lastSeenAt || new Date().toISOString(),
          });
        }
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  private scheduleSave() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      try {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        const data = [...this.map.values()].slice(0, 3000);
        fs.writeFileSync(ENTITIES_CACHE_FILE, JSON.stringify(data, null, 2), 'utf-8');
      } catch {
        // Non-fatal
      }
    }, 1500);
  }

  record(nif: string, name: string, countDelta = 1, district?: string) {
    if (!/^\d{9}$/.test(nif) || !name?.trim()) return;
    const cleanName = name.trim();
    const now = new Date().toISOString();
    const existing = this.map.get(nif);
    if (existing) {
      if (!existing.variants.includes(cleanName)) {
        existing.variants = [...existing.variants, cleanName].slice(0, 8);
      }
      existing.name = pickBestDisplayName(existing.variants);
      existing.category = inferEntityCategory(existing.name);
      existing.hits += countDelta;
      existing.lastSeenAt = now;
      if (district && !existing.district) existing.district = district;
    } else {
      this.map.set(nif, {
        nif,
        name: cleanName,
        variants: [cleanName],
        category: inferEntityCategory(cleanName),
        district,
        hits: countDelta,
        lastSeenAt: now,
      });
    }
    this.scheduleSave();
  }

  getByNif(nif: string): CachedEntity | undefined {
    return this.map.get(nif);
  }

  getAll(): CachedEntity[] {
    return [...this.map.values()];
  }

  searchLocal(analysis: ReturnType<typeof analyzeUserQuery>, limit = 12): EntitySearchResult[] {
    if (analysis.isExactNif) {
      const hit = this.map.get(analysis.isExactNif);
      if (!hit) return [];
      return [
        {
          nif: hit.nif,
          name: hit.name,
          category: hit.category,
          district: hit.district,
          matchScore: 100,
          matchType: 'nif_exact',
          matchReason: 'NIF exato',
        },
      ];
    }

    if (analysis.isPartialNif) {
      return [...this.map.values()]
        .filter((e) => e.nif.includes(analysis.isPartialNif!))
        .slice(0, limit)
        .map((e) => ({
          nif: e.nif,
          name: e.name,
          category: e.category,
          district: e.district,
          matchScore: e.nif.startsWith(analysis.isPartialNif!) ? 90 : 75,
          matchType: 'nif_partial',
          matchReason: 'NIF parcial',
        }));
    }

    const scored: EntitySearchResult[] = [];
    for (const e of this.map.values()) {
      const { score, reason } = scoreEntityCandidate(e, analysis);
      if (score >= 48) {
        scored.push({
          nif: e.nif,
          name: e.name,
          category: e.category,
          district: e.district,
          matchScore: score,
          matchType: score >= 95 ? 'exact' : 'fuzzy',
          matchReason: reason,
        });
      }
    }
    return scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit);
  }

  getFeatured(): EntitySearchResult[] {
    const featuredNifs = [
      '500051070', // Município de Lisboa
      '506901173', // Município de Braga
      '506415082', // Município de Coimbra
      '504828576', // Município de Évora
      '508481287', // ULS Santa Maria
      '501617582', // Universidade de Coimbra
      '503933813', // Infraestruturas de Portugal
      '501294104', // Município de Setúbal
    ];
    return featuredNifs
      .map((nif) => this.map.get(nif))
      .filter((e): e is CachedEntity => Boolean(e))
      .map((e) => ({
        nif: e.nif,
        name: e.name,
        category: e.category,
        district: e.district,
        matchScore: 100,
        matchType: 'cache',
        matchReason: 'Sugestão popular',
      }));
  }
}
