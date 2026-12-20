import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  DashboardStats,
  AreaInvestimentoType,
  AREA_META,
  AREA_ORDER,
} from '../types';
import { formatEuro, formatAxisEuro } from '../utils/contractClassifier';
import {
  TrendingUp,
  PieChart as PieChartIcon,
  Building2,
  Layers,
  Filter,
  BarChart2,
} from 'lucide-react';

interface ExpenseChartsProps {
  stats: DashboardStats;
  onSelectArea?: (area: AreaInvestimentoType) => void;
  onSelectProcedimento?: (proc: string) => void;
}

const PROC_PALETTE = [
  '#4f46e5',
  '#0d9488',
  '#d97706',
  '#e11d48',
  '#7c3aed',
  '#0284c7',
  '#64748b',
];

export const ExpenseCharts: React.FC<ExpenseChartsProps> = ({
  stats,
  onSelectArea,
  onSelectProcedimento,
}) => {
  const [monthlyMetric, setMonthlyMetric] = useState<'valor' | 'count'>('valor');

  const totalValue = stats.totalPrecoContratual;

  // 1. Investment Area Data (sorted by value desc)
  const areaData = AREA_ORDER.map((area) => ({
    area,
    name: area,
    shortLabel: AREA_META[area].shortLabel,
    color: AREA_META[area].color,
    valor: Number(stats.despesaPorArea[area].value.toFixed(2)),
    count: stats.despesaPorArea[area].count,
    pct: totalValue > 0 ? (stats.despesaPorArea[area].value / totalValue) * 100 : 0,
  }))
    .filter((a) => a.count > 0)
    .sort((a, b) => b.valor - a.valor);

  // 2. Procedimento data
  const procedimentoData = (
    Object.entries(stats.procedimentosStats) as Array<
      [string, { count: number; value: number }]
    >
  )
    .map(([name, val]) => ({
      name,
      valor: Number(val.value.toFixed(2)),
      count: val.count,
      pct: totalValue > 0 ? (val.value / totalValue) * 100 : 0,
    }))
    .sort((a, b) => b.valor - a.valor);

  // 3. Monthly averages
  const avgMonthlyVal =
    stats.evolucaoMensal.length > 0
      ? stats.evolucaoMensal.reduce((acc, m) => acc + m.valor, 0) /
        stats.evolucaoMensal.length
      : 0;
  const avgMonthlyCount =
    stats.evolucaoMensal.length > 0
      ? stats.evolucaoMensal.reduce((acc, m) => acc + m.count, 0) /
        stats.evolucaoMensal.length
      : 0;

  // 4. Value brackets histogram
  const faixasData = stats.faixasValor.map((f) => ({
    ...f,
    pct: stats.totalContratos > 0 ? (f.count / stats.totalContratos) * 100 : 0,
  }));

  const maxSupplierValue = stats.principaisAdjudicatarias[0]?.valorTotal || 1;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      const pct =
        p.pct !== undefined
          ? p.pct
          : totalValue > 0 && p.valor !== undefined
          ? (p.valor / totalValue) * 100
          : undefined;
      return (
        <div className="bg-slate-900/95 text-white px-3.5 py-2.5 rounded-xl border border-slate-700/80 shadow-2xl backdrop-blur-md text-xs font-sans max-w-[260px]">
          <p className="font-semibold text-slate-100 mb-1.5 leading-snug">
            {p.name || p.faixa || label}
          </p>
          <div className="space-y-1 font-mono tabular-nums">
            {(p.valor !== undefined || p.value !== undefined) && (
              <p className="flex justify-between gap-4 text-emerald-400">
                <span className="text-slate-400 font-sans">Valor:</span>
                <span className="font-bold">
                  {formatEuro(p.valor ?? p.value ?? 0)}
                </span>
              </p>
            )}
            {p.count !== undefined && (
              <p className="flex justify-between gap-4 text-slate-200">
                <span className="text-slate-400 font-sans">Contratos:</span>
                <span className="font-semibold">{p.count}</span>
              </p>
            )}
            {pct !== undefined && (
              <p className="flex justify-between gap-4 text-sky-300 pt-1 border-t border-slate-800">
                <span className="text-slate-400 font-sans">Quota:</span>
                <span className="font-semibold">{pct.toFixed(1)}%</span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Monthly Evolution (8 cols) + Investment Areas Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. Monthly Evolution — explicit fixed height (NO flex-1!) to prevent collapse */}
        <div className="lg:col-span-8 card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <TrendingUp className="w-4 h-4" />
                </span>
                Evolução Mensal da Despesa
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                <span>
                  {monthlyMetric === 'valor'
                    ? `Linha tracejada = média mensal (${formatEuro(avgMonthlyVal)})`
                    : `Linha tracejada = média mensal (${avgMonthlyCount.toFixed(1)} contratos)`}
                </span>
              </p>
            </div>

            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setMonthlyMetric('valor')}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  monthlyMetric === 'valor'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Valor (€)
              </button>
              <button
                type="button"
                onClick={() => setMonthlyMetric('count')}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  monthlyMetric === 'count'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                N.º Contratos
              </button>
            </div>
          </div>

          <div className="h-[300px] w-full">
            {stats.evolucaoMensal.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                Sem datas registadas para apresentar a evolução mensal.
              </div>
            ) : monthlyMetric === 'valor' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.evolucaoMensal}
                  margin={{ top: 10, right: 14, left: 2, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="areaIndigoGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="mes"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={6}
                    minTickGap={26}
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
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine
                    y={avgMonthlyVal}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    strokeOpacity={0.75}
                  />
                  <Area
                    type="monotone"
                    dataKey="valor"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaIndigoGrad)"
                    activeDot={{ r: 5, fill: '#4f46e5', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.evolucaoMensal}
                  margin={{ top: 10, right: 14, left: 2, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="mes"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={6}
                    minTickGap={26}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={36}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine
                    y={avgMonthlyCount}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    strokeOpacity={0.75}
                  />
                  <Bar
                    dataKey="count"
                    fill="#0d9488"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 2. Top Investment Areas Donut */}
        <div className="lg:col-span-4 card-surface rounded-2xl p-5 sm:p-6 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                    <Layers className="w-4 h-4" />
                  </span>
                  Áreas de Investimento
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Distribuição global por setor
                </p>
              </div>
              {onSelectArea && (
                <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 pt-1">
                  <Filter className="w-3 h-3" /> Clicável
                </span>
              )}
            </div>

            <div className="h-[190px] w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={areaData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={2.5}
                    dataKey="valor"
                    strokeWidth={0}
                    onClick={(entry: any) =>
                      onSelectArea?.((entry?.area ?? entry?.payload?.area) as AreaInvestimentoType)
                    }
                    style={{ cursor: onSelectArea ? 'pointer' : 'default' }}
                  >
                    {areaData.map((entry) => (
                      <Cell key={entry.area} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-2xl font-extrabold text-slate-900 font-display tabular-nums leading-none">
                  {areaData.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                  Áreas
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1 mt-2">
            {areaData.slice(0, 5).map((item) => (
              <button
                key={item.area}
                type="button"
                onClick={() => onSelectArea?.(item.area)}
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-50 transition-colors text-xs cursor-pointer text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-semibold text-slate-700 truncate">
                    {item.shortLabel}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    ({item.count})
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900 shrink-0 tabular-nums">
                  {item.pct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Investment Ranking Bars (7 cols) + Procedures Donut (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                <span className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
                  <BarChart2 className="w-4 h-4" />
                </span>
                Ranking de Investimento por Área
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Clique numa barra para filtrar todo o painel por essa área
              </p>
            </div>
          </div>

          {areaData.length === 0 ? (
            <div className="h-[240px] flex items-center justify-center text-slate-400 text-sm">
              Sem dados classificados.
            </div>
          ) : (
            <div className="space-y-3">
              {areaData.map((item) => {
                const maxVal = areaData[0]?.valor || 1;
                const widthPct = Math.max(2, (item.valor / maxVal) * 100);

                return (
                  <button
                    key={item.area}
                    type="button"
                    onClick={() => onSelectArea?.(item.area)}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-semibold text-slate-700 group-hover:text-indigo-700 transition-colors truncate">
                          {item.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0 hidden sm:inline">
                          {item.count} {item.count === 1 ? 'contrato' : 'contratos'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 shrink-0 font-mono tabular-nums">
                        <span className="text-[10px] text-slate-400">
                          {item.pct.toFixed(1)}%
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatEuro(item.valor)}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 group-hover:opacity-85"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Procedures Donut */}
        <div className="lg:col-span-5 card-surface rounded-2xl p-5 sm:p-6 min-w-0 flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                <span className="p-1.5 rounded-lg bg-violet-50 text-violet-600">
                  <PieChartIcon className="w-4 h-4" />
                </span>
                Tipos de Procedimento
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Peso financeiro por modalidade legal (CCP)
              </p>
            </div>

            <div className="h-[190px] w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={procedimentoData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={2.5}
                    dataKey="valor"
                    strokeWidth={0}
                    onClick={(entry) => onSelectProcedimento?.(entry.name)}
                    style={{ cursor: onSelectProcedimento ? 'pointer' : 'default' }}
                  >
                    {procedimentoData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={PROC_PALETTE[idx % PROC_PALETTE.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-slate-900 font-display tabular-nums leading-none">
                  {procedimentoData.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                  Modalidades
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 mt-2">
            {procedimentoData.slice(0, 5).map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelectProcedimento?.(item.name)}
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-50 transition-colors text-xs cursor-pointer text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: PROC_PALETTE[idx % PROC_PALETTE.length],
                    }}
                  />
                  <span className="text-slate-700 font-medium truncate" title={item.name}>
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                  <span className="text-[10px] text-slate-400">
                    {item.count}× · {item.pct.toFixed(0)}%
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatEuro(item.valor)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Top 8 Suppliers (7 cols) + Value Brackets Histogram (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="mb-5">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
              <span className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                <Building2 className="w-4 h-4" />
              </span>
              Principais Adjudicatárias (Top 8)
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Fornecedores com maior volume financeiro acumulado neste segmento
            </p>
          </div>

          {stats.principaisAdjudicatarias.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
              Sem fornecedores identificados.
            </div>
          ) : (
            <div className="space-y-3">
              {stats.principaisAdjudicatarias.map((sup, idx) => {
                const widthPct = Math.max(3, (sup.valorTotal / maxSupplierValue) * 100);
                const sharePct = totalValue > 0 ? (sup.valorTotal / totalValue) * 100 : 0;

                return (
                  <div key={sup.nif || sup.nome} className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold font-mono shrink-0 ${
                        idx === 0
                          ? 'bg-indigo-600 text-white'
                          : idx === 1
                          ? 'bg-indigo-100 text-indigo-700'
                          : idx === 2
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span
                            className="text-xs font-semibold text-slate-800 truncate"
                            title={sup.nome}
                          >
                            {sup.nome}
                          </span>
                          {sup.nif && (
                            <span className="text-[10px] font-mono text-slate-400 hidden sm:inline shrink-0">
                              {sup.nif}
                            </span>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2 shrink-0 font-mono tabular-nums text-xs">
                          <span className="text-[10px] text-slate-400">
                            {sup.quantidade}× · {sharePct.toFixed(1)}%
                          </span>
                          <span className="font-bold text-slate-900">
                            {formatEuro(sup.valorTotal)}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: idx === 0 ? '#4f46e5' : '#0ea5e9',
                            opacity: idx === 0 ? 1 : Math.max(0.42, 0.9 - idx * 0.07),
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Value Brackets Histogram (universal & awesome for procurement analysis!) */}
        <div className="lg:col-span-5 card-surface rounded-2xl p-5 sm:p-6 min-w-0 flex flex-col justify-between gap-4">
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <BarChart2 className="w-4 h-4" />
                </span>
                Escala dos Contratos
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribuição do número de contratos por escalão de preço
              </p>
            </div>

            <div className="h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={faixasData}
                  margin={{ top: 8, right: 8, left: -8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="faixa"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={36}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {faixasData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={['#94a3b8', '#0ea5e9', '#4f46e5', '#7c3aed', '#e11d48'][idx]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400 block">
                Mediana
              </span>
              <span className="text-sm font-extrabold text-slate-900">
                {formatEuro(stats.medianaValorContrato)}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400 block">
                Média
              </span>
              <span className="text-sm font-extrabold text-indigo-700">
                {formatEuro(stats.mediaValorContrato)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
