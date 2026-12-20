import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  parseContractsCsv,
  calculateDashboardStats,
  adaptBaseApiContractToPublicContract,
  parseDateStr,
  formatEuro,
  formatNumber,
} from './utils/contractClassifier';
import {
  PublicContract,
  DashboardStats,
  ActiveEntity,
  EntitySearchResult,
  NearbyRegionResponse,
  LoadedYearBucket,
  AreaInvestimentoType,
  AREA_ORDER,
  AREA_META,
} from './types';
import { LandingScreen, GeoStatus } from './components/LandingScreen';
import { TermsModal } from './components/TermsModal';
import { EntitySearchBar } from './components/EntitySearchBar';
import { YearLoaderBar } from './components/YearLoaderBar';
import { MetricCard } from './components/MetricCard';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { ExpenseCharts } from './components/ExpenseCharts';
import { InvestmentAreaView } from './components/InvestmentAreaView';
import { Recommendations } from './components/Recommendations';
import { ContractTable } from './components/ContractTable';
import {
  EntityRoute,
  parseEntityRoute,
  buildEntityPath,
  readSearchQuery,
  currentPath,
} from './utils/routing';

import {
  Upload,
  FileSpreadsheet,
  TrendingUp,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Database,
  LayoutDashboard,
  Table2,
  Award,
  X,
  Building2,
  RotateCcw,
  Loader2,
  Calendar,
  MapPin,
  Plus,
  Home,
  Scale,
} from 'lucide-react';

type ActiveTab = 'geral' | 'areas' | 'compliance' | 'tabela';

const RECENT_STORAGE_KEY = 'observatorio_contratos_recent_entities_v1';
const CURRENT_YEAR = new Date().getFullYear();

// Carregamento progressivo: cada pedido traz um bloco de páginas (100 contratos/página)
const PAGES_PER_CHUNK = 5;
// Até 5 000 contratos por ano chegam sozinhos; acima disso o utilizador decide continuar
const MAX_AUTO_PAGES = 50;

async function fetchContractsChunk(nif: string, year: number, page: number) {
  const res = await fetch(
    `/api/base-gov?nif=${encodeURIComponent(nif)}&year=${year}&page=${page}&maxPages=${PAGES_PER_CHUNK}`
  );
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.details || payload?.error || `Erro HTTP ${res.status}`);
  }
  return payload;
}

