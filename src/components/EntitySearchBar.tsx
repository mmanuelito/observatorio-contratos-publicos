import React, { useState, useEffect, useRef } from 'react';
import { EntitySearchResult, EntityCategory } from '../types';
import {
  Search,
  Building2,
  HeartPulse,
  GraduationCap,
  MapPin,
  Train,
  Landmark,
  Users,
  Sparkles,
  Loader2,
  X,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface EntitySearchBarProps {
  activeNif?: string;
  onSelectEntity: (entity: EntitySearchResult) => void;
  recentEntities: EntitySearchResult[];
  isLoadingEntity: boolean;
  variant?: 'hero' | 'compact';
  /** Texto inicial (ex.: vindo de /?q=...) — abre logo a lista de resultados */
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

export const EntitySearchBar: React.FC<EntitySearchBarProps> = ({
  activeNif,
  onSelectEntity,
  recentEntities,
  isLoadingEntity,
  variant = 'hero',
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(initialQuery.length >= 2);
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<EntitySearchResult[]>([]);
  const [featured, setFeatured] = useState<EntitySearchResult[]>([]);
  const [correctedQuery, setCorrectedQuery] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load featured suggestions once
  useEffect(() => {
    fetch('/api/entities/featured')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.results && Array.isArray(d.results)) {
          setFeatured(d.results);
        }
      })
      .catch(() => {});
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Debounced fuzzy entity search
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen) return;

    if (trimmed.length < 2) {
      abortRef.current?.abort();
      setResults([]);
      setCorrectedQuery(null);
      setWarning(null);
      setSearchError(null);
      setIsSearching(false);
      setHighlightedIdx(0);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setIsSearching(true);
      setSearchError(null);

      try {
        const res = await fetch(
          `/api/entities/search?q=${encodeURIComponent(trimmed)}&limit=10`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setResults(Array.isArray(data.results) ? data.results : []);
        setCorrectedQuery(data.correctedQuery || null);
        setWarning(data.warning || null);
        setHighlightedIdx(0);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        setSearchError('Não foi possível consultar o serviço de pesquisa.');
      } finally {
        setIsSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  const displayedList =
    query.trim().length >= 2
      ? results
      : recentEntities.length > 0
      ? recentEntities
      : featured;

  const choose = (entity: EntitySearchResult) => {
    setIsOpen(false);
    setQuery('');
    setResults([]);
    setCorrectedQuery(null);
    onSelectEntity(entity);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') setIsOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        displayedList.length > 0 ? (prev + 1) % displayedList.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        displayedList.length > 0
          ? (prev - 1 + displayedList.length) % displayedList.length
          : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (displayedList[highlightedIdx]) {
        choose(displayedList[highlightedIdx]);
      } else {
        const digits = query.replace(/^PT/i, '').replace(/[\s.-]/g, '');
        if (/^\d{9}$/.test(digits)) {
          choose({
            nif: digits,
            name: `Entidade NIF ${digits}`,
            category: 'Entidade Pública',
            matchScore: 100,
            matchType: 'nif_exact',
            matchReason: 'NIF direto',
          });
        }
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={wrapperRef} className="relative w-full z-40">
      {/* Input Shell */}
      <div
        className={`flex items-center gap-2.5 rounded-2xl transition-all ${
          isHero
            ? `bg-white text-slate-900 px-4 py-2.5 sm:py-3 shadow-xl shadow-slate-950/20 ring-2 ${
                isOpen ? 'ring-indigo-400' : 'ring-white/20 hover:ring-white/40'
              }`
            : `bg-slate-50 text-slate-900 px-3 py-2 border ${
                isOpen
                  ? 'border-indigo-400 ring-2 ring-indigo-500/20 bg-white'
                  : 'border-slate-200 hover:border-slate-300'
              }`
        }`}
      >
        {isSearching || isLoadingEntity ? (
          <Loader2
            className={`${
              isHero ? 'w-5 h-5' : 'w-4 h-4'
            } text-indigo-600 animate-spin shrink-0`}
          />
        ) : (
          <Search
            className={`${
              isHero ? 'w-5 h-5' : 'w-4 h-4'
            } text-indigo-500 shrink-0`}
          />
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            isHero
              ? 'Pesquisar entidade por nome ou NIF (ex: Lisboa, evora, ULS, 500051070)...'
              : 'Pesquisar outra entidade (nome ou NIF)'
          }
          className={`flex-1 min-w-0 bg-transparent focus:outline-none placeholder:text-slate-500 ${
            isHero ? 'text-sm font-medium' : 'text-sm font-medium'
          }`}
          aria-label="Pesquisar entidade pública por nome ou NIF"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          role="combobox"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setCorrectedQuery(null);
              inputRef.current?.focus();
            }}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Limpar pesquisa"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {isHero && (
          <button
            type="button"
            onClick={() => {
              if (displayedList[highlightedIdx] && query.trim().length >= 2) {
                choose(displayedList[highlightedIdx]);
              } else {
                setIsOpen(true);
                inputRef.current?.focus();
              }
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600 transition-colors cursor-pointer shrink-0"
          >
            <span>Explorar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-2 bg-white text-slate-900 rounded-2xl border border-slate-200/90 shadow-2xl shadow-slate-950/20 overflow-hidden animate-soft-in max-h-[420px] flex flex-col"
        >
          {/* Context Header */}
          <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            {query.trim().length >= 2 ? (
              <div className="flex items-center gap-2 text-slate-600">
                {correctedQuery ? (
                  <span className="inline-flex items-center gap-1.5 text-indigo-700 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    Pesquisa inteligente ajustada para «{correctedQuery}»
                  </span>
                ) : (
                  <span className="font-medium">
                    {isSearching
                      ? 'A procurar entidades no Portal BASE...'
                      : `${results.length} ${
                          results.length === 1 ? 'entidade encontrada' : 'entidades encontradas'
                        }`}
                  </span>
                )}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-500 font-semibold uppercase tracking-wider text-xs font-display">
                {recentEntities.length > 0 ? (
                  <>
                    <Clock className="w-3 h-3 text-slate-500" /> Recentes
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-indigo-500" /> Entidades Sugeridas
                  </>
                )}
              </span>
            )}

            <span className="text-xs text-slate-500 hidden sm:inline font-mono">
              ↑↓ navegar · Enter selecionar
            </span>
          </div>

          {warning && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-amber-800 text-xs flex items-center gap-1.5 shrink-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{warning}</span>
            </div>
          )}

          {searchError && (
            <div className="px-4 py-2 bg-rose-50 border-b border-rose-100 text-rose-700 text-xs shrink-0">
              {searchError}
            </div>
          )}

          {/* Results List */}
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
            {displayedList.length === 0 && !isSearching ? (
              <div className="p-6 text-center space-y-1">
                <p className="text-xs font-semibold text-slate-700">
                  Nenhuma entidade encontrada para «{query}»
                </p>
                <p className="text-xs text-slate-500">
                  Experimente o nome do município (ex: «Porto», «Évora»), abreviatura (ex: «ULS Coimbra») ou o NIF de 9 dígitos.
                </p>
              </div>
            ) : (
              displayedList.map((entity, idx) => {
                const style =
                  CATEGORY_STYLE[entity.category] || CATEGORY_STYLE['Entidade Pública'];
                const Icon = style.icon;
                const isHighlighted = idx === highlightedIdx;
                const isCurrent = activeNif === entity.nif;

                return (
                  <button
                    key={entity.nif}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => choose(entity)}
                    className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isHighlighted ? 'bg-indigo-50/75' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`w-9 h-9 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-[13px] font-bold text-slate-900 truncate">
                            {entity.name}
                          </span>
                          {isCurrent && (
                            <span className="text-xs font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                              Atual
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-slate-500">
                          <span className="font-mono text-slate-600 font-medium">
                            NIF {entity.nif}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className={`font-semibold ${style.text}`}>
                            {entity.category}
                          </span>
                          {entity.district && (
                            <>
                              <span className="text-slate-300">·</span>
                              <span>{entity.district}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                      {query.trim().length >= 2 && (
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                            entity.matchScore >= 90
                              ? 'bg-emerald-50 text-emerald-700'
                              : entity.matchScore >= 70
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {entity.matchType === 'nif_exact'
                            ? 'NIF exato'
                            : `${entity.matchScore}%`}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 hidden sm:block max-w-[160px] truncate">
                        {entity.matchReason}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer hint: show featured when searching isn't active & recents exist */}
          {query.trim().length < 2 && recentEntities.length > 0 && featured.length > 0 && (
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-1.5 shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display mr-1">
                Populares:
              </span>
              {featured.slice(0, 5).map((f) => (
                <button
                  key={f.nif}
                  type="button"
                  onClick={() => choose(f)}
                  className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer truncate max-w-[165px]"
                >
                  {f.name.replace(/^Município de /i, '').replace(/^Unidade Local de Saúde de /i, 'ULS ')}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
