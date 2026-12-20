import React from 'react';
import { DashboardStats, PublicContract, AREA_META } from '../types';
import { formatEuro } from '../utils/contractClassifier';
import {
  ShieldCheck,
  ShieldAlert,
  Award,
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  Layers,
} from 'lucide-react';

interface RecommendationsProps {
  stats: DashboardStats;
  contracts: PublicContract[];
  onInspectContract?: (c: PublicContract) => void;
}

export const Recommendations: React.FC<RecommendationsProps> = ({
  stats,
  contracts,
  onInspectContract,
}) => {
  const totalValue = stats.totalPrecoContratual;
  const totalCount = stats.totalContratos;

  const directAwards = contracts.filter(
    (c) =>
      c.procedimento.toLowerCase().includes('ajuste direto') ||
      c.procedimento.toLowerCase().includes('ajuste directo')
  );
  const directCount = directAwards.length;
  const directValue = directAwards.reduce((acc, c) => acc + c.precoContratual, 0);
  const directCountPct = totalCount > 0 ? (directCount / totalCount) * 100 : 0;
  const directValuePct = totalValue > 0 ? (directValue / totalValue) * 100 : 0;

  // Area with highest Ajustes Diretos volume
  const directByArea: Record<string, number> = {};
  directAwards.forEach((c) => {
    directByArea[c.areaDespesa] = (directByArea[c.areaDespesa] || 0) + c.precoContratual;
  });
  const topDirectAreaEntry = Object.entries(directByArea).sort((a, b) => b[1] - a[1])[0];

  const topDirectAwards = [...directAwards]
    .sort((a, b) => b.precoContratual - a.precoContratual)
    .slice(0, 6);

  const topSupplier = stats.principaisAdjudicatarias[0];
  const supplierPct =
    topSupplier && totalValue > 0 ? (topSupplier.valorTotal / totalValue) * 100 : 0;

  const completedWithActualPrice = contracts.filter(
    (c) => c.precoEfetivo > 0 && c.precoContratual > 0
  );
  const totalContractualCompleted = completedWithActualPrice.reduce(
    (acc, c) => acc + c.precoContratual,
    0
  );
  const totalEffectiveCompleted = completedWithActualPrice.reduce(
    (acc, c) => acc + c.precoEfetivo,
    0
  );
  const savings = totalContractualCompleted - totalEffectiveCompleted;
  const savingsPct =
    totalContractualCompleted > 0 ? (savings / totalContractualCompleted) * 100 : 0;

  const multiannual = contracts.filter((c) => {
    const daysStr = c.prazoExecucao.toLowerCase();
    if (daysStr.includes('ano') || daysStr.includes('meses')) return true;
    const match = daysStr.match(/(\d+)\s*dia/);
    if (match) return parseInt(match[1], 10) > 365;
    return false;
  });
  const hasDurationData = contracts.some((c) => Boolean(c.prazoExecucao));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
          <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <ShieldCheck className="w-4 h-4" />
          </span>
          Auditoria e Conformidade (CCP)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Indicadores de transparência, concorrência e concentração calculados sobre os contratos carregados
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Ajustes Diretos */}
        <div className="card-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-display">
                Modalidades de Contratação
              </span>
              {directCountPct > 70 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200/70 px-2.5 py-0.5 rounded-full">
                  <ShieldAlert className="w-3 h-3" /> Risco Elevado
                </span>
              ) : directCountPct > 40 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" /> Atenção
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" /> Saudável
                </span>
              )}
            </div>

            <h4 className="text-base font-extrabold text-slate-900 tracking-tight font-display mb-2">
              Concentração de Ajustes Diretos
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Ajustes diretos simplificam procedimentos mas reduzem a concorrência. Monitorize a proporção em número e volume face a Consultas Prévias e Concursos Públicos.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                  Por Quantidade
                </span>
                <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1 block">
                  {directCountPct.toFixed(1)}%
                </span>
                <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full ${
                      directCountPct > 70
                        ? 'bg-rose-500'
                        : directCountPct > 40
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, directCountPct)}%` }}
                  />
                </div>
                <span className="text-slate-500 block text-[10px] mt-1.5 font-mono">
                  {directCount} de {totalCount} contratos
                </span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                  Por Volume (€)
                </span>
                <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-1 block">
                  {directValuePct.toFixed(1)}%
                </span>
                <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${Math.min(100, directValuePct)}%` }}
                  />
                </div>
                <span className="text-slate-500 block text-[10px] mt-1.5 font-mono tabular-nums">
                  {formatEuro(directValue)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            {topDirectAreaEntry ? (
              <>
                <strong className="text-slate-800">Principal área em ajuste direto:</strong>{' '}
                {topDirectAreaEntry[0]} ({formatEuro(topDirectAreaEntry[1])}).
              </>
            ) : (
              <span>Sem ajustes diretos registados neste segmento.</span>
            )}
          </div>
        </div>

        {/* Card 2: Supplier Concentration */}
        <div className="card-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-display">
                Dependência de Mercado
              </span>
              {supplierPct > 35 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200/70 px-2.5 py-0.5 rounded-full">
                  <ShieldAlert className="w-3 h-3" /> Alta Concentração
                </span>
              ) : supplierPct > 15 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" /> Moderada
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" /> Diversificada
                </span>
              )}
            </div>

            <h4 className="text-base font-extrabold text-slate-900 tracking-tight font-display mb-2">
              Concentração de Adjudicações
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              O Art. 113.º do CCP estabelece limites trienais cumulativos para ajustes diretos ao mesmo fornecedor. Identificados{' '}
              <strong className="text-slate-800">{stats.fornecedoresUnicos}</strong> fornecedores únicos.
            </p>

            {topSupplier ? (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Principal Fornecedor
                    </span>
                    <span
                      className="text-sm font-bold text-slate-900 block truncate mt-0.5"
                      title={topSupplier.nome}
                    >
                      {topSupplier.nome}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      NIF: {topSupplier.nif || 'N/D'} · {topSupplier.quantidade}{' '}
                      {topSupplier.quantidade === 1 ? 'contrato' : 'contratos'}
                    </span>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <span className="text-sm font-extrabold text-slate-900 block">
                      {formatEuro(topSupplier.valorTotal)}
                    </span>
                    <span className="text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full font-bold inline-block mt-1">
                      {supplierPct.toFixed(1)}% do total
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      supplierPct > 35
                        ? 'bg-rose-500'
                        : supplierPct > 15
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, supplierPct)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl p-4 text-center text-slate-400 text-xs">
                Sem fornecedores identificados.
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Recomendação:</strong>{' '}
            {supplierPct > 20
              ? 'Verifique os limites trienais previstos no Artigo 113.º do CCP junto deste fornecedor.'
              : 'Boa dispersão do ecossistema de fornecedores, sem dependência excessiva.'}
          </div>
        </div>

        {/* Card 3: Budget Efficiency */}
        <div className="card-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-display">
                Eficiência Financeira
              </span>
              {completedWithActualPrice.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" /> Sob consulta
                </span>
              ) : savings > 0 ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                  <TrendingDown className="w-3 h-3" /> Poupança
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200/70 px-2.5 py-0.5 rounded-full">
                  <ShieldAlert className="w-3 h-3" /> Desvio
                </span>
              )}
            </div>

            <h4 className="text-base font-extrabold text-slate-900 tracking-tight font-display mb-2">
              Preço Contratual vs. Preço Efetivo
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              {completedWithActualPrice.length > 0
                ? 'Compara o valor contratado inicialmente com o preço efetivamente pago nos contratos encerrados.'
                : 'A listagem resumida da API Aberta não inclui o preço efetivo de fecho. Abra qualquer contrato no Explorador para consultar preço base e preço efetivo oficial.'}
            </p>

            {completedWithActualPrice.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-sans">
                    {savings >= 0 ? 'Poupança Total' : 'Desvio Total'}
                  </span>
                  <span
                    className={`text-lg font-extrabold block mt-1 ${
                      savings >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {formatEuro(Math.abs(savings))}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-sans">
                    Taxa Relativa
                  </span>
                  <span
                    className={`text-lg font-extrabold block mt-1 ${
                      savings >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {savingsPct.toFixed(2)}%
                  </span>
                  <span className="text-slate-500 block text-[10px] mt-1 font-sans">
                    {completedWithActualPrice.length} contratos fechados
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200 text-xs text-slate-500">
                Para análise agregada de desvios, também pode carregar um ficheiro CSV exportado diretamente do Portal BASE.
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Nota:</strong>{' '}
            O detalhe individual de cada contrato no Explorador consulta automaticamente o Portal BASE (preço base, poupança de adjudicação e concorrentes).
          </div>
        </div>

        {/* Card 4: Investment Diversification */}
        <div className="card-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-display">
                Carteira de Investimento
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-0.5 rounded-full">
                <Award className="w-3 h-3" /> {hasDurationData ? 'Prazos' : 'Diversificação'}
              </span>
            </div>

            <h4 className="text-base font-extrabold text-slate-900 tracking-tight font-display mb-2">
              {hasDurationData
                ? 'Contratos Plurianuais (> 365 dias)'
                : 'Concentração por Área de Investimento'}
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              {hasDurationData
                ? 'Mede a proporção de contratos com prazo superior a 1 ano, indicador de planeamento financeiro consolidado.'
                : 'Mede o peso da principal área de investimento face ao volume global da entidade analisada.'}
            </p>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2.5">
              {hasDurationData ? (
                <>
                  <div className="flex items-center justify-between font-mono tabular-nums">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-sans">
                        Plurianuais
                      </span>
                      <span className="text-xl font-extrabold text-slate-900">
                        {multiannual.length}
                      </span>
                    </div>
                    <span className="text-base font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200/60 px-3 py-1 rounded-xl">
                      {totalCount > 0 ? ((multiannual.length / totalCount) * 100).toFixed(1) : '0.0'}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{
                        width: `${Math.min(
                          100,
                          totalCount > 0 ? (multiannual.length / totalCount) * 100 : 0
                        )}%`,
                      }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between font-mono tabular-nums">
                    <div className="min-w-0 pr-2">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider font-sans">
                        Principal Área ({stats.areasAtivas}/10 ativas)
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 truncate block mt-0.5 font-sans">
                        {stats.topAreas[0] || '—'}
                      </span>
                    </div>
                    <span className="text-base font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200/60 px-3 py-1 rounded-xl shrink-0">
                      {stats.indiceConcentracaoAreas.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.min(100, stats.indiceConcentracaoAreas)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Insight:</strong>{' '}
            {stats.indiceConcentracaoAreas > 60
              ? 'Elevada concentração numa só área de despesa — típico de entidades especializadas (ex.: saúde/infraestruturas).'
              : 'Investimento bem distribuído entre múltiplas áreas estratégicas.'}
          </div>
        </div>
      </div>

      {/* Top 6 Ajustes Diretos */}
      {topDirectAwards.length > 0 && (
        <div className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Maiores Ajustes Diretos neste Segmento
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Clique num contrato para abrir o detalhe oficial completo do Portal BASE
            </p>
          </div>
          <div className="divide-y divide-slate-100 border border-slate-200/70 rounded-xl overflow-hidden">
            {topDirectAwards.map((c) => {
              const meta = AREA_META[c.areaDespesa];
              return (
                <div
                  key={c.id}
                  onClick={() => onInspectContract?.(c)}
                  className="p-3.5 sm:px-4 bg-white hover:bg-slate-50/90 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.lightBg} ${meta.textColor} ${meta.borderColor}`}
                      >
                        <Layers className="w-2.5 h-2.5" />
                        {meta.shortLabel}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {c.dataCelebracao || c.dataPublicacao || '—'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 leading-snug line-clamp-1">
                      {c.objeto}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {c.adjudicataria.replace(/\(\d+\)/, '').trim()}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-sm shrink-0 tabular-nums">
                    {formatEuro(c.precoContratual)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