export default function App() {
  // Active entity (null by default -> shows LandingScreen!)
  const [activeEntity, setActiveEntity] = useState<ActiveEntity | null>(null);
  const [loadedYears, setLoadedYears] = useState<Record<number, LoadedYearBucket>>({});
  const [loadingYears, setLoadingYears] = useState<number[]>([]);
  const [isLoadingEntity, setIsLoadingEntity] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>('Todos');
  const [emptyYearNotice, setEmptyYearNotice] = useState<{ year: number; nif: string } | null>(null);

  // Muda sempre que a entidade ativa muda: cancela carregamentos em segundo plano da anterior
  const sessionRef = useRef(0);
  const removedYearsRef = useRef(new Set<number>());
  // Anos pedidos no endereço (?anos=) que ainda não começaram a carregar
  const [pendingRouteYears, setPendingRouteYears] = useState<number[]>([]);
  const [initialQuery] = useState(() => readSearchQuery(window.location));

  // Featured & Geolocation state
  const [featuredEntities, setFeaturedEntities] = useState<EntitySearchResult[]>([]);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>('idle');
  const [nearbyData, setNearbyData] = useState<NearbyRegionResponse | null>(null);

  // Terms of Use modal
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  // CSV override mode
  const [isCsvMode, setIsCsvMode] = useState(false);
  const [csvContracts, setCsvContracts] = useState<PublicContract[]>([]);
  const [dataSourceLabel, setDataSourceLabel] = useState<string>('API Aberta · Portal BASE');

  // Recent entities (persisted locally on user's device)
  const [recentEntities, setRecentEntities] = useState<EntitySearchResult[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 8);
      }
    } catch {}
    return [];
  });

  // Global segmentation filters
  const [selectedArea, setSelectedArea] = useState<AreaInvestimentoType | 'Todas'>('Todas');
  const [selectedProcedimento, setSelectedProcedimento] = useState<string>('Todos');
  const [selectedTipoContrato, setSelectedTipoContrato] = useState<string>('Todos');
  const [selectedEstado, setSelectedEstado] = useState<string>('Todos');
  const [selectedRegiao, setSelectedRegiao] = useState<string>('Todas');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const [activeTab, setActiveTab] = useState<ActiveTab>('geral');
  const [inspectContract, setInspectContract] = useState<PublicContract | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetSegmentFilters = () => {
    setSelectedArea('Todas');
    setSelectedProcedimento('Todos');
    setSelectedTipoContrato('Todos');
    setSelectedEstado('Todos');
    setSelectedRegiao('Todas');
    setStartDate('');
    setEndDate('');
  };

  const resetToHome = useCallback(() => {
    sessionRef.current += 1;
    setActiveEntity(null);
    setLoadedYears({});
    setLoadingYears([]);
    setPendingRouteYears([]);
    setIsLoadingEntity(false);
    setIsCsvMode(false);
    setCsvContracts([]);
    setEmptyYearNotice(null);
    setErrorBanner(null);
    setInspectContract(null);
    setActiveTab('geral');
    setDataSourceLabel('API Aberta · Portal BASE');
    resetSegmentFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goHome = () => {
    if (currentPath() !== '/') window.history.pushState(null, '', '/');
    resetToHome();
  };

  const pushRecent = useCallback((entity: EntitySearchResult) => {
    setRecentEntities((prev) => {
      const next = [entity, ...prev.filter((e) => e.nif !== entity.nif)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  // Dynamically update page title & meta description for better SPA SEO & browser history
  useEffect(() => {
    const defaultTitle = 'Observatório de Contratos Públicos — Pesquisa Portal BASE em Portugal';
    const defaultDesc =
      'Pesquise e analise contratos públicos de qualquer entidade em Portugal (Municípios, Hospitais/ULS, Universidades, Freguesias e Empresas Públicas) por nome ou NIF.';
    const metaDesc = document.querySelector('meta[name="description"]');

    // Cada entidade tem o seu endereço canónico (sem o parâmetro de anos)
    const hasEntityUrl = Boolean(activeEntity && /^\d{9}$/.test(activeEntity.nif) && !isCsvMode);
    const canonicalUrl =
      window.location.origin + (hasEntityUrl ? `/entidade/${activeEntity!.nif}` : '/');
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);

    if (activeEntity?.name) {
      document.title = `${activeEntity.name} — Contratos Públicos | Observatório`;
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          `Análise de contratos públicos de ${activeEntity.name}${
            activeEntity.nif && activeEntity.nif !== 'CSV' ? ` (NIF ${activeEntity.nif})` : ''
          }: despesa por área de investimento, ajustes diretos, fornecedores e histórico anual do Portal BASE.`
        );
      }
    } else {
      document.title = defaultTitle;
      if (metaDesc) metaDesc.setAttribute('content', defaultDesc);
    }
  }, [activeEntity, isCsvMode]);

  // Load balanced national featured entities for the start screen
  useEffect(() => {
    fetch('/api/entities/featured')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.results)) {
          setFeaturedEntities(data.results);
        }
      })
      .catch(() => {});
  }, []);

  // Request device location to show nearby public entities (fully optional)
  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoStatus('unavailable');
      return;
    }

    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGeoStatus('loading_nearby');
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `/api/entities/nearby?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`
          );
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data: NearbyRegionResponse = await res.json();
          setNearbyData(data);
          setGeoStatus(data.outsidePortugal ? 'outside_pt' : 'granted');
        } catch {
          setGeoStatus('error');
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoStatus('denied');
        } else {
          setGeoStatus('unavailable');
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 10 * 60 * 1000,
      }
    );
  }, []);

  // Gently request geolocation once on initial landing so users who allow it immediately see their region
  // (não quando se chega por um link direto para uma entidade)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return;
    }
    if (parseEntityRoute(window.location, CURRENT_YEAR)) return;
    requestLocation();
  }, [requestLocation]);

  // Vai buscar os blocos seguintes de um ano até estar completo (ou até ao limite automático).
  // Devolve sem erro se a entidade mudar ou o ano for removido entretanto.
  const continueYearPages = useCallback(
    async (nif: string, year: number, startPage: number | null, session: number) => {
      const isStale = () =>
        session !== sessionRef.current || removedYearsRef.current.has(year);
      let nextPage = startPage;
      let pagesThisRun = 0;

      try {
        while (nextPage !== null && pagesThisRun < MAX_AUTO_PAGES) {
          const payload = await fetchContractsChunk(nif, year, nextPage);
          if (isStale()) return;

          const pageOffset = (nextPage - 1) * 100;
          const adapted: PublicContract[] = (payload?.contracts || []).map(
            (c: any, idx: number) => adaptBaseApiContractToPublicContract(c, pageOffset + idx)
          );
          const upcoming: number | null =
            typeof payload?.nextPage === 'number' ? payload.nextPage : null;

          setLoadedYears((prev) => {
            const bucket = prev[year];
            if (!bucket) return prev;
            const seen = new Set(bucket.contracts.map((c) => c.id));
            const merged = bucket.contracts.concat(adapted.filter((c) => !seen.has(c.id)));
            return {
              ...prev,
              [year]: {
                ...bucket,
                contracts: merged,
                totalRemote: Number(payload?.totalRemote ?? bucket.totalRemote),
                nextPage: upcoming,
                isTruncated: upcoming !== null,
                loadedAt: new Date().toISOString(),
              },
            };
          });

          nextPage = upcoming;
          pagesThisRun += PAGES_PER_CHUNK;
        }
      } catch (err: any) {
        if (isStale()) return;
        setErrorBanner(
          `Não foi possível carregar todos os contratos de ${year}, por isso os totais desse ano são parciais. Detalhe: ${
            err?.message || 'erro de rede'
          }`
        );
      } finally {
        if (session === sessionRef.current) {
          setLoadingYears((prev) => prev.filter((y) => y !== year));
        }
      }
    },
    []
  );

  // Carrega o primeiro bloco de um ano (mostra logo o dashboard) e deixa o resto a chegar em segundo plano.
  const fetchEntityYear = useCallback(
    async (
      nif: string,
      year: number,
      mode: 'replace' | 'merge',
      hint?: Partial<EntitySearchResult>
    ) => {
      if (mode === 'replace') {
        sessionRef.current += 1;
        setIsLoadingEntity(true);
        setErrorBanner(null);
        setEmptyYearNotice(null);
        setIsCsvMode(false);
        setCsvContracts([]);
        setLoadedYears({});
        setLoadingYears([]);
        resetSegmentFilters();
        setSelectedYearFilter('Todos');
        setActiveTab('geral');
        // Optimistically display selected entity name while loading
        setActiveEntity({
          nif,
          name: hint?.name || `Entidade NIF ${nif}`,
          category: hint?.category || 'Entidade Pública',
          district: hint?.district || null,
        });
      }
      const session = sessionRef.current;
      removedYearsRef.current.delete(year);
      setLoadingYears((prev) => (prev.includes(year) ? prev : [...prev, year]));

      let nextPage: number | null = null;
      try {
        const payload = await fetchContractsChunk(nif, year, 1);
        if (session !== sessionRef.current) return;

        const adapted: PublicContract[] = (payload?.contracts || []).map(
          (c: any, idx: number) => adaptBaseApiContractToPublicContract(c, idx)
        );
        nextPage = typeof payload?.nextPage === 'number' ? payload.nextPage : null;

        const resolvedEntity: ActiveEntity = {
          nif,
          name:
            payload?.entity?.name && !payload.entity.name.startsWith('Entidade NIF ')
              ? payload.entity.name
              : hint?.name || payload?.entity?.name || `Entidade NIF ${nif}`,
          category: payload?.entity?.category || hint?.category || 'Entidade Pública',
          district: payload?.entity?.district || hint?.district || null,
        };

        const bucket: LoadedYearBucket = {
          year,
          contracts: adapted,
          totalRemote: Number(payload?.totalRemote ?? adapted.length),
          isTruncated: nextPage !== null,
          nextPage,
          maxContracts: Number(payload?.maxContracts ?? 500),
          loadedAt: new Date().toISOString(),
        };

        setActiveEntity((cur) =>
          cur && cur.nif === nif ? { ...cur, ...resolvedEntity } : resolvedEntity
        );
        setDataSourceLabel(`API Aberta · ${year}`);

        if (mode === 'replace') {
          setLoadedYears({ [year]: bucket });
          pushRecent({
            nif: resolvedEntity.nif,
            name: resolvedEntity.name,
            category: resolvedEntity.category,
            district: resolvedEntity.district || undefined,
            matchScore: 100,
            matchType: 'cache',
            matchReason: 'Visitado recentemente',
          });
          fetch(`/api/entity/${nif}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((prof) => {
              if (prof) {
                setActiveEntity((cur) =>
                  cur && cur.nif === nif
                    ? {
                        ...cur,
                        address: prof.address || cur.address,
                        district: prof.district || cur.district,
                      }
                    : cur
                );
              }
            })
            .catch(() => {});
        } else {
          setLoadedYears((prev) => {
            const next = { ...prev, [year]: bucket };
            const yrs = Object.keys(next).sort((a, b) => Number(b) - Number(a));
            setDataSourceLabel(
              yrs.length > 1
                ? `API Aberta · ${yrs[yrs.length - 1]}–${yrs[0]}`
                : `API Aberta · ${yrs[0]}`
            );
            return next;
          });
          setSelectedYearFilter('Todos');
        }

        if (adapted.length === 0) {
          setEmptyYearNotice({ year, nif });
        } else {
          setEmptyYearNotice(null);
        }
      } catch (err: any) {
        if (session !== sessionRef.current) return;
        setErrorBanner(
          err?.message || 'Não foi possível obter os contratos desta entidade.'
        );
      } finally {
        if (session === sessionRef.current) {
          if (mode === 'replace') setIsLoadingEntity(false);
          if (nextPage === null) {
            setLoadingYears((prev) => prev.filter((y) => y !== year));
          }
        }
      }

      // O dashboard já está visível: o resto do ano chega em segundo plano
      if (nextPage !== null && session === sessionRef.current) {
        void continueYearPages(nif, year, nextPage, session);
      }
    },
    [pushRecent, continueYearPages]
  );

  // Abre uma entidade com os anos indicados (seleção, link direto ou botão retroceder)
  const openRoute = useCallback(
    async (route: EntityRoute, hint?: Partial<EntitySearchResult>) => {
      const [firstYear, ...otherYears] = route.years;
      setPendingRouteYears(otherYears);
      const firstLoad = fetchEntityYear(route.nif, firstYear, 'replace', hint);
      const session = sessionRef.current;
      await firstLoad;

      for (const year of otherYears) {
        if (session !== sessionRef.current) return;
        setPendingRouteYears((prev) => prev.filter((y) => y !== year));
        await fetchEntityYear(route.nif, year, 'merge', hint);
      }
    },
    [fetchEntityYear]
  );

  const handleSelectEntity = (entity: EntitySearchResult) => {
    const path = buildEntityPath(entity.nif, [CURRENT_YEAR], CURRENT_YEAR);
    if (currentPath() !== path) window.history.pushState(null, '', path);
    openRoute({ nif: entity.nif, years: [CURRENT_YEAR] }, entity);
  };

  // Link direto ao abrir a página + botões retroceder/avançar do navegador
  useEffect(() => {
    const syncFromLocation = () => {
      const route = parseEntityRoute(window.location, CURRENT_YEAR);
      if (route) {
        openRoute(route);
      } else {
        resetToHome();
      }
    };

    const initialRoute = parseEntityRoute(window.location, CURRENT_YEAR);
    if (initialRoute) {
      openRoute(initialRoute);
    } else if (window.location.pathname !== '/') {
      // Endereço desconhecido: volta ao ecrã inicial
      window.history.replaceState(null, '', '/');
    }

    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, [openRoute, resetToHome]);

  // Mantém o endereço alinhado com os anos carregados (sem criar entradas no histórico)
  useEffect(() => {
    if (isCsvMode) {
      if (window.location.pathname !== '/') window.history.replaceState(null, '', '/');
      return;
    }
    const nif = activeEntity?.nif;
    if (!nif || !/^\d{9}$/.test(nif)) return;

    const years = [
      ...Object.keys(loadedYears).map(Number),
      ...loadingYears,
      ...pendingRouteYears,
    ];
    const desired = buildEntityPath(nif, years, CURRENT_YEAR);
    if (currentPath() !== desired) window.history.replaceState(null, '', desired);
  }, [activeEntity?.nif, loadedYears, loadingYears, pendingRouteYears, isCsvMode]);

  const handleLoadYear = (year: number) => {
    if (!activeEntity) return;
    fetchEntityYear(activeEntity.nif, year, 'merge', activeEntity);
  };

  // Retoma um ano que ficou incompleto (limite automático atingido ou falha a meio)
  const handleContinueYear = (year: number) => {
    const bucket = loadedYears[year];
    if (!activeEntity || !bucket || bucket.nextPage === null) return;
    if (loadingYears.includes(year)) return;
    setErrorBanner(null);
    setLoadingYears((prev) => [...prev, year]);
    void continueYearPages(activeEntity.nif, year, bucket.nextPage, sessionRef.current);
  };

  const handleRemoveYear = (year: number) => {
    removedYearsRef.current.add(year);
    setLoadingYears((prev) => prev.filter((y) => y !== year));
    setLoadedYears((prev) => {
      const next = { ...prev };
      delete next[year];
      if (selectedYearFilter === String(year)) {
        setSelectedYearFilter('Todos');
      }
      return next;
    });
  };

  // Combine loaded years (or CSV) into rawContracts
  const rawContracts = useMemo<PublicContract[]>(() => {
    if (isCsvMode) return csvContracts;
    const dedup = new Map<string, PublicContract>();
    const buckets = (Object.values(loadedYears) as LoadedYearBucket[]).sort(
      (a, b) => b.year - a.year
    );
    for (const b of buckets) {
      if (selectedYearFilter !== 'Todos' && String(b.year) !== selectedYearFilter) {
        continue;
      }
      for (const c of b.contracts) {
        if (!dedup.has(c.id)) dedup.set(c.id, c);
      }
    }
    return [...dedup.values()];
  }, [isCsvMode, csvContracts, loadedYears, selectedYearFilter]);

  // CSV upload handler
  const handleFileProcess = (file: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorBanner('Formato incorreto. Carregue um ficheiro CSV (.csv) exportado do Portal BASE.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) {
        setErrorBanner('Não foi possível ler o conteúdo do ficheiro.');
        return;
      }
      try {
        const parsed = parseContractsCsv(text);
        if (parsed.length === 0) {
          setErrorBanner('Não foi detetado nenhum contrato válido no ficheiro CSV.');
          return;
        }
        const counts: Record<string, number> = {};
        parsed.forEach((c) => {
          if (c.adjudicante) counts[c.adjudicante] = (counts[c.adjudicante] || 0) + 1;
        });
        const topAdj = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || file.name;
        const nifMatch = topAdj.match(/\((\d{9})\)/);

        sessionRef.current += 1;
        setLoadedYears({});
        setLoadingYears([]);
        setPendingRouteYears([]);
        setIsLoadingEntity(false);
        setIsCsvMode(true);
        setCsvContracts(parsed);
        setActiveEntity({
          nif: nifMatch?.[1] || 'CSV',
          name: topAdj.replace(/\(\d+\)/, '').trim(),
          category: 'Entidade Pública',
        });
        setDataSourceLabel(`CSV · ${file.name}`);
        setEmptyYearNotice(null);
        setErrorBanner(null);
        resetSegmentFilters();
        setActiveTab('geral');
      } catch (err) {
        console.error('CSV Import error:', err);
        setErrorBanner('Erro ao processar o ficheiro CSV. Verifique a codificação e cabeçalhos.');
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  // Filter options derived from rawContracts
  const procedimentos = useMemo(
    () =>
      Array.from(
        new Set<string>(rawContracts.map((c) => c.procedimento).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'pt')),
    [rawContracts]
  );

  const tiposContrato = useMemo(
    () =>
      Array.from(
        new Set<string>(rawContracts.map((c) => c.tipoContrato).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'pt')),
    [rawContracts]
  );

  const estados = useMemo(
    () => Array.from(new Set<string>(rawContracts.map((c) => c.estado || 'Ativo'))).sort(),
    [rawContracts]
  );

  const regioes = useMemo(
    () =>
      Array.from(
        new Set<string>(
          rawContracts
            .map((c) => c.regiaoExecucao)
            .filter((r) => r && r !== 'Não especificado')
        )
      ).sort((a, b) => a.localeCompare(b, 'pt')),
    [rawContracts]
  );

  const contractsBeforeArea = useMemo(() => {
    return rawContracts.filter((c) => {
      if (selectedProcedimento !== 'Todos' && c.procedimento !== selectedProcedimento)
        return false;
      if (selectedTipoContrato !== 'Todos' && c.tipoContrato !== selectedTipoContrato)
        return false;
      if (selectedEstado !== 'Todos' && (c.estado || 'Ativo') !== selectedEstado)
        return false;
      if (selectedRegiao !== 'Todas' && c.regiaoExecucao !== selectedRegiao)
        return false;

      if (startDate || endDate) {
        const d = parseDateStr(c.dataCelebracao || c.dataPublicacao);
        if (d) {
          if (startDate) {
            const [y, m, day] = startDate.split('-').map(Number);
            if (d < new Date(y, m - 1, day)) return false;
          }
          if (endDate) {
            const [y, m, day] = endDate.split('-').map(Number);
            if (d > new Date(y, m - 1, day, 23, 59, 59, 999)) return false;
          }
        }
      }
      return true;
    });
  }, [
    rawContracts,
    selectedProcedimento,
    selectedTipoContrato,
    selectedEstado,
    selectedRegiao,
    startDate,
    endDate,
  ]);

  const areaCounts = useMemo<Record<AreaInvestimentoType, number>>(() => {
    const counts = {} as Record<AreaInvestimentoType, number>;
    for (const a of AREA_ORDER) counts[a] = 0;
    contractsBeforeArea.forEach((c) => {
      if (counts[c.areaDespesa] !== undefined) counts[c.areaDespesa] += 1;
    });
    return counts;
  }, [contractsBeforeArea]);

  const contracts = useMemo(() => {
    if (selectedArea === 'Todas') return contractsBeforeArea;
    return contractsBeforeArea.filter((c) => c.areaDespesa === selectedArea);
  }, [contractsBeforeArea, selectedArea]);

  const rawTotalValue = useMemo(
    () => rawContracts.reduce((sum, c) => sum + c.precoContratual, 0),
    [rawContracts]
  );

  // Quantos contratos dos anos visíveis já estão carregados face ao total registado
  const coverage = useMemo(() => {
    if (isCsvMode) return { loaded: 0, total: 0, isPartial: false };
    const buckets = (Object.values(loadedYears) as LoadedYearBucket[]).filter(
      (b) => selectedYearFilter === 'Todos' || String(b.year) === selectedYearFilter
    );
    return {
      loaded: buckets.reduce((sum, b) => sum + b.contracts.length, 0),
      total: buckets.reduce((sum, b) => sum + Math.max(b.totalRemote, b.contracts.length), 0),
      isPartial: buckets.some((b) => b.isTruncated),
    };
  }, [isCsvMode, loadedYears, selectedYearFilter]);

  const stats = useMemo<DashboardStats | null>(() => {
    if (contracts.length === 0) return null;
    return calculateDashboardStats(contracts);
  }, [contracts]);

  const hasActiveFilters =
    selectedArea !== 'Todas' ||
    selectedProcedimento !== 'Todos' ||
    selectedTipoContrato !== 'Todos' ||
    selectedEstado !== 'Todos' ||
    selectedRegiao !== 'Todas' ||
    Boolean(startDate) ||
    Boolean(endDate);

  const shareOfTotalPct =
    stats && rawTotalValue > 0
      ? (stats.totalPrecoContratual / rawTotalValue) * 100
      : 100;

  const topAreaInfo = stats?.topAreas[0]
    ? {
        name: stats.topAreas[0],
        shortLabel: AREA_META[stats.topAreas[0]].shortLabel,
        value: stats.despesaPorArea[stats.topAreas[0]].value,
        pct: stats.indiceConcentracaoAreas,
      }
    : null;

  const handleExploreArea = (area: AreaInvestimentoType) => {
    setSelectedArea(area);
    setActiveTab('tabela');
  };

  const handleInspectContract = (c: PublicContract) => {
    setInspectContract(c);
    setActiveTab('tabela');
  };

  const loadedYearsCount = Object.keys(loadedYears).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-clip selection:bg-indigo-100 selection:text-indigo-900">
      {/* 1. Sticky Glass Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 sm:gap-x-3 gap-y-2.5">
          <button
            type="button"
            onClick={goHome}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 text-left group cursor-pointer"
            title="Voltar ao ecrã inicial de pesquisa"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center relative overflow-hidden shadow-xs shrink-0 group-hover:bg-indigo-600 transition-colors">
              <div className="absolute left-0 top-0 bottom-0 w-1 flex flex-col">
                <span className="flex-1 bg-emerald-500" />
                <span className="flex-1 bg-rose-500" />
              </div>
              <LayoutDashboard className="w-[18px] h-[18px] text-white ml-0.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/60 px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider font-mono shrink-0">
                  Portal BASE
                </span>
                <span className="text-xs text-slate-500 font-medium hidden md:inline truncate">
                  {dataSourceLabel}
                </span>
              </div>
              <h1 className="text-sm sm:text-base lg:text-lg font-extrabold text-slate-900 tracking-tight font-display leading-tight truncate">
                Observatório de Contratos Públicos
              </h1>
            </div>
          </button>

          {/* Pesquisa sempre à mão depois de escolher uma entidade (2.ª linha em ecrãs pequenos) */}
          <div
            className={
              activeEntity
                ? 'order-last lg:order-none col-span-2 lg:col-span-1 w-full lg:max-w-lg lg:justify-self-center'
                : 'hidden lg:block'
            }
          >
            {activeEntity && (
              <EntitySearchBar
                activeNif={activeEntity.nif}
                onSelectEntity={handleSelectEntity}
                recentEntities={recentEntities}
                isLoadingEntity={isLoadingEntity}
                variant="compact"
              />
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 font-sans shrink-0">
            {activeEntity && (
              <button
                type="button"
                onClick={goHome}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all cursor-pointer"
                title="Escolher outra entidade ou voltar à região"
              >
                <Home className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">Nova Pesquisa</span>
              </button>
            )}
            <label className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl hover:bg-indigo-600 shadow-xs transition-all cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Importar CSV</span>
              <span className="sm:hidden">CSV</span>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileProcess(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </header>

      {/* 2. Drag & Drop Workspace */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.[0]) handleFileProcess(e.dataTransfer.files[0]);
        }}
        className="flex-1 flex flex-col relative"
      >
        {isDragging && (
          <div className="fixed inset-0 z-50 bg-indigo-950/35 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none">
            <div className="bg-white rounded-2xl p-8 shadow-2xl border-2 border-dashed border-indigo-500 text-center space-y-3 max-w-sm">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
                <FileSpreadsheet className="w-7 h-7 animate-bounce" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg font-display">
                Largue o ficheiro CSV
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Importa qualquer exportação CSV do Portal BASE e classifica automaticamente por área de investimento.
              </p>
            </div>
          </div>
        )}

        <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-7 w-full flex-1 flex flex-col gap-4 sm:gap-6">
          {/* Error Banner */}
          {errorBanner && (
            <div className="bg-rose-50 border border-rose-200/80 text-rose-800 px-4 py-3 rounded-2xl flex items-start gap-3 text-xs animate-soft-in">
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <span className="font-bold">Aviso: </span>
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="font-bold hover:text-rose-950 cursor-pointer shrink-0"
                aria-label="Fechar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* INITIAL STATE: Search & Geolocation Landing Screen (NO default entity!) */}
          {!activeEntity ? (
            <LandingScreen
              onSelectEntity={handleSelectEntity}
              recentEntities={recentEntities}
              featuredEntities={featuredEntities}
              isLoadingEntity={isLoadingEntity}
              geoStatus={geoStatus}
              nearbyData={nearbyData}
              onRequestLocation={requestLocation}
              onCsvFile={handleFileProcess}
              onOpenTerms={() => setIsTermsOpen(true)}
              initialQuery={initialQuery}
            />
          ) : (
            <>
              {/* 3. Banner de identidade da entidade (a pesquisa vive no cabeçalho; os totais nos cartões) */}
              <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white px-4 py-4 sm:px-6 sm:py-5 border border-slate-800/80 shadow-lg shadow-slate-900/10">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute -top-24 -right-16 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />
                  <div className="absolute -bottom-24 left-12 w-60 h-60 bg-teal-500/15 rounded-full blur-3xl" />
                </div>

                <div className="relative space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-400/20 px-2.5 py-0.5 rounded-full font-display">
                      <span
                        className={`w-1.5 h-1.5 bg-emerald-400 rounded-full ${
                          isLoadingEntity ? 'animate-ping' : 'animate-pulse'
                        }`}
                      />
                      {isLoadingEntity
                        ? 'A carregar dados...'
                        : activeEntity.category || 'Entidade Pública'}
                    </span>
                    {activeEntity.nif && activeEntity.nif !== 'CSV' && (
                      <span className="text-xs font-mono text-slate-200 bg-white/10 px-2 py-0.5 rounded-full">
                        NIF {activeEntity.nif}
                      </span>
                    )}
                    {activeEntity.district && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-200 bg-white/10 px-2 py-0.5 rounded-full">
                        <MapPin className="w-3 h-3" />
                        {activeEntity.district}
                      </span>
                    )}
                    {stats?.intervaloDatas.inicio && (
                      <span className="text-xs font-mono text-indigo-200 bg-indigo-500/20 px-2 py-0.5 rounded-full">
                        {stats.intervaloDatas.inicio} — {stats.intervaloDatas.fim}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight font-display leading-snug break-words">
                    {activeEntity.name}
                  </h2>
                  {activeEntity.address && (
                    <p className="text-xs text-slate-300/80 truncate">{activeEntity.address}</p>
                  )}
                </div>
              </section>

              {/* 4. Year Loader Bar */}
              {!isCsvMode && (
                <YearLoaderBar
                  currentYear={CURRENT_YEAR}
                  loadedYears={loadedYears}
                  loadingYears={loadingYears}
                  selectedYearFilter={selectedYearFilter}
                  onSelectYearFilter={setSelectedYearFilter}
                  onLoadYear={handleLoadYear}
                  onRemoveYear={handleRemoveYear}
                  onContinueYear={handleContinueYear}
                  isCsvMode={isCsvMode}
                />
              )}

              {/* Friendly notice when current year has 0 contracts */}
              {emptyYearNotice && !isLoadingEntity && (
                <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      Não foram encontrados contratos para <strong>{activeEntity.name}</strong> no ano de{' '}
                      <strong>{emptyYearNotice.year}</strong>. Experimente carregar um ano anterior.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {[emptyYearNotice.year - 1, emptyYearNotice.year - 2].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => handleLoadYear(yr)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold font-mono hover:bg-amber-700 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Unified Investment Area Segmentation & Filters */}
              {rawContracts.length > 0 && (
                <GlobalFilterBar
                  selectedArea={selectedArea}
                  onSelectArea={setSelectedArea}
                  areaCounts={areaCounts}
                  totalCountBeforeArea={contractsBeforeArea.length}
                  filteredCount={contracts.length}
                  filteredValue={stats?.totalPrecoContratual ?? 0}
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  procedimentos={procedimentos}
                  selectedProcedimento={selectedProcedimento}
                  onSelectProcedimento={setSelectedProcedimento}
                  tiposContrato={tiposContrato}
                  selectedTipoContrato={selectedTipoContrato}
                  onSelectTipoContrato={setSelectedTipoContrato}
                  estados={estados}
                  selectedEstado={selectedEstado}
                  onSelectEstado={setSelectedEstado}
                  regioes={regioes}
                  selectedRegiao={selectedRegiao}
                  onSelectRegiao={setSelectedRegiao}
                  hasActiveFilters={hasActiveFilters}
                  onResetAll={resetSegmentFilters}
                />
              )}

              {/* 6. KPI Deck */}
              {stats && !isLoadingEntity && (
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  <MetricCard
                    title={coverage.isPartial ? 'Investimento (parcial)' : 'Investimento Total'}
                    value={formatEuro(stats.totalPrecoContratual)}
                    subtitle={
                      hasActiveFilters
                        ? `${shareOfTotalPct.toFixed(1)}% do volume carregado`
                        : coverage.isPartial
                        ? `${formatNumber(coverage.loaded)} de ${formatNumber(coverage.total)} contratos carregados`
                        : `${stats.areasAtivas} áreas de investimento ativas`
                    }
                    icon={TrendingUp}
                    accent="indigo"
                    badge={
                      selectedArea !== 'Todas'
                        ? AREA_META[selectedArea].shortLabel
                        : coverage.isPartial
                        ? 'Parcial'
                        : undefined
                    }
                    progress={
                      hasActiveFilters
                        ? { percent: shareOfTotalPct, label: 'Peso no total' }
                        : undefined
                    }
                  />
                  <MetricCard
                    title="Total de Contratos"
                    value={formatNumber(stats.totalContratos)}
                    subtitle={`${formatNumber(stats.fornecedoresUnicos)} fornecedores distintos`}
                    icon={Database}
                    accent="teal"
                    badge={
                      stats.anosPresentes.length > 1
                        ? `${stats.anosPresentes[stats.anosPresentes.length - 1]}–${stats.anosPresentes[0]}`
                        : stats.anosPresentes[0]
                        ? String(stats.anosPresentes[0])
                        : undefined
                    }
                  />
                  <MetricCard
                    title="Valor Médio"
                    value={formatEuro(stats.mediaValorContrato)}
                    subtitle={`Mediana: ${formatEuro(stats.medianaValorContrato)}`}
                    icon={Layers}
                    accent="amber"
                    badge={topAreaInfo ? `Top: ${topAreaInfo.shortLabel}` : undefined}
                  />
                  <MetricCard
                    title="Maior Contrato"
                    value={
                      stats.maxValorContrato ? formatEuro(stats.maxValorContrato.valor) : '—'
                    }
                    subtitle={
                      stats.maxValorContrato ? stats.maxValorContrato.adjudicataria : '—'
                    }
                    icon={Award}
                    accent="rose"
                    badge={
                      stats.maxValorContrato
                        ? AREA_META[stats.maxValorContrato.areaDespesa].shortLabel
                        : undefined
                    }
                    onClick={() => {
                      if (stats.maxValorContrato) {
                        const found = contracts.find(
                          (c) => c.id === stats.maxValorContrato?.id
                        );
                        if (found) handleInspectContract(found);
                      }
                    }}
                  />
                </section>
              )}

              {/* 7. Segmented Tab Bar */}
              {rawContracts.length > 0 && !isLoadingEntity && (
                <nav
                  aria-label="Secções do dashboard"
                  className="flex items-center gap-1 sm:gap-1.5 bg-slate-200/60 p-1 sm:p-1.5 rounded-2xl overflow-x-auto w-full sm:w-fit max-w-full"
                >
                  {(
                    [
                      { id: 'geral', label: 'Visão Global', icon: LayoutDashboard },
                      { id: 'areas', label: 'Áreas', fullLabel: 'Áreas de Investimento', icon: Layers },
                      { id: 'compliance', label: 'CCP', fullLabel: 'Conformidade CCP', icon: ShieldCheck },
                      { id: 'tabela', label: 'Explorador', icon: Table2, count: contracts.length },
                    ] as Array<{
                      id: ActiveTab;
                      label: string;
                      fullLabel?: string;
                      icon: React.ElementType;
                      count?: number;
                    }>
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-[13px] font-bold font-display whitespace-nowrap transition-all cursor-pointer flex-1 sm:flex-initial ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-indigo-600' : 'text-slate-500'
                          }`}
                        />
                        {tab.fullLabel ? (
                          <>
                            <span className="hidden sm:inline">{tab.fullLabel}</span>
                            <span className="sm:hidden">{tab.label}</span>
                          </>
                        ) : (
                          <span>{tab.label}</span>
                        )}
                        {tab.count !== undefined && (
                          <span
                            className={`text-xs font-mono px-1.5 py-0.5 rounded-full tabular-nums ${
                              isActive
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-slate-300/60 text-slate-600'
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              )}

              {/* 8. Loading Skeleton Stage */}
              {isLoadingEntity && (
                <div className="card-surface rounded-2xl p-10 sm:p-12 flex flex-col items-center justify-center gap-3 min-h-[260px] text-center">
                  <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />
                  <p className="text-sm font-bold text-slate-800 font-display">
                    A obter contratos de {loadingYears[0] ?? CURRENT_YEAR} no Portal BASE…
                  </p>
                  <p className="text-xs text-slate-500">
                    Os dados são classificados automaticamente por área de investimento.
                  </p>
                </div>
              )}

              {/* 9. Active Tab Content */}
              {stats && !isLoadingEntity && (
                <div key={activeTab} className="flex-1 min-h-0 animate-soft-in">
                  {activeTab === 'geral' && (
                    <ExpenseCharts
                      stats={stats}
                      onSelectArea={(a) =>
                        setSelectedArea((prev) => (prev === a ? 'Todas' : a))
                      }
                      onSelectProcedimento={(p) =>
                        setSelectedProcedimento((prev) => (prev === p ? 'Todos' : p))
                      }
                    />
                  )}
                  {activeTab === 'areas' && (
                    <InvestmentAreaView
                      stats={stats}
                      contracts={contracts}
                      onExploreArea={handleExploreArea}
                      onInspectContract={handleInspectContract}
                      currentYear={CURRENT_YEAR}
                      loadedYearsCount={loadedYearsCount}
                      loadingYears={loadingYears}
                      onLoadYear={handleLoadYear}
                      isCsvMode={isCsvMode}
                    />
                  )}
                  {activeTab === 'compliance' && (
                    <Recommendations
                      stats={stats}
                      contracts={contracts}
                      onInspectContract={handleInspectContract}
                    />
                  )}
                  {activeTab === 'tabela' && (
                    <ContractTable
                      contracts={contracts}
                      entityName={activeEntity.name}
                      initialSelectedContract={inspectContract}
                      onClearInitialSelected={() => setInspectContract(null)}
                    />
                  )}
                </div>
              )}

              {/* Empty state when filters return 0 contracts */}
              {!isLoadingEntity && contracts.length === 0 && rawContracts.length > 0 && (
                <div className="card-surface rounded-2xl p-10 sm:p-12 text-center flex flex-col items-center justify-center min-h-[240px] gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 font-display">
                    Nenhum contrato neste filtro
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm">
                    A combinação atual de área de investimento, procedimento, natureza ou datas não devolve resultados.
                  </p>
                  <button
                    type="button"
                    onClick={resetSegmentFilters}
                    className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Limpar filtros
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* 10. Footer with Terms of Use link */}
      <footer className="bg-white border-t border-slate-200/80 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 text-center sm:text-left">
          <span>
            Observatório de Contratos Públicos · Dados Portal BASE via API Aberta · CCP (DL n.º 111-B/2017)
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsTermsOpen(true)}
              className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-indigo-700 underline underline-offset-2 transition-colors cursor-pointer"
            >
              <Scale className="w-3 h-3" />
              Termos de Uso e Isenção de Responsabilidade
            </button>
          </div>
        </div>
      </footer>

      {/* Terms of Use Modal */}
      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
    </div>
  );
}
