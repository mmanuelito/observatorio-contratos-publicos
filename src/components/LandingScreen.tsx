import React from 'react';
import {
  EntitySearchResult,
  EntityCategory,
  NearbyRegionResponse,
} from '../types';
import { EntitySearchBar } from './EntitySearchBar';
import {
  MapPin,
  Loader2,
  Building2,
  HeartPulse,
  GraduationCap,
  Train,
  Landmark,
  Users,
  Sparkles,
  Upload,
  Layers,
  ShieldCheck,
  Calendar,
  ArrowRight,
  Clock,
  Navigation,
  Scale,
} from 'lucide-react';

export type GeoStatus =
  | 'idle'
  | 'locating'
  | 'loading_nearby'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'outside_pt'
  | 'error';

interface LandingScreenProps {
  onSelectEntity: (entity: EntitySearchResult) => void;
  recentEntities: EntitySearchResult[];
  featuredEntities: EntitySearchResult[];
  isLoadingEntity: boolean;
  geoStatus: GeoStatus;
  nearbyData: NearbyRegionResponse | null;
  onRequestLocation: () => void;
  onCsvFile: (file: File) => void;
  onOpenTerms: () => void;
  initialQuery?: string;
}

const CATEGORY_STYLE: Record<
  EntityCategory,
  { bg: string; text: string; icon: React.ElementType }
