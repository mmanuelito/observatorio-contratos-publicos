import React, { useState } from 'react';
import { LoadedYearBucket } from '../types';
import { Calendar, Plus, Loader2, Check, X, AlertTriangle } from 'lucide-react';

interface YearLoaderBarProps {
  currentYear: number;
  loadedYears: Record<number, LoadedYearBucket>;
  loadingYears: number[];
  selectedYearFilter: string; // 'Todos' or '2026'
  onSelectYearFilter: (yr: string) => void;
  onLoadYear: (year: number) => void;
  onRemoveYear: (year: number) => void;
  onContinueYear: (year: number) => void;
  isCsvMode: boolean;
}

export const YearLoaderBar: React.FC<YearLoaderBarProps> = ({
  currentYear,
  loadedYears,
  loadingYears,
  selectedYearFilter,
  onSelectYearFilter,
  onLoadYear,
  onRemoveYear,
  onContinueYear,
  isCsvMode,
}) => {
  const [olderYear, setOlderYear] = useState<string>('');

  if (isCsvMode) return null;

  const loadedList = (Object.values(loadedYears) as LoadedYearBucket[]).sort(
    (a, b) => b.year - a.year
  );

  // Suggest up to 5 previous years relative to currentYear
  const quickPrevYears = [
    currentYear - 1,
    currentYear - 2,
    currentYear - 3,
    currentYear - 4,
    currentYear - 5,
  ].filter((y) => y >= 2012 && !loadedYears[y]);

  const olderOptions: number[] = [];
  for (let y = currentYear - 1; y >= 2012; y--) {
    if (!loadedYears[y]) olderOptions.push(y);
  }

  // Anos ainda incompletos: ou estão a carregar o resto em segundo plano, ou pararam a meio
  const fillingBuckets = loadedList.filter(
    (b) => b.isTruncated && loadingYears.includes(b.year)
  );
  const stalledBuckets = loadedList.filter(
    (b) => b.isTruncated && !loadingYears.includes(b.year)
  );
  const fmt = (n: number) => n.toLocaleString('pt-PT');

  return (
    <div className="card-surface rounded-2xl px-4 py-3.5 sm:px-5 space-y-3 font-sans">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Loaded Years (click to view specific year or all loaded) */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 font-display shrink-0">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            <span>Anos carregados</span>
          </span>

          {loadedList.length > 1 && (
            <button
              type="button"
              onClick={() => onSelectYearFilter('Todos')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                selectedYearFilter === 'Todos'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>Todos ({loadedList.length})</span>
            </button>
          )}

          {loadedList.map((bucket) => {
            const isSelected = selectedYearFilter === String(bucket.year);
            const isCurrent = bucket.year === currentYear;

            return (
              <div
                key={bucket.year}
                className={`inline-flex items-center rounded-full border text-xs font-semibold transition-all overflow-hidden ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-indigo-50/70 text-indigo-800 border-indigo-200/80 hover:bg-indigo-100/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onSelectYearFilter(
                      isSelected && loadedList.length > 1
                        ? 'Todos'
                        : String(bucket.year)
                    )
                  }
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 cursor-pointer"
                  title={
                    bucket.isTruncated
                      ? `${bucket.contracts.length} de ${bucket.totalRemote} contratos de ${bucket.year} carregados (total parcial)`
                      : `${bucket.contracts.length} contratos carregados em ${bucket.year}`
                  }
                >
                  {bucket.isTruncated && loadingYears.includes(bucket.year) ? (
                    <Loader2 className="w-3 h-3 shrink-0 animate-spin" />
                  ) : (
                    <Check className="w-3 h-3 shrink-0" />
                  )}
                  <span className="font-mono">{bucket.year}</span>
                  {isCurrent && (
                    <span
                      className={`text-xs uppercase font-bold px-1 rounded ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-indigo-200/70 text-indigo-800'
                      }`}
                    >
                      Atual
                    </span>
                  )}
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isSelected ? 'text-indigo-100' : 'text-indigo-600/80'
                    }`}
                  >
                    {bucket.contracts.length}
                    {bucket.isTruncated ? `/${bucket.totalRemote}` : ''}
                  </span>
                </button>
                {loadedList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveYear(bucket.year)}
                    className={`pr-2 pl-0.5 py-1 cursor-pointer ${
                      isSelected
                        ? 'text-indigo-200 hover:text-white'
                        : 'text-indigo-400 hover:text-rose-600'
                    }`}
                    title={`Remover ano ${bucket.year}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Quick buttons to pull previous years */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar sm:shrink-0">
          <span className="text-xs font-medium text-slate-500 mr-0.5 shrink-0 whitespace-nowrap">
            Puxar anteriores:
          </span>

          {quickPrevYears.map((yr) => {
            const isLoading = loadingYears.includes(yr);
            return (
              <button
                key={yr}
                type="button"
                disabled={isLoading}
                onClick={() => onLoadYear(yr)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-mono bg-white text-slate-600 border border-dashed border-slate-300 hover:border-indigo-400 hover:text-indigo-700 hover:bg-indigo-50/50 disabled:opacity-60 transition-all cursor-pointer shrink-0"
                title={`Carregar contratos de ${yr}`}
              >
                {isLoading ? (
                  <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />
                ) : (
                  <Plus className="w-3 h-3 text-slate-500" />
                )}
                <span>{yr}</span>
              </button>
            );
          })}

          {olderOptions.length > 0 && (
            <select
              value={olderYear}
              onChange={(e) => {
                const v = e.target.value;
                if (v) {
                  onLoadYear(Number(v));
                  setOlderYear('');
                }
              }}
              aria-label="Selecionar outro ano anterior"
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-600 hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shrink-0"
            >
              <option value="">Outro ano…</option>
              {olderOptions.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Progresso: os restantes contratos do ano continuam a chegar em segundo plano */}
      {fillingBuckets.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-2 text-xs text-indigo-800 bg-indigo-50/80 border border-indigo-200/70 rounded-xl px-3 py-2"
        >
          <Loader2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5 animate-spin" />
          <span>
            A carregar os restantes contratos —{' '}
            {fillingBuckets
              .map((b) => `${b.year}: ${fmt(b.contracts.length)} de ${fmt(b.totalRemote)}`)
              .join(' · ')}
            . Os totais são parciais até terminar.
          </span>
        </div>
      )}

      {/* Anos que ficaram incompletos (entidades muito grandes ou falha a meio) */}
      {stalledBuckets.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-amber-800 bg-amber-50/90 border border-amber-200/70 rounded-xl px-3 py-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Totais parciais —{' '}
              {stalledBuckets
                .map(
                  (b) =>
                    `${b.year}: ${fmt(b.contracts.length)} de ${fmt(b.totalRemote)} contratos (os mais recentes)`
                )
                .join(' · ')}
              .
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {stalledBuckets.map((b) => (
              <button
                key={b.year}
                type="button"
                onClick={() => onContinueYear(b.year)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Carregar o resto de {b.year}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
