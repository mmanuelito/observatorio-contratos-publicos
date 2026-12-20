import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import {
  DashboardStats,
  PublicContract,
  AreaInvestimentoType,
  AREA_META,
  AREA_ORDER,
} from '../types';
import { formatEuro, formatAxisEuro } from '../utils/contractClassifier';
import {
  Layers,
  ArrowUpRight,
  BarChart3,
  Calendar,
  TrendingUp,
  Plus,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

interface InvestmentAreaViewProps {
  stats: DashboardStats;
  contracts: PublicContract[];
  onExploreArea: (area: AreaInvestimentoType) => void;
  onInspectContract: (c: PublicContract) => void;
  currentYear: number;
  loadedYearsCount: number;
  loadingYears: number[];
  onLoadYear?: (year: number) => void;
  isCsvMode: boolean;
}

const PROC_COLORS = {
  'Ajuste Direto': '#e11d48',
  'Consulta Prévia': '#d97706',
  'Concurso Público': '#4f46e5',
  'Acordo-Quadro / Outros': '#0d9488',
};

export const InvestmentAreaView: React.FC<InvestmentAreaViewProps> = ({
  stats,
  contracts,
  onExploreArea,
  onInspectContract,
  currentYear,
  loadedYearsCount,
  loadingYears,
  onLoadYear,
  isCsvMode,
}) => {
  const [compareMetric, setCompareMetric] = useState<'valor' | 'count' | 'media'>('valor');
  const [focusedArea, setFocusedArea] = useState<AreaInvestimentoType | null>(null);

  const totalValue = stats.totalPrecoContratual;

  const activeAreaData = AREA_ORDER.map((area) => {
    const info = stats.despesaPorArea[area];
    return {
      area,
      shortLabel: AREA_META[area].shortLabel,
      color: AREA_META[area].color,
      desc: AREA_META[area].desc,
      valor: Number(info.value.toFixed(2)),
      count: info.count,
      media: info.count > 0 ? Number((info.value / info.count).toFixed(2)) : 0,
      pct: totalValue > 0 ? (info.value / totalValue) * 100 : 0,
    };
  })
    .filter((a) => a.count > 0)
    .sort((a, b) => b.valor - a.valor);

  const topArea = activeAreaData[0];

  // Top 5 areas for stacked monthly/annual charts
  const top5Areas = activeAreaData.slice(0, 5).map((a) => a.area);

  const monthlyStackedData = stats.evolucaoMensal.map((m) => {
    const row: Record<string, any> = { mes: m.mes };
    for (const a of top5Areas) {
      row[AREA_META[a].shortLabel] = Number((m.byArea[a] || 0).toFixed(2));
    }
    return row;
  });

  const annualStackedData = stats.evolucaoAnual.map((y) => {
    const row: Record<string, any> = { ano: y.ano, total: y.valor, count: y.count };
    for (const a of top5Areas) {
      row[AREA_META[a].shortLabel] = Number((y.byArea[a] || 0).toFixed(2));
    }
    return row;
  });

  const highlightArea = focusedArea && activeAreaData.some((a) => a.area === focusedArea)
    ? focusedArea
    : topArea?.area ?? null;

  const highlightContracts = highlightArea
    ? contracts
        .filter((c) => c.areaDespesa === highlightArea)
        .sort((a, b) => b.precoContratual - a.precoContratual)
        .slice(0, 6)
    : [];

  const SingleTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3.5 rounded-xl border border-slate-700/80 shadow-2xl text-xs font-sans max-w-[260px]">
          <p className="font-bold text-white mb-1 flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            {item.area}
          </p>
          <p className="text-slate-400 text-[11px] mb-2 leading-relaxed">{item.desc}</p>
          <div className="space-y-1 pt-2 border-t border-slate-800 font-mono tabular-nums">
            <p className="flex justify-between gap-4 text-emerald-400">
              <span className="text-slate-400 font-sans">Investimento:</span>
              <span className="font-bold">{formatEuro(item.valor)}</span>
            </p>
            <p className="flex justify-between gap-4 text-slate-200">
              <span className="text-slate-400 font-sans">Contratos:</span>
              <span className="font-semibold">{item.count}</span>
            </p>
            <p className="flex justify-between gap-4 text-indigo-300">
              <span className="text-slate-400 font-sans">Média:</span>
              <span className="font-semibold">{formatEuro(item.media)}</span>
            </p>
            <p className="flex justify-between gap-4 text-sky-300">
              <span className="text-slate-400 font-sans">Quota:</span>
              <span className="font-semibold">{item.pct.toFixed(1)}%</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const StackedTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const nonZero = payload.filter((p: any) => p.value > 0);
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-xl border border-slate-700/80 shadow-2xl text-xs font-sans max-w-[260px]">
          <p className="font-bold text-slate-100 mb-2 leading-snug">{label}</p>
          <div className="space-y-1 font-mono tabular-nums">
            {nonZero.map((entry: any) => (
              <div
                key={entry.dataKey}
                className="flex items-center justify-between gap-4"
              >
                <span className="flex items-center gap-1.5 text-slate-300 font-sans">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.dataKey}
                </span>
                <span className="font-semibold text-white">
                  {formatEuro(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* 1. Executive Strip */}
      <div className="bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/60 border border-indigo-200/60 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-700 font-display">
            <Layers className="w-4 h-4" />
            <span>Análise por Área de Investimento</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Classificação universal em até <strong>10 setores de investimento</strong> (baseada no objeto do contrato e CPV), adaptada automaticamente a Municípios, Hospitais/ULS, Universidades, Empresas Públicas e restantes entidades.
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0 font-mono tabular-nums text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-display font-bold block">
              Área Principal
            </span>
            <span className="font-bold text-slate-900">
              {topArea ? topArea.shortLabel : '—'}
            </span>
            <span className="text-[10px] text-indigo-700 font-semibold block">
              {topArea ? `${topArea.pct.toFixed(1)}% do total` : ''}
            </span>
          </div>
          <div className="h-9 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-display font-bold block">
              Áreas Ativas
            </span>
            <span className="font-bold text-slate-900 text-base">
              {stats.areasAtivas}
              <span className="text-xs text-slate-400 font-normal"> / 10</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Investment Area Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-3.5">
        {activeAreaData.map((item) => {
          const meta = AREA_META[item.area];
          const isFocused = highlightArea === item.area;

          return (
            <div
              key={item.area}
              onClick={() => setFocusedArea(item.area)}
              className={`card-surface rounded-2xl p-4 relative overflow-hidden cursor-pointer flex flex-col justify-between transition-all ${
                isFocused ? 'ring-2 ring-indigo-500/40 border-indigo-300' : ''
              }`}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: item.color }}
              />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h5 className="text-xs font-extrabold text-slate-900 font-display leading-snug">
                    {meta.shortLabel}
                  </h5>
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {item.count} {item.count === 1 ? 'contrato' : 'contratos'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExploreArea(item.area);
                  }}
                  title={`Abrir contratos de ${item.area}`}
                  className="p-1 rounded-lg text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-3">
                <p className="text-base font-extrabold text-slate-900 font-display tabular-nums leading-none">
                  {formatEuro(item.valor)}
                </p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(4, item.pct)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-1.5 tabular-nums">
                  <span>{item.pct.toFixed(1)}%</span>
                  <span>Méd. {formatEuro(item.media)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Comparison Bar + Procedures Mix per Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <BarChart3 className="w-4 h-4" />
                </span>
                Comparação entre Áreas
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Alterne entre investimento total, quantidade e valor médio
              </p>
            </div>

            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl shrink-0">
              {(
                [
                  ['valor', '€'],
                  ['count', 'N.º'],
                  ['media', 'Média'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCompareMetric(key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    compareMetric === key
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeAreaData}
                margin={{ top: 8, right: 12, left: 2, bottom: 26 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  stroke="#475569"
                  fontSize={10}
                  fontWeight={600}
                  tickLine={false}
                  axisLine={false}
                  angle={-25}
                  textAnchor="end"
                  height={52}
                  interval={0}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={compareMetric !== 'count'}
                  tickFormatter={compareMetric === 'count' ? (v) => String(v) : formatAxisEuro}
                  width={compareMetric === 'count' ? 36 : 54}
                />
                <Tooltip content={<SingleTooltip />} />
                <Bar
                  dataKey={compareMetric}
                  radius={[8, 8, 0, 0]}
                  maxBarSize={42}
                  onClick={(entry) => setFocusedArea(entry.area as AreaInvestimentoType)}
                  style={{ cursor: 'pointer' }}
                >
                  {activeAreaData.map((entry) => (
                    <Cell key={entry.area} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Procedures Mix by Area */}
        <div className="lg:col-span-6 card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="mb-5">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
              <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <ShieldCheck className="w-4 h-4" />
              </span>
              Procedimento por Área de Investimento
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Veja onde se concentram Ajustes Diretos vs. Concursos Públicos
            </p>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.areaPorProcedimento.slice(0, 8)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatAxisEuro}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  stroke="#475569"
                  fontSize={11}
                  fontWeight={500}
                  tickLine={false}
                  axisLine={false}
                  width={105}
                />
                <Tooltip content={<StackedTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '10px', paddingTop: '6px' }}
                />
                {(Object.keys(PROC_COLORS) as Array<keyof typeof PROC_COLORS>).map(
                  (procKey, idx, arr) => (
                    <Bar
                      key={procKey}
                      dataKey={procKey}
                      stackId="p"
                      fill={PROC_COLORS[procKey]}
                      barSize={18}
                      radius={idx === arr.length - 1 ? [0, 6, 6, 0] : [0, 0, 0, 0]}
                    />
                  )
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Multi-Year Comparison (or CTA to pull previous years!) */}
      {stats.evolucaoAnual.length >= 2 ? (
        <div className="card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="mb-5">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <TrendingUp className="w-4 h-4" />
              </span>
              Comparação Anual por Área de Investimento
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Evolução do investimento nas Top 5 áreas ao longo dos {stats.evolucaoAnual.length} anos carregados
            </p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={annualStackedData}
                margin={{ top: 8, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="ano"
                  stroke="#334155"
                  fontSize={12}
                  fontWeight={700}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatAxisEuro}
                  width={56}
                />
                <Tooltip content={<StackedTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
                {top5Areas.map((area, i) => (
                  <Bar
                    key={area}
                    dataKey={AREA_META[area].shortLabel}
                    stackId="yr"
                    fill={AREA_META[area].color}
                    maxBarSize={68}
                    radius={i === top5Areas.length - 1 ? [8, 8, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        !isCsvMode &&
        onLoadYear &&
        loadedYearsCount < 2 && (
          <div className="card-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 font-display">
                Quer comparar a evolução entre anos?
              </h4>
              <p className="text-xs text-slate-500">
                Puxe os dados de anos anteriores para desbloquear gráficos comparativos ano-a-ano por área de investimento.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {[currentYear - 1, currentYear - 2].map((yr) => {
                const isLoading = loadingYears.includes(yr);
                return (
                  <button
                    key={yr}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onLoadYear(yr)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold font-mono bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    Carregar {yr}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* 5. Monthly Evolution Stacked by Top 5 Areas */}
      {monthlyStackedData.length > 0 && (
        <div className="card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="mb-5">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
              <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                <Calendar className="w-4 h-4" />
              </span>
              Evolução Mensal por Top 5 Áreas de Investimento
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Composição mensal dos principais setores onde a entidade investe
            </p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyStackedData}
                margin={{ top: 8, right: 12, left: 2, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="mes"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={6}
                  minTickGap={24}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatAxisEuro}
                  width={54}
                />
                <Tooltip content={<StackedTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
                {top5Areas.map((area, i) => (
                  <Bar
                    key={area}
                    dataKey={AREA_META[area].shortLabel}
                    stackId="month"
                    fill={AREA_META[area].color}
                    maxBarSize={42}
                    radius={i === top5Areas.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 6. Spotlight Contracts for Selected Area */}
      {highlightArea && highlightContracts.length > 0 && (
        <div className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: AREA_META[highlightArea].color }}
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900 font-display">
                  Maiores Contratos — {highlightArea}
                </h4>
                <p className="text-xs text-slate-500">
                  Clique num cartão acima para mudar a área em destaque
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onExploreArea(highlightArea)}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer shrink-0"
            >
              Ver todos no Explorador
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200/70 rounded-xl overflow-hidden">
            {highlightContracts.map((c) => (
              <div
                key={c.id}
                onClick={() => onInspectContract(c)}
                className="p-3.5 sm:px-4 bg-white hover:bg-slate-50/90 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                    <span>{c.dataCelebracao || c.dataPublicacao || '—'}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-sans text-slate-500">{c.procedimento}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-snug line-clamp-2">
                    {c.objeto}
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0 font-mono tabular-nums">
                  <span className="text-sm font-bold text-slate-900">
                    {formatEuro(c.precoContratual)}
                  </span>
                  <span className="text-[10px] text-slate-400 block truncate max-w-[190px]">
                    {c.adjudicataria.replace(/\(\d+\)/, '').trim()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