> = {
  Município: { bg: 'bg-indigo-50', text: 'text-indigo-700', icon: Building2 },
  Saúde: { bg: 'bg-rose-50', text: 'text-rose-700', icon: HeartPulse },
  Educação: { bg: 'bg-teal-50', text: 'text-teal-700', icon: GraduationCap },
  Freguesia: { bg: 'bg-amber-50', text: 'text-amber-700', icon: MapPin },
  'Empresa Pública': { bg: 'bg-sky-50', text: 'text-sky-700', icon: Train },
  'Justiça / Estado': { bg: 'bg-slate-100', text: 'text-slate-700', icon: Landmark },
  'Social / IPSS': { bg: 'bg-violet-50', text: 'text-violet-700', icon: Users },
  'Entidade Pública': { bg: 'bg-slate-100', text: 'text-slate-600', icon: Building2 },
};

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onSelectEntity,
  recentEntities,
  featuredEntities,
  isLoadingEntity,
  geoStatus,
  nearbyData,
  onRequestLocation,
  onCsvFile,
  onOpenTerms,
  initialQuery,
}) => {
  const showNearby =
    geoStatus === 'granted' && nearbyData && !nearbyData.outsidePortugal && nearbyData.results.length > 0;

  return (
    <div className="space-y-6 sm:space-y-8 animate-soft-in">
      {/* 1. Centered Hero Search Stage (NO overflow-hidden on outer wrapper so dropdown floats cleanly!) */}
      <section className="relative z-20 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white px-5 py-8 sm:px-10 sm:py-12 lg:py-14 border border-slate-800/80 shadow-xl shadow-slate-900/15">
        {/* Ambient glows inside clipped layer */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute -top-28 -right-16 w-80 h-80 sm:w-[420px] sm:h-[420px] bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-28 -left-16 w-72 h-72 sm:w-96 sm:h-96 bg-teal-500/15 rounded-full blur-3xl" />
        </div>

        <div className="relative z-20 max-w-3xl mx-auto text-center space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-200 bg-white/10 border border-white/15 px-3 py-1 rounded-full font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Portal BASE · Dados Abertos de Portugal</span>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight font-display leading-[1.12]">
              Explore a contratação pública de{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300">
                qualquer entidade
              </span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-[15px] text-slate-300 max-w-xl mx-auto leading-relaxed">
              Pesquise pelo nome (mesmo aproximado) ou NIF para analisar contratos do ano corrente e anos anteriores por área de investimento.
            </p>
          </div>

          {/* Search Omnibox */}
          <div className="pt-1 text-left">
            <EntitySearchBar
              onSelectEntity={onSelectEntity}
              recentEntities={recentEntities}
              isLoadingEntity={isLoadingEntity}
              variant="hero"
              initialQuery={initialQuery}
            />
          </div>

          {/* Geolocation & CSV Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-1">
            {geoStatus === 'locating' || geoStatus === 'loading_nearby' ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-indigo-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>
                  {geoStatus === 'locating'
                    ? 'A detetar a sua localização…'
                    : 'A procurar entidades da sua região…'}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onRequestLocation}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-all cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-300" />
                <span>
                  {showNearby
                    ? `Atualizar região (${nearbyData?.region?.municipality})`
                    : 'Mostrar entidades da minha região'}
                </span>
              </button>
            )}

            <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 hover:text-white transition-all cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-indigo-300" />
              <span>Ou importar ficheiro CSV</span>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) onCsvFile(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {/* Gentle status feedback for denied/unavailable/outside Portugal */}
          {(geoStatus === 'denied' ||
            geoStatus === 'unavailable' ||
            geoStatus === 'outside_pt' ||
            geoStatus === 'error') && (
            <p className="text-xs text-slate-300/90 max-w-md mx-auto">
              {geoStatus === 'denied' &&
                'Acesso à localização recusado — sem problema! Utilize a barra de pesquisa acima para encontrar qualquer entidade por nome ou NIF.'}
              {geoStatus === 'outside_pt' &&
                'A sua localização parece estar fora de Portugal. Utilize a pesquisa acima para explorar qualquer entidade pública portuguesa.'}
              {geoStatus === 'unavailable' &&
                'Localização indisponível neste dispositivo. Pesquise diretamente por nome ou NIF acima.'}
              {geoStatus === 'error' &&
                'Não foi possível obter entidades próximas neste momento. Utilize a pesquisa por nome ou NIF.'}
            </p>
          )}
        </div>
      </section>

      {/* 2. Entities from User's Region (shown when geolocation is granted!) */}
      {showNearby && nearbyData?.region && (
        <section className="space-y-3.5 animate-soft-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 font-display">
                <MapPin className="w-3.5 h-3.5" />
                <span>Entidades da sua região</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-display tracking-tight">
                {nearbyData.region.municipality}
                {nearbyData.region.district &&
                  nearbyData.region.district !== nearbyData.region.municipality && (
                    <span className="text-slate-500 font-semibold">
                      {' '}
                      · Distrito de {nearbyData.region.district}
                    </span>
                  )}
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Clique numa entidade para abrir o painel de contratos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {nearbyData.results.map((entity) => {
              const style =
                CATEGORY_STYLE[entity.category] || CATEGORY_STYLE['Entidade Pública'];
              const Icon = style.icon;
              return (
                <button
                  key={entity.nif}
                  type="button"
                  disabled={isLoadingEntity}
                  onClick={() => onSelectEntity(entity)}
                  className="card-surface rounded-2xl p-4 text-left flex items-start gap-3.5 hover:border-indigo-300 group cursor-pointer disabled:opacity-60"
                >
                  <span
                    className={`w-10 h-10 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-snug">
                      {entity.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-mono text-slate-600 font-medium">
                        NIF {entity.nif}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className={`font-semibold ${style.text}`}>
                        {entity.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {entity.matchReason}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Recent Entities (if any) */}
      {recentEntities.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 font-display px-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Consultadas recentemente</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentEntities.slice(0, 4).map((entity) => {
              const style =
                CATEGORY_STYLE[entity.category] || CATEGORY_STYLE['Entidade Pública'];
              const Icon = style.icon;
              return (
                <button
                  key={entity.nif}
                  type="button"
                  disabled={isLoadingEntity}
                  onClick={() => onSelectEntity(entity)}
                  className="card-surface rounded-2xl p-3.5 text-left flex items-center gap-3 hover:border-indigo-300 group cursor-pointer"
                >
                  <span
                    className={`w-9 h-9 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-700 truncate">
                      {entity.name}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      NIF {entity.nif}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Featured Examples (shown when no nearby entities are displayed, balanced across Portugal) */}
      {!showNearby && featuredEntities.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 font-display">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Sugestões para explorar</span>
            </div>
            <span className="text-xs text-slate-500">
              Ou pesquise qualquer outra entidade na barra acima
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredEntities.slice(0, 8).map((entity) => {
              const style =
                CATEGORY_STYLE[entity.category] || CATEGORY_STYLE['Entidade Pública'];
              const Icon = style.icon;
              return (
                <button
                  key={entity.nif}
                  type="button"
                  disabled={isLoadingEntity}
                  onClick={() => onSelectEntity(entity)}
                  className="card-surface rounded-2xl p-4 text-left flex items-start gap-3 hover:border-indigo-300 group cursor-pointer disabled:opacity-60"
                >
                  <span
                    className={`w-9 h-9 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-snug">
                      {entity.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                      <span className="font-mono">{entity.nif}</span>
                      <span>·</span>
                      <span className={`font-semibold ${style.text} truncate`}>
                        {entity.category}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Feature Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        <div className="card-surface rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <Calendar className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-display">
              Ano corrente e histórico
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Carrega o ano atual em segundos e permite puxar anos anteriores até 2012 para comparação anual.
            </p>
          </div>
        </div>

        <div className="card-surface rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-teal-50 text-teal-600 shrink-0">
            <Layers className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-display">
              10 Áreas de investimento
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Classificação automática transversal a municípios, saúde, universidades, empresas públicas e freguesias.
            </p>
          </div>
        </div>

        <div className="card-surface rounded-2xl p-5 flex items-start gap-3.5">
          <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-display">
              Auditoria CCP & exportação
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Indicadores de ajustes diretos, concentração de fornecedores, detalhe oficial e exportação CSV.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Compact Disclaimer Banner */}
      <div className="bg-slate-100/80 border border-slate-200/80 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
        <span className="inline-flex items-start sm:items-center gap-2 leading-relaxed">
          <Scale className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Dados públicos de caráter informativo (Portal BASE / API Aberta). O autor não assume responsabilidade pelo uso feito desta aplicação.
          </span>
        </span>
        <button
          type="button"
          onClick={onOpenTerms}
          className="font-bold text-indigo-700 hover:text-indigo-900 underline underline-offset-2 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Ler Termos de Uso
        </button>
      </div>
    </div>
  );
};
