import express from "express";
import {
  EntityRegistry,
  EntitySearchResult,
  analyzeUserQuery,
  findNearbyMunicipalities,
  inferEntityCategory,
  pickBestDisplayName,
  scoreEntityCandidate,
  splitEntityString,
  normText,
} from "./entitySearch";

// ---------------------------------------------------------------------------
// API Aberta (dados sincronizados diariamente do Portal BASE.gov.pt)
// ---------------------------------------------------------------------------
const API_ABERTA_ROOT = "https://api.apiaberta.pt/v1";
const API_ABERTA_BASE = `${API_ABERTA_ROOT}/base`;
const PAGE_LIMIT = 100;
const DEFAULT_MAX_PAGES = 5; // Até 500 contratos por bloco
const ABSOLUTE_MAX_PAGES = 8; // Até 800 contratos por bloco quando pedido explicitamente
const MAX_START_PAGE = 1000; // Limite defensivo para o parâmetro `page`
// CDN da Vercel: 30 min frescos, depois serve a cópia antiga enquanto revalida (dados mudam 1x/dia)
const LIST_CDN_CACHE_CONTROL = "public, max-age=0, s-maxage=1800, stale-while-revalidate=21600";
const LIST_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos
const SEARCH_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos
const DETAIL_CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutos
const NIF_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

interface ContractListChunk {
  contracts: any[];
  totalRemote: number;
  totalPages: number;
  nextPage: number | null;
  entityName: string | null;
}

const listCache = new Map<string, CacheEntry<ContractListChunk>>();
const searchCache = new Map<string, CacheEntry<EntitySearchResult[]>>();
const detailCache = new Map<string, CacheEntry<any>>();
const nifProfileCache = new Map<string, CacheEntry<any>>();
const nearbyCache = new Map<string, CacheEntry<any>>();
const NEARBY_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

export const entityRegistry = new EntityRegistry();

// Opcional: permite usar uma chave gratuita da API Aberta via variável de ambiente
function getUpstreamHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "dashboard-contratos-publicos/2.0",
  };
  if (process.env.API_ABERTA_KEY) {
    headers["X-API-Key"] = process.env.API_ABERTA_KEY;
  }
  return headers;
}

let rateLimitState = { remaining: 30, resetAt: 0 };

