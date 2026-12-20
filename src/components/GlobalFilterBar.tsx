import React, { useState } from 'react';
import {
  AreaInvestimentoType,
  AREA_META,
  AREA_ORDER,
} from '../types';
import { formatEuro } from '../utils/contractClassifier';
import {
  Calendar,
  SlidersHorizontal,
  X,
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';

interface GlobalFilterBarProps {
  selectedArea: AreaInvestimentoType | 'Todas';
  onSelectArea: (a: AreaInvestimentoType | 'Todas') => void;
  areaCounts: Record<AreaInvestimentoType, number>;
  totalCountBeforeArea: number;
  filteredCount: number;
  filteredValue: number;
  startDate: string;
  endDate: string;
  onStartDateChange: (v: string) => void;
  onEndDateChange: (v: string) => void;
  procedimentos: string[];
  selectedProcedimento: string;
  onSelectProcedimento: (p: string) => void;
  tiposContrato: string[];
  selectedTipoContrato: string;
  onSelectTipoContrato: (t: string) => void;
  estados: string[];
  selectedEstado: string;
  onSelectEstado: (e: string) => void;
  regioes: string[];
  selectedRegiao: string;
  onSelectRegiao: (r: string) => void;
  hasActiveFilters: boolean;
  onResetAll: () => void;
}

export const GlobalFilterBar: React.FC<GlobalFilterBarProps> = ({
  selectedArea,
  onSelectArea,
  areaCounts,
  totalCountBeforeArea,
  filteredCount,
  filteredValue,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  procedimentos,
  selectedProcedimento,
  onSelectProcedimento,
  tiposContrato,
  selectedTipoContrato,
  onSelectTipoContrato,
  estados,
  selectedEstado,
  onSelectEstado,
  regioes,
  selectedRegiao,
  onSelectRegiao,
  hasActiveFilters,
  onResetAll,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Only show areas that actually have contracts (or the currently selected one) sorted by count desc
  const visibleAreas = AREA_ORDER.filter(
    (a) => (areaCounts[a] ?? 0) > 0 || selectedArea === a
  ).sort((a, b) => (areaCounts[b] ?? 0) - (areaCounts[a] ?? 0));

  const activeAdvancedCount = [
    selectedProcedimento !== 'Todos',
    selectedTipoContrato !== 'Todos',
    selectedEstado !== 'Todos',
    selectedRegiao !== 'Todas',
    Boolean(startDate),
    Boolean(endDate),
  ].filter(Boolean).length;

  return (
    <section
      aria-label="Segmentação por área de investimento e filtros"
      className="card-surface rounded-2xl p-4 sm:p-5 space-y-3.5 font-sans"
    >
      {/* Top Row: Investment Area Pills + Advanced Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 font-display">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Áreas de Investimento</span>
            </div>

            {/* Compact mobile controls */}
            <div className="flex lg:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  showAdvanced || activeAdvancedCount > 0
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Filtros</span>
                {activeAdvancedCount > 0 && (
                  <span className="bg-indigo-600 text-white text-xs font-mono w-4 h-4 rounded-full inline-flex items-center justify-center">
                    {activeAdvancedCount}
                  </span>
                )}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetAll}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200/70 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* No telemóvel as áreas ficam numa só linha deslizável, para não empurrar os totais para baixo */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar">
            <button
              type="button"
              onClick={() => onSelectArea('Todas')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                selectedArea === 'Todas'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <span>Todas</span>
              <span
                className={`text-xs font-mono px-1.5 rounded-full tabular-nums ${
                  selectedArea === 'Todas'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {totalCountBeforeArea}
              </span>
            </button>

            {visibleAreas.map((area) => {
              const meta = AREA_META[area];
              const isSelected = selectedArea === area;
              const count = areaCounts[area] ?? 0;

              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => onSelectArea(isSelected ? 'Todas' : area)}
                  title={meta.desc}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    isSelected
                      ? 'text-white border-transparent shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                  style={isSelected ? { backgroundColor: meta.color } : undefined}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isSelected ? '#ffffff' : meta.color }}
                  />
                  <span>{meta.shortLabel}</span>
                  <span
                    className={`text-xs font-mono px-1.5 rounded-full tabular-nums ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Advanced Toggle & Clear */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 pt-5">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              showAdvanced || activeAdvancedCount > 0
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/70'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
            {activeAdvancedCount > 0 && (
              <span className="bg-indigo-600 text-white text-xs font-mono w-4 h-4 rounded-full inline-flex items-center justify-center">
                {activeAdvancedCount}
              </span>
            )}
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5 opacity-70" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200/70 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Advanced Filters — Balanced 3-col / 6-col grid (zero orphaned inputs!) */}
      {showAdvanced && (
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-soft-in">
          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display block">
              Procedimento
            </span>
            <select
              value={selectedProcedimento}
              onChange={(e) => onSelectProcedimento(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            >
              <option value="Todos">Todos os procedimentos</option>
              {procedimentos.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display block">
              Natureza do Contrato
            </span>
            <select
              value={selectedTipoContrato}
              onChange={(e) => onSelectTipoContrato(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            >
              <option value="Todos">Todas as naturezas</option>
              {tiposContrato.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display block">
              Estado
            </span>
            <select
              value={selectedEstado}
              onChange={(e) => onSelectEstado(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            >
              <option value="Todos">Todos os estados</option>
              {estados.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display block">
              Local / Concelho de Execução
            </span>
            <select
              value={selectedRegiao}
              onChange={(e) => onSelectRegiao(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            >
              <option value="Todas">Todos os locais</option>
              {regioes.slice(0, 60).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Desde
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Até
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer"
            />
          </label>
        </div>
      )}

      {/* Active Segment Summary Strip */}
      {hasActiveFilters && (
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500">Segmento ativo:</span>
            {selectedArea !== 'Todas' && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-xs border ${AREA_META[selectedArea].lightBg} ${AREA_META[selectedArea].textColor} ${AREA_META[selectedArea].borderColor}`}
              >
                {selectedArea}
                <button
                  type="button"
                  onClick={() => onSelectArea('Todas')}
                  className="hover:opacity-70 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedProcedimento !== 'Todos' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-medium text-xs">
                {selectedProcedimento}
                <button
                  type="button"
                  onClick={() => onSelectProcedimento('Todos')}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedTipoContrato !== 'Todos' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 font-medium text-xs">
                {selectedTipoContrato}
                <button
                  type="button"
                  onClick={() => onSelectTipoContrato('Todos')}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedEstado !== 'Todos' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-medium text-xs">
                {selectedEstado}
                <button
                  type="button"
                  onClick={() => onSelectEstado('Todos')}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedRegiao !== 'Todas' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-medium text-xs">
                {selectedRegiao}
                <button
                  type="button"
                  onClick={() => onSelectRegiao('Todas')}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {(startDate || endDate) && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs">
                {startDate || '…'} → {endDate || '…'}
                <button
                  type="button"
                  onClick={() => {
                    onStartDateChange('');
                    onEndDateChange('');
                  }}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
          <div className="text-slate-600 font-mono text-xs tabular-nums">
            <strong className="text-slate-900">{filteredCount}</strong> contratos ·{' '}
            <strong className="text-indigo-700">{formatEuro(filteredValue)}</strong>
          </div>
        </div>
      )}
    </section>
  );
};