async function fetchJson(url: string, timeoutMs = 15000) {
  const res = await fetch(url, {
    headers: getUpstreamHeaders(),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const remHeader = res.headers.get("x-ratelimit-remaining");
  const resetHeader = res.headers.get("x-ratelimit-reset");
  if (remHeader !== null) {
    rateLimitState.remaining = Number(remHeader);
  }
  if (resetHeader !== null) {
    rateLimitState.resetAt = Date.now() + Number(resetHeader) * 1000;
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err: any = new Error(
      res.status === 429
        ? "Limite temporário de pedidos na API Aberta (30 req/min). Aguarde alguns segundos e tente novamente."
        : `API Aberta devolveu HTTP ${res.status}${body ? `: ${body.slice(0, 180)}` : ""}`
    );
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function formatEntity(raw: unknown): string {
  if (!raw) return "";
  const str = String(raw).trim();
  const match = str.match(/^(\d{9})\s*-\s*(.+)$/);
  if (match) {
    return `${match[2].trim()} (${match[1]})`;
  }
  return str;
}

function formatDatePt(raw: unknown): string {
  if (!raw) return "";
  const str = String(raw).trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  return str;
}

function dedupeLines(raw: unknown): string {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((v) => String(v).trim()).filter(Boolean))].join("; ");
  }
  if (!raw) return "";
  return [
    ...new Set(
      String(raw)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    ),
  ].join("; ");
}

function mapSummaryContract(c: any) {
  return {
    id: String(c.id ?? ""),
    objeto: String(c.description ?? "").trim(),
    procedimento: String(c.type ?? "").trim(),
    tipoContrato: "",
    cpv: "",
    cpvDesignacao: "",
    cpvValor: 0,
    adjudicante: formatEntity(c.contractingEntity),
    adjudicataria: formatEntity(c.awarded),
    precoContratual: Number(c.value ?? 0),
    dataPublicacao: "",
    dataCelebracao: formatDatePt(c.date),
    prazoExecucao: "",
    localExecucao: dedupeLines(c.local),
    fundamentacao: "",
    causaExtincao: "",
    dataFecho: "",
    precoEfetivo: 0,
    estado: "Ativo",
    syncedAt: c.synced_at ?? null,
    source: "apiaberta.pt",
  };
}

function mapDetailedContract(c: any) {
  const firstCpv = Array.isArray(c.cpvs) && c.cpvs.length > 0 ? c.cpvs[0] : null;
  const nuts = Array.isArray(c.Nuts)
    ? [...new Set(c.Nuts.map((v: unknown) => String(v).trim()).filter(Boolean))]
    : [];
  const cpvs = Array.isArray(c.cpvs)
    ? c.cpvs.map((cp: any) => ({
        id: String(cp?.id ?? "").trim(),
        description: String(cp?.description ?? "").trim(),
        value: Number(cp?.value ?? 0),
        role: String(cp?.role ?? "").trim(),
      }))
    : [];

  return {
    id: String(c.id ?? ""),
    objeto: String(c.description ?? "").trim(),
    procedimento: String(c.type ?? "").trim(),
    tipoContrato: String(c.contractType ?? "").trim(),
    cpv: String(firstCpv?.id ?? "").trim(),
    cpvDesignacao: String(firstCpv?.description ?? "").trim(),
    cpvValor: Number(firstCpv?.value ?? 0),
    cpvs,
    adjudicante: formatEntity(c.contractingEntity),
    adjudicataria: formatEntity(c.awarded),
    precoContratual: Number(c.value ?? 0),
    precoBase: c.basePrice != null ? Number(c.basePrice) : null,
    dataPublicacao: formatDatePt(c.publicationDate),
    dataAdjudicacao: formatDatePt(c.awardDate),
    dataCelebracao: formatDatePt(c.date),
    prazoExecucao: c.executionDays != null ? `${c.executionDays} dias` : "",
    localExecucao: dedupeLines(c.executionPlace),
    nuts,
    fundamentacao: String(c.legalBasis ?? c.justificationDirect ?? "").trim(),
    regime: String(c.regime ?? "").trim(),
    causaExtincao: String(c.priceChangeCauses ?? c.deadlineChangeCauses ?? "").trim(),
    dataFecho: formatDatePt(c.contractCloseDate),
    precoEfetivo: Number(c.effectivePrice ?? 0),
    estado: c.contractStatus || (c.contractCloseDate ? "Concluído" : "Ativo"),
    competitorsCount: Array.isArray(c.competitors) ? c.competitors.length : 0,
    invitedCount: Array.isArray(c.invitedEntities) ? c.invitedEntities.length : 0,
    lotsCount: Array.isArray(c.lots) ? c.lots.length : 0,
    isCentralized: c.isCentralized === "Sim",
    isEcological: c.isEcological === "Sim",
    isSmeAwarded:
      Array.isArray(c.awardedEntities) && c.awardedEntities.some((e: any) => e?.sme === "Sim"),
    source: c.source ?? "apiaberta.pt",
  };
}

async function fetchNifProfile(nif: string) {
  const cached = nifProfileCache.get(nif);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  try {
    const profile: any = await fetchJson(`${API_ABERTA_ROOT}/nif/${nif}`, 8000);
    const result = {
      nif,
      name: profile?.name ? String(profile.name).trim() : null,
      address: profile?.address?.raw ? String(profile.address.raw).trim() : null,
      locality: profile?.address?.locality ? String(profile.address.locality).trim() : null,
      postalCode: profile?.address?.postal_code ? String(profile.address.postal_code).trim() : null,
      vatActive: Boolean(profile?.vat_active),
    };
    nifProfileCache.set(nif, { expiresAt: Date.now() + NIF_CACHE_TTL_MS, data: result });
    return result;
  } catch {
    return null;
  }
}

export function createApiApp() {
  const app = express();

  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range");
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // ── Especificação OpenAPI 3.1 (descoberta por modelos de IA e ferramentas) ──
  app.get("/api/openapi.json", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.json({
      openapi: "3.1.0",
      info: {
        title: "Observatório de Contratos Públicos — API",
        version: "2.0.0",
        description:
          "API pública de leitura para pesquisar entidades públicas portuguesas (por nome aproximado/fuzzy, NIF ou localização) e consultar contratos públicos do Portal BASE (base.gov.pt) via API Aberta.",
        license: { name: "MIT", url: "https://opensource.org/licenses/MIT" },
      },
      servers: [
        { url: "https://observatorio-contratos-publicos.vercel.app", description: "Produção (Vercel)" },
      ],
      paths: {
        "/api/health": {
          get: {
            summary: "Estado operacional e metadados da API Aberta",
            responses: { "200": { description: "OK" } },
          },
        },
        "/api/entities/featured": {
          get: {
            summary: "Lista de entidades públicas de referência em Portugal",
            responses: { "200": { description: "Lista de entidades sugeridas" } },
          },
        },
        "/api/entities/search": {
          get: {
            summary: "Pesquisa inteligente (fuzzy) de entidades por nome ou NIF",
            parameters: [
              { name: "q", in: "query", required: true, schema: { type: "string" }, description: "Nome aproximado, sigla (ex: CM Lisboa, ULS Coimbra) ou NIF (9 dígitos)." },
              { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 20, default: 12 } },
            ],
            responses: { "200": { description: "Lista ordenada de entidades correspondentes" } },
          },
        },
        "/api/entities/nearby": {
          get: {
            summary: "Entidades públicas da região mais próxima das coordenadas fornecidas",
            parameters: [
              { name: "lat", in: "query", required: true, schema: { type: "number" } },
              { name: "lng", in: "query", required: true, schema: { type: "number" } },
            ],
            responses: { "200": { description: "Município/distrito mais próximo e entidades públicas regionais" } },
          },
        },
        "/api/entity/{nif}": {
          get: {
            summary: "Perfil básico de uma entidade pública por NIF",
            parameters: [
              { name: "nif", in: "path", required: true, schema: { type: "string", pattern: "^\\d{9}$" } },
            ],
            responses: { "200": { description: "Perfil da entidade" } },
          },
        },
        "/api/base-gov": {
          get: {
            summary: "Contratos públicos de uma entidade (NIF) num determinado ano",
            parameters: [
              { name: "nif", in: "query", required: true, schema: { type: "string", pattern: "^\\d{9}$" } },
              { name: "year", in: "query", required: false, schema: { type: "string", example: "2026" } },
              { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 }, description: "Página inicial do bloco (100 contratos por página). Use o valor de nextPage da resposta anterior para continuar." },
              { name: "maxPages", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 8, default: 5 }, description: "Número de páginas devolvidas por bloco." },
            ],
            responses: { "200": { description: "Bloco de contratos e metadados de paginação (totalRemote, totalPages, nextPage). nextPage é null quando o ano está completo." } },
          },
        },
        "/api/base-gov/contract/{id}": {
          get: {
            summary: "Detalhe oficial completo de um contrato no Portal BASE",
            parameters: [
              { name: "id", in: "path", required: true, schema: { type: "string", pattern: "^\\d+$" } },
            ],
            responses: { "200": { description: "Detalhe do contrato (CPVs, preço base, concorrentes, prazo, fundamentação)" } },
          },
        },
      },
    });
  });

  // Health & upstream API check
  app.get("/api/health", async (_req, res) => {
    try {
      const meta: any = await fetchJson(`${API_ABERTA_BASE}/meta`, 8000);
      res.json({
        status: "ok",
        source: "apiaberta.pt",
        lastSync: meta?.stats?.last_sync ?? null,
        totalContracts: meta?.stats?.contracts ?? null,
        updateFreq: meta?.update_freq ?? null,
        rateLimit: rateLimitState,
        cachedEntities: entityRegistry.getAll().length,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      res.status(502).json({
        status: "error",
        source: "apiaberta.pt",
        error: err.message,
      });
    }
  });

  // ── Sugestões rápidas de entidades verificadas ──
  app.get("/api/entities/featured", (_req, res) => {
    res.json({
      results: entityRegistry.getFeatured(),
      totalCached: entityRegistry.getAll().length,
    });
  });

  // ── Entidades públicas da região do utilizador (via coordenadas GPS/dispositivo) ──
  app.get("/api/entities/nearby", async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({ error: "Coordenadas inválidas." });
      return;
    }

    const nearbyMuns = findNearbyMunicipalities(lat, lng, 4);
    const closest = nearbyMuns[0];

    if (!closest || closest.distanceKm > 150) {
      res.json({
        outsidePortugal: true,
        region: null,
        results: [],
      });
      return;
    }

    const cacheKey = `${closest.slug}`;
    const cached = nearbyCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }

    // Build up to 2 search terms: closest municipality + district capital (if distinct)
    const searchTerms = [closest.name];
    if (
      closest.district &&
      normText(closest.district) !== normText(closest.name) &&
      closest.distanceKm <= 100
    ) {
      searchTerms.push(closest.district);
    }

    const discovered = new Map<
      string,
      { nif: string; variants: string[]; count: number; isClosestMun: boolean }
    >();

    // Also seed from local registry for instant hits matching municipality or district
    const closestNorm = normText(closest.name);
    const districtNorm = normText(closest.district);
    for (const ent of entityRegistry.getAll()) {
      const eNorm = normText(ent.name);
      const dNorm = normText(ent.district || "");
      if (eNorm.includes(closestNorm) || (districtNorm && dNorm === districtNorm)) {
        discovered.set(ent.nif, {
          nif: ent.nif,
          variants: [...ent.variants],
          count: ent.hits,
          isClosestMun: eNorm.includes(closestNorm),
        });
      }
    }

    // Query API Aberta for real active entities in the user's region
    for (const term of searchTerms.slice(0, 2)) {
      if (rateLimitState.remaining <= 3 && Date.now() < rateLimitState.resetAt) break;
      try {
        const url = `${API_ABERTA_BASE}/contracts/search?q=${encodeURIComponent(term)}&limit=100`;
        const payload: any = await fetchJson(url, 10000);
        const items = Array.isArray(payload?.data) ? payload.data : [];

        for (const item of items) {
          const parsed = splitEntityString(item?.contractingEntity);
          if (!parsed) continue;
          const isLocal = normText(parsed.name).includes(closestNorm);
          const isDistrict =
            districtNorm && normText(parsed.name).includes(districtNorm);
          if (!isLocal && !isDistrict) continue;

          const ex = discovered.get(parsed.nif);
          if (ex) {
            if (!ex.variants.includes(parsed.name)) ex.variants.push(parsed.name);
            ex.count += 1;
            if (isLocal) ex.isClosestMun = true;
          } else {
            discovered.set(parsed.nif, {
              nif: parsed.nif,
              variants: [parsed.name],
              count: 1,
              isClosestMun: isLocal,
            });
          }
          entityRegistry.record(parsed.nif, parsed.name, 1, closest.district);
        }
      } catch {
        // Non-fatal: continue with what we already discovered
      }
    }

    const results: EntitySearchResult[] = [...discovered.values()]
      .map((entry) => {
        const displayName = pickBestDisplayName(entry.variants);
        const category = inferEntityCategory(displayName);
        const catBonus =
          category === "Município"
            ? 25
            : category === "Saúde"
            ? 18
            : category === "Educação"
            ? 15
            : category === "Freguesia"
            ? 10
            : 5;
        const score = (entry.isClosestMun ? 40 : 15) + catBonus + Math.min(20, entry.count);
        return {
          nif: entry.nif,
          name: displayName,
          category,
          district: closest.district,
          matchScore: Math.min(99, score),
          matchType: "upstream" as const,
          matchReason: entry.isClosestMun
            ? `Em ${closest.name}`
            : `Região de ${closest.district}`,
          sampleContracts: entry.count,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    const responsePayload = {
      outsidePortugal: false,
      region: {
        municipality: closest.name,
        district: closest.district,
        distanceKm: closest.distanceKm,
        nearbyMunicipalities: nearbyMuns.map((m) => ({
          name: m.name,
          district: m.district,
          distanceKm: m.distanceKm,
        })),
      },
      results,
    };

    if (results.length > 0) {
      nearbyCache.set(cacheKey, {
        expiresAt: Date.now() + NEARBY_CACHE_TTL_MS,
        data: responsePayload,
      });
    }

    res.json(responsePayload);
  });

  // ── Pesquisa inteligente de entidades (por Nome fuzzy ou NIF) ──
  app.get("/api/entities/search", async (req, res) => {
    const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const limitParam = Number(req.query.limit ?? 12);
    const limit = Math.min(Math.max(Number.isFinite(limitParam) ? Math.floor(limitParam) : 12, 1), 20);

    if (rawQuery.length < 2) {
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results: entityRegistry.getFeatured().slice(0, limit),
        source: "featured",
      });
      return;
    }

    const analysis = analyzeUserQuery(rawQuery);
    const cacheKey = `${normText(rawQuery)}|${limit}`;
    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({
        query: rawQuery,
        correctedQuery: analysis.matchedMunicipality ? analysis.matchedMunicipality.name : null,
        intent: analysis.intent,
        results: cached.data,
        source: "cache",
      });
      return;
    }

    // 1. Exact NIF mode
    if (analysis.isExactNif) {
      const nif = analysis.isExactNif;
      const results: EntitySearchResult[] = [];
      let foundName: string | null = null;
      let totalContracts: number | undefined;
      let district: string | undefined;

      const cachedEntity = entityRegistry.getByNif(nif);
      if (cachedEntity) {
        foundName = cachedEntity.name;
        district = cachedEntity.district;
      }

      const [contractsRes, profileRes] = await Promise.allSettled([
        fetchJson(`${API_ABERTA_BASE}/contracts?nif=${nif}&limit=3`, 10000),
        fetchNifProfile(nif),
      ]);

      if (contractsRes.status === "fulfilled") {
        const payload: any = contractsRes.value;
        totalContracts = Number(payload?.total ?? 0);
        const names = (Array.isArray(payload?.data) ? payload.data : [])
          .map((d: any) => splitEntityString(d?.contractingEntity)?.name)
          .filter((n: any): n is string => Boolean(n));
        if (names.length > 0) {
          foundName = pickBestDisplayName(foundName ? [foundName, ...names] : names);
        }
      }

      if (profileRes.status === "fulfilled" && profileRes.value) {
        if (!foundName && profileRes.value.name) {
          foundName = profileRes.value.name;
        }
        if (!district && profileRes.value.locality) {
          district = profileRes.value.locality;
        }
      }

      if (foundName) {
        entityRegistry.record(nif, foundName, 2, district);
        results.push({
          nif,
          name: foundName,
          category: inferEntityCategory(foundName),
          district,
          matchScore: 100,
          matchType: "nif_exact",
          matchReason:
            totalContracts !== undefined
              ? `NIF exato · ${totalContracts.toLocaleString("pt-PT")} contratos no histórico`
              : "NIF exato",
          sampleContracts: totalContracts,
        });
      } else {
        results.push({
          nif,
          name: `Entidade NIF ${nif}`,
          category: "Entidade Pública",
          matchScore: 90,
          matchType: "nif_exact",
          matchReason: "Pesquisar diretamente por NIF no Portal BASE",
          sampleContracts: totalContracts,
        });
      }

      searchCache.set(cacheKey, { expiresAt: Date.now() + SEARCH_CACHE_TTL_MS, data: results });
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results,
        source: "nif",
      });
      return;
    }

    // 2. Partial NIF mode
    if (analysis.isPartialNif) {
      const localMatches = entityRegistry.searchLocal(analysis, limit);
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results: localMatches,
        source: "local_nif",
      });
      return;
    }

    // 3. Fuzzy Name mode
    const candidateMap = new Map<
      string,
      { nif: string; variants: string[]; hits: number; district?: string }
    >();

    const addCandidate = (nif: string, name: string, hits = 1, district?: string) => {
      if (!/^\d{9}$/.test(nif) || !name?.trim()) return;
      const cleanName = name.trim();
      const ex = candidateMap.get(nif);
      if (ex) {
        if (!ex.variants.includes(cleanName)) ex.variants.push(cleanName);
        ex.hits += hits;
        if (!ex.district && district) ex.district = district;
      } else {
        candidateMap.set(nif, { nif, variants: [cleanName], hits, district });
      }
    };

    for (const loc of entityRegistry.searchLocal(analysis, 15)) {
      addCandidate(loc.nif, loc.name, 5, loc.district);
    }

    let upstreamError: string | null = null;
    for (let i = 0; i < analysis.upstreamQueries.length; i++) {
      if (i > 0 && candidateMap.size >= 8) break;
      if (rateLimitState.remaining <= 3 && Date.now() < rateLimitState.resetAt) {
        upstreamError = "rate_limit";
        break;
      }

      const term = analysis.upstreamQueries[i];
      try {
        const url = `${API_ABERTA_BASE}/contracts/search?q=${encodeURIComponent(term)}&limit=100`;
        const payload: any = await fetchJson(url, 10000);
        const items = Array.isArray(payload?.data) ? payload.data : [];

        const seenInResp = new Map<string, { variants: string[]; count: number }>();
        for (const item of items) {
          const parsed = splitEntityString(item?.contractingEntity);
          if (!parsed) continue;
          const prev = seenInResp.get(parsed.nif);
          if (prev) {
            if (!prev.variants.includes(parsed.name)) prev.variants.push(parsed.name);
            prev.count += 1;
          } else {
            seenInResp.set(parsed.nif, { variants: [parsed.name], count: 1 });
          }
        }

        for (const [nif, info] of seenInResp.entries()) {
          const best = pickBestDisplayName(info.variants);
          const dist =
            analysis.matchedMunicipality &&
            normText(best).includes(normText(analysis.matchedMunicipality.name))
              ? analysis.matchedMunicipality.district
              : undefined;
          entityRegistry.record(nif, best, info.count, dist);
          addCandidate(nif, best, info.count, dist);
        }
      } catch (err: any) {
        upstreamError = err.message;
        if (err.status === 429) break;
      }
    }

    const ranked: EntitySearchResult[] = [];
    for (const c of candidateMap.values()) {
      const displayName = pickBestDisplayName(c.variants);
      const category = inferEntityCategory(displayName);
      const { score, reason } = scoreEntityCandidate(
        { nif: c.nif, name: displayName, category, hits: c.hits },
        analysis
      );
      if (score >= 42) {
        ranked.push({
          nif: c.nif,
          name: displayName,
          category,
          district: c.district,
          matchScore: score,
          matchType: score >= 95 ? "exact" : score >= 68 ? "fuzzy" : "upstream",
          matchReason: reason,
          sampleContracts: c.hits > 5 ? c.hits : undefined,
        });
      }
    }

    ranked.sort((a, b) => b.matchScore - a.matchScore);
    const finalResults = ranked.slice(0, limit);

    if (finalResults.length > 0) {
      searchCache.set(cacheKey, {
        expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
        data: finalResults,
      });
    }

    const correctedQuery =
      analysis.matchedMunicipality &&
      normText(rawQuery) !== normText(analysis.matchedMunicipality.name)
        ? analysis.matchedMunicipality.name
        : null;

    res.json({
      query: rawQuery,
      correctedQuery,
      intent: analysis.intent,
      results: finalResults,
      source: upstreamError ? "cache_fallback" : "hybrid",
      warning:
        upstreamError === "rate_limit" || (upstreamError && /429|Limite/.test(upstreamError))
          ? "A mostrar resultados em cache local (limite temporário da API atingido)."
          : null,
    });
  });

  // ── Perfil oficial de uma entidade por NIF ──
  app.get("/api/entity/:nif", async (req, res) => {
    const nif = String(req.params.nif ?? "").trim();
    if (!/^\d{9}$/.test(nif)) {
      res.status(400).json({ error: "NIF inválido (deve ter exatamente 9 dígitos)." });
      return;
    }

    const profile = await fetchNifProfile(nif);
    const cached = entityRegistry.getByNif(nif);
    res.json({
      nif,
      name: cached?.name || profile?.name || `Entidade NIF ${nif}`,
      category: cached?.category || inferEntityCategory(profile?.name || ""),
      district: cached?.district || profile?.locality || null,
      address: profile?.address || null,
      postalCode: profile?.postalCode || null,
      vatActive: profile?.vatActive ?? null,
    });
  });

  // ── Endpoint principal: NIF + ano → Contratos (via API Aberta) ──
  // Devolve um bloco de páginas a partir de `page`. Enquanto `nextPage` não for null,
  // o cliente pode pedir o bloco seguinte até ter o ano completo.
  app.get("/api/base-gov", async (req, res) => {
    const nif = typeof req.query.nif === "string" ? req.query.nif.trim() : "";
    const defaultYear = String(new Date().getFullYear());
    const yearRaw = typeof req.query.year === "string" ? req.query.year.trim() : "";
    const yearParam = yearRaw === "all" ? "" : yearRaw || defaultYear;
    const maxPagesParam = Number(req.query.maxPages ?? DEFAULT_MAX_PAGES);
    const maxPages = Math.min(
      Math.max(Number.isFinite(maxPagesParam) ? Math.floor(maxPagesParam) : DEFAULT_MAX_PAGES, 1),
      ABSOLUTE_MAX_PAGES
    );
    const startPageParam = Number(req.query.page ?? 1);
    const startPage = Math.min(
      Math.max(Number.isFinite(startPageParam) ? Math.floor(startPageParam) : 1, 1),
      MAX_START_PAGE
    );

    if (!nif || !/^\d{9}$/.test(nif)) {
      res.status(400).json({ error: "NIF inválido (deve ter exatamente 9 dígitos)." });
      return;
    }

    if (yearParam && !/^\d{4}$/.test(yearParam)) {
      res.status(400).json({ error: "Ano inválido (deve ter 4 dígitos, ex: 2026)." });
      return;
    }

    const sendChunk = (chunk: ContractListChunk, cacheState: "HIT" | "MISS") => {
      const entityMeta = entityRegistry.getByNif(nif);
      // Os dados de origem só mudam uma vez por dia: deixa a CDN servir pedidos repetidos.
      res.setHeader("Cache-Control", LIST_CDN_CACHE_CONTROL);
      res.setHeader("X-Data-Cache", cacheState);
      res.setHeader("X-Data-Source", "apiaberta.pt");
      res.setHeader("X-Total-Count", String(chunk.totalRemote));
      res.setHeader("X-Returned-Count", String(chunk.contracts.length));

      if (req.query.format === "array") {
        res.json(chunk.contracts);
        return;
      }
      res.json({
        entity: {
          nif,
          name: entityMeta?.name || chunk.entityName || `Entidade NIF ${nif}`,
          category: entityMeta?.category || inferEntityCategory(chunk.entityName || ""),
          district: entityMeta?.district || null,
        },
        year: yearParam ? Number(yearParam) : null,
        totalRemote: chunk.totalRemote,
        returnedCount: chunk.contracts.length,
        page: startPage,
        totalPages: chunk.totalPages,
        nextPage: chunk.nextPage,
        isTruncated: chunk.nextPage !== null,
        maxContracts: maxPages * PAGE_LIMIT,
        cached: cacheState === "HIT",
        contracts: chunk.contracts,
      });
    };

    const cacheKey = `${nif}|${yearParam || "all"}|${startPage}|${maxPages}`;
    const cached = listCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      sendChunk(cached.data, "HIT");
      return;
    }

    try {
      const fetchPage = (page: number): Promise<any> => {
        const params = new URLSearchParams({
          nif,
          limit: String(PAGE_LIMIT),
          page: String(page),
        });
        if (yearParam) params.set("year", yearParam);
        return fetchJson(`${API_ABERTA_BASE}/contracts?${params.toString()}`);
      };

      // A primeira página do bloco diz-nos quantas páginas existem; as restantes vão em paralelo.
      const firstPayload: any = await fetchPage(startPage);
      const totalRemote = Number(firstPayload?.total ?? 0);
      const totalPages = Math.max(Number(firstPayload?.pages ?? 1), 1);
      const lastPage = Math.min(startPage + maxPages - 1, totalPages);

      const restPages: number[] = [];
      for (let page = startPage + 1; page <= lastPage; page++) restPages.push(page);
      const restPayloads = await Promise.all(restPages.map((page) => fetchPage(page)));

      const allContracts = new Map<string, any>();
      const entityNameVariants: string[] = [];
      for (const payload of [firstPayload, ...restPayloads]) {
        const items = Array.isArray(payload?.data) ? payload.data : [];
        for (const item of items) {
          const parsedEnt = splitEntityString(item.contractingEntity);
          if (parsedEnt && parsedEnt.nif === nif) {
            entityNameVariants.push(parsedEnt.name);
          }
          const id = String(item.id ?? "");
          if (id && !allContracts.has(id)) {
            allContracts.set(id, mapSummaryContract(item));
          }
        }
      }

      const contracts = Array.from(allContracts.values());
      const entityName =
        entityNameVariants.length > 0 ? pickBestDisplayName(entityNameVariants) : null;
      if (entityName) {
        entityRegistry.record(nif, entityName, contracts.length);
      }

      const chunk: ContractListChunk = {
        contracts,
        totalRemote,
        totalPages,
        nextPage: lastPage < totalPages ? lastPage + 1 : null,
        entityName,
      };

      listCache.set(cacheKey, { expiresAt: Date.now() + LIST_CACHE_TTL_MS, data: chunk });
      sendChunk(chunk, "MISS");
    } catch (error: any) {
      console.error("[apiaberta] Erro na consulta:", error.message);
      res.status(error.status === 429 ? 429 : 502).json({
        error: "Erro ao consultar contratos na API Aberta (base.gov.pt).",
        details: error.message,
      });
    }
  });

  // ── Endpoint de detalhe oficial de um contrato (CPV, preço base, prazo, fundamentação) ──
  app.get("/api/base-gov/contract/:id", async (req, res) => {
    const id = String(req.params.id ?? "").trim();
    if (!/^\d+$/.test(id)) {
      res.status(400).json({ error: "ID de contrato inválido." });
      return;
    }

    const cached = detailCache.get(id);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader("X-Data-Cache", "HIT");
      res.json(cached.data);
      return;
    }

    try {
      const payload: any = await fetchJson(`${API_ABERTA_BASE}/contracts/lookup/${id}`);
      const mapped = mapDetailedContract(payload);
      detailCache.set(id, {
        expiresAt: Date.now() + DETAIL_CACHE_TTL_MS,
        data: mapped,
      });
      res.setHeader("X-Data-Cache", "MISS");
      res.json(mapped);
    } catch (error: any) {
      console.error(`[apiaberta] Erro no detalhe do contrato ${id}:`, error.message);
      res.status(error.status === 429 ? 429 : 502).json({
        error: `Erro ao obter detalhe do contrato ${id}.`,
        details: error.message,
      });
    }
  });

  return app;
}
