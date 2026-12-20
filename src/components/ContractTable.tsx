import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  PublicContract,
  ContractDetail,
  AREA_META,
  AREA_ORDER,
} from '../types';
import { formatEuro, parseDateStr } from '../utils/contractClassifier';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Download,
  FileText,
  RotateCcw,
  Loader2,
  Leaf,
  Users,
  Layers,
  MapPin,
} from 'lucide-react';

interface ContractTableProps {
  contracts: PublicContract[];
  entityName?: string;
  initialSelectedContract?: PublicContract | null;
  onClearInitialSelected?: () => void;
}

type SortField =
  | 'objeto'
  | 'adjudicataria'
  | 'precoContratual'
  | 'dataCelebracao'
  | 'areaDespesa';
type SortOrder = 'asc' | 'desc';

function csvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export const ContractTable: React.FC<ContractTableProps> = ({
  contracts,
  entityName,
  initialSelectedContract,
  onClearInitialSelected,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [localArea, setLocalArea] = useState('Todos');
  const [localProc, setLocalProc] = useState('Todos');
  const [localState, setLocalState] = useState('Todos');

  const [sortField, setSortField] = useState<SortField>('precoContratual');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [selectedContract, setSelectedContract] = useState<PublicContract | null>(
    initialSelectedContract ?? null
  );
  const [detailData, setDetailData] = useState<ContractDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    if (initialSelectedContract) {
      setSelectedContract(initialSelectedContract);
    }
  }, [initialSelectedContract]);

  // Lazy-fetch official Portal BASE contract details (CPV, preço base, concorrentes, prazo, fundamentação)
  useEffect(() => {
    if (!selectedContract) {
      setDetailData(null);
      return;
    }

    // Only query API for numeric Portal BASE IDs
    if (!/^\d+$/.test(selectedContract.id)) {
      setDetailData(null);
      setIsLoadingDetail(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDetail(true);
    setDetailData(null);

    fetch(`/api/base-gov/contract/${selectedContract.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setDetailData(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedContract]);

  // Lock background scroll and support Escape key while modal is open
  useEffect(() => {
    if (!selectedContract) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedContract]);

  const closeModal = () => {
    setSelectedContract(null);
    setDetailData(null);
    onClearInitialSelected?.();
  };

  const areas = useMemo(
    () =>
      AREA_ORDER.filter((a) => contracts.some((c) => c.areaDespesa === a)),
    [contracts]
  );

  const procedimentos = useMemo(
    () =>
      Array.from(
        new Set<string>(contracts.map((c) => c.procedimento).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'pt')),
    [contracts]
  );

  const estados = useMemo(
    () =>
      Array.from(new Set<string>(contracts.map((c) => c.estado || 'Ativo'))).sort(),
    [contracts]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  const filteredContracts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return contracts.filter((c) => {
      const matchSearch =
        !q ||
        c.objeto.toLowerCase().includes(q) ||
        c.adjudicataria.toLowerCase().includes(q) ||
        c.cpv.toLowerCase().includes(q) ||
        c.cpvDesignacao.toLowerCase().includes(q) ||
        c.procedimento.toLowerCase().includes(q) ||
        c.areaDespesa.toLowerCase().includes(q) ||
        c.localExecucao.toLowerCase().includes(q);

      const matchArea = localArea === 'Todos' || c.areaDespesa === localArea;
      const matchProc = localProc === 'Todos' || c.procedimento === localProc;
      const matchState = localState === 'Todos' || (c.estado || 'Ativo') === localState;

      return matchSearch && matchArea && matchProc && matchState;
    });
  }, [contracts, searchTerm, localArea, localProc, localState]);

  const sortedContracts = useMemo(() => {
    const sorted = [...filteredContracts];
    sorted.sort((a, b) => {
      if (sortField === 'precoContratual') {
        return sortOrder === 'asc'
          ? a.precoContratual - b.precoContratual
          : b.precoContratual - a.precoContratual;
      }

      if (sortField === 'dataCelebracao') {
        const aTime = parseDateStr(a.dataCelebracao || a.dataPublicacao)?.getTime() ?? 0;
        const bTime = parseDateStr(b.dataCelebracao || b.dataPublicacao)?.getTime() ?? 0;
        return sortOrder === 'asc' ? aTime - bTime : bTime - aTime;
      }

      const aStr = String(a[sortField] ?? '').toLowerCase();
      const bStr = String(b[sortField] ?? '').toLowerCase();
      return sortOrder === 'asc'
        ? aStr.localeCompare(bStr, 'pt')
        : bStr.localeCompare(aStr, 'pt');
    });
    return sorted;
  }, [filteredContracts, sortField, sortOrder]);

  const filteredTotalValue = useMemo(
    () => sortedContracts.reduce((sum, c) => sum + c.precoContratual, 0),
    [sortedContracts]
  );

  const totalItems = sortedContracts.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  const paginatedContracts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedContracts.slice(start, start + pageSize);
  }, [sortedContracts, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, localArea, localProc, localState, contracts]);

  const hasLocalFilters =
    Boolean(searchTerm) ||
    localArea !== 'Todos' ||
    localProc !== 'Todos' ||
    localState !== 'Todos';

  const resetLocalFilters = () => {
    setSearchTerm('');
    setLocalArea('Todos');
    setLocalProc('Todos');
    setLocalState('Todos');
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Entidade Adjudicante',
      'Área de Investimento',
      'Objeto do Contrato',
      'Adjudicatária',
      'Procedimento',
      'Tipo de Contrato',
      'CPV',
      'Preço Contratual (€)',
      'Preço Efetivo (€)',
      'Data Celebração',
      'Data Publicação',
      'Local de Execução',
      'Estado',
    ];
    const rows = sortedContracts.map((c) => [
      csvCell(c.id),
      csvCell(c.adjudicante),
      csvCell(c.areaDespesa),
      csvCell(c.objeto),
      csvCell(c.adjudicataria),
      csvCell(c.procedimento),
      csvCell(c.tipoContrato),
      csvCell(c.cpv),
      csvCell(c.precoContratual.toFixed(2).replace('.', ',')),
      csvCell(c.precoEfetivo > 0 ? c.precoEfetivo.toFixed(2).replace('.', ',') : ''),
      csvCell(c.dataCelebracao),
      csvCell(c.dataPublicacao),
      csvCell(c.localExecucao),
      csvCell(c.estado),
    ]);
    const csv =
      '\uFEFF' +
      [headers.map(csvCell).join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (entityName || 'contratos')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
    a.download = `${slug}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 opacity-40 ml-1 inline-block shrink-0" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-indigo-600 ml-1 inline-block shrink-0" />
    ) : (
      <ArrowDown className="w-3 h-3 text-indigo-600 ml-1 inline-block shrink-0" />
    );
  };

  // Merge base summary contract with lazy-loaded official detail
  const merged = selectedContract
    ? {
        ...selectedContract,
        ...(detailData || {}),
        cpv: detailData?.cpv || selectedContract.cpv,
        cpvDesignacao: detailData?.cpvDesignacao || selectedContract.cpvDesignacao,
        tipoContrato: detailData?.tipoContrato || selectedContract.tipoContrato,
        fundamentacao: detailData?.fundamentacao || selectedContract.fundamentacao,
        prazoExecucao: detailData?.prazoExecucao || selectedContract.prazoExecucao,
        dataPublicacao: detailData?.dataPublicacao || selectedContract.dataPublicacao,
        dataFecho: detailData?.dataFecho || selectedContract.dataFecho,
        precoEfetivo:
          detailData?.precoEfetivo && detailData.precoEfetivo > 0
            ? detailData.precoEfetivo
            : selectedContract.precoEfetivo,
        localExecucao: detailData?.localExecucao || selectedContract.localExecucao,
        estado: detailData?.estado || selectedContract.estado,
      }
    : null;

  return (
    <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-display">
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <FileText className="w-4 h-4" />
            </span>
            Explorador de Contratos
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Clique em qualquer linha para abrir a ficha oficial completa (CPV, preço base, concorrentes e fundamentação)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right font-mono tabular-nums">
            <span className="text-[10px] text-slate-400 uppercase font-display font-bold tracking-wider block">
              {totalItems} {totalItems === 1 ? 'contrato' : 'contratos'}
            </span>
            <span className="text-sm font-bold text-slate-900">
              {formatEuro(filteredTotalValue)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={sortedContracts.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Balanced 4-col Filter Bar (zero orphaned inputs!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="sm:col-span-2 lg:col-span-5 relative font-sans">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar objeto, adjudicatária, NIF, local..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 focus:bg-white transition-all text-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 focus:bg-white text-slate-700 truncate cursor-pointer"
            value={localArea}
            onChange={(e) => setLocalArea(e.target.value)}
          >
            <option value="Todos">Área: Todas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 focus:bg-white text-slate-700 truncate cursor-pointer"
            value={localProc}
            onChange={(e) => setLocalProc(e.target.value)}
          >
            <option value="Todos">Procedimento</option>
            {procedimentos.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex gap-2">
          <select
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 focus:bg-white text-slate-700 cursor-pointer"
            value={localState}
            onChange={(e) => setLocalState(e.target.value)}
          >
            <option value="Todos">Estado: Todos</option>
            {estados.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {hasLocalFilters && (
            <button
              type="button"
              onClick={resetLocalFilters}
              title="Limpar pesquisa da tabela"
              className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 hover:bg-rose-100 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Responsive Table */}
      <p className="sm:hidden text-[10px] text-slate-400 -mb-2 flex items-center gap-1">
        <span>← Deslize horizontalmente para ver todas as colunas →</span>
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-200/80 -mx-1 sm:mx-0">
        <table className="w-full table-fixed min-w-[780px] text-left border-collapse font-sans text-xs">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider select-none text-[10px]">
              <th
                className="w-[38%] px-3.5 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors"
                onClick={() => handleSort('objeto')}
              >
                <span className="flex items-center">
                  Objeto do Contrato {renderSortIcon('objeto')}
                </span>
              </th>
              <th
                className="w-[21%] px-3 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors"
                onClick={() => handleSort('adjudicataria')}
              >
                <span className="flex items-center">
                  Adjudicatária {renderSortIcon('adjudicataria')}
                </span>
              </th>
              <th
                className="w-[15%] px-3 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors text-right"
                onClick={() => handleSort('precoContratual')}
              >
                <span className="flex items-center justify-end">
                  Preço {renderSortIcon('precoContratual')}
                </span>
              </th>
              <th
                className="w-[10%] px-2.5 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors text-center"
                onClick={() => handleSort('dataCelebracao')}
              >
                <span className="flex items-center justify-center">
                  Data {renderSortIcon('dataCelebracao')}
                </span>
              </th>
              <th
                className="w-[11%] px-2 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors text-center"
                onClick={() => handleSort('areaDespesa')}
              >
                <span className="flex items-center justify-center">
                  Área {renderSortIcon('areaDespesa')}
                </span>
              </th>
              <th className="w-[5%] px-2 py-3 text-center">Ver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
            {paginatedContracts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-slate-400">
                  Nenhum contrato corresponde aos critérios selecionados.
                </td>
              </tr>
            ) : (
              paginatedContracts.map((c) => {
                const meta = AREA_META[c.areaDespesa];
                const nif = c.adjudicataria.match(/\((\d+)\)/)?.[1];

                return (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                    onClick={() => setSelectedContract(c)}
                  >
                    <td className="px-3.5 py-3">
                      <div
                        className="font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-snug"
                        title={c.objeto}
                      >
                        {c.objeto}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400 min-w-0">
                        <span className="truncate">{c.procedimento}</span>
                        {c.cpv && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono text-slate-500 shrink-0">{c.cpv}</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <div
                        className="font-medium text-slate-700 truncate"
                        title={c.adjudicataria}
                      >
                        {c.adjudicataria.replace(/\(\d+\)/, '').trim() || '—'}
                      </div>
                      {nif && (
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                          NIF {nif}
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      <span className="font-bold text-slate-900 text-xs sm:text-[13px]">
                        {formatEuro(c.precoContratual, 2)}
                      </span>
                    </td>

                    <td className="px-2.5 py-3 text-center text-slate-500 font-mono tabular-nums text-[11px]">
                      {c.dataCelebracao || c.dataPublicacao || '—'}
                    </td>

                    <td className="px-2 py-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border max-w-full truncate ${meta.lightBg} ${meta.textColor} ${meta.borderColor}`}
                        title={c.areaDespesa}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.color }}
                        />
                        <span className="truncate">{meta.shortLabel}</span>
                      </span>
                    </td>

                    <td className="px-2 py-3 text-center">
                      <button
                        type="button"
                        aria-label="Ver ficha do contrato"
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedContract(c);
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 font-sans text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <span>Por página:</span>
            <select
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-700 cursor-pointer"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-slate-400 ml-1 tabular-nums">
              {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, totalItems)} de {totalItems}
            </span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 rounded-lg bg-slate-50 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contract Detail Modal rendered in a Portal (fixes fixed-inset trapping bug!) */}
      {selectedContract &&
        merged &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <div
              className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-soft-in"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-5 sm:p-6 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white flex justify-between items-start gap-4 shrink-0">
                <div className="space-y-2 pr-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-indigo-200 font-mono">
                      ID {merged.id}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                      {merged.procedimento}
                    </span>
                    <span
                      className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: AREA_META[merged.areaDespesa].color }}
                    >
                      {AREA_META[merged.areaDespesa].shortLabel}
                    </span>
                    {detailData?.isEcological && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                        <Leaf className="w-3 h-3" /> Ecológico
                      </span>
                    )}
                  </div>
                  <h4 className="text-base sm:text-lg font-extrabold font-display leading-snug tracking-tight">
                    {merged.objeto}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Fechar"
                  className="p-2 bg-white/10 text-white hover:bg-white/20 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 font-sans text-xs text-slate-600">
                {isLoadingDetail && (
                  <div className="flex items-center gap-2 text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>A carregar detalhe oficial do Portal BASE (CPV, preço base, concorrentes)…</span>
                  </div>
                )}

                {/* Key Financial Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block tracking-wider">
                      Preço Contratual
                    </span>
                    <span className="text-lg font-extrabold text-slate-900 font-mono tabular-nums block mt-1">
                      {formatEuro(merged.precoContratual, 2)}
                    </span>
                    {detailData?.precoBase != null && detailData.precoBase > 0 && (
                      <span className="text-[10px] text-slate-500 font-mono block mt-1">
                        Base: {formatEuro(detailData.precoBase, 2)}
                        {detailData.precoBase > merged.precoContratual && (
                          <strong className="text-emerald-600 ml-1">
                            (-
                            {(
                              ((detailData.precoBase - merged.precoContratual) /
                                detailData.precoBase) *
                              100
                            ).toFixed(1)}
                            %)
                          </strong>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block tracking-wider">
                      Preço Total Efetivo
                    </span>
                    <span
                      className={`text-lg font-extrabold font-mono tabular-nums block mt-1 ${
                        merged.precoEfetivo > 0
                          ? merged.precoEfetivo <= merged.precoContratual
                            ? 'text-emerald-600'
                            : 'text-rose-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {merged.precoEfetivo > 0
                        ? formatEuro(merged.precoEfetivo, 2)
                        : 'Em execução'}
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block tracking-wider">
                      Prazo de Execução
                    </span>
                    <span className="text-base font-bold text-slate-800 block mt-1 font-mono">
                      {merged.prazoExecucao || 'Não especificado'}
                    </span>
                    {detailData && (detailData.competitorsCount || detailData.invitedCount) ? (
                      <span className="text-[10px] text-slate-500 inline-flex items-center gap-1 mt-1">
                        <Users className="w-3 h-3" />
                        {detailData.competitorsCount || 0} concorrentes
                        {detailData.invitedCount ? ` · ${detailData.invitedCount} convidados` : ''}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Entidade Adjudicante
                    </span>
                    <p className="text-slate-800 font-semibold mt-1">
                      {merged.adjudicante || '—'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Entidade Adjudicatária
                    </span>
                    <p className="text-slate-800 font-semibold mt-1">
                      {merged.adjudicataria || '—'}
                    </p>
                    {detailData?.isSmeAwarded && (
                      <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">
                        Adjudicado a PME
                      </span>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      CPV Oficial
                    </span>
                    <p className="text-slate-900 font-mono font-bold mt-1">
                      {merged.cpv || 'Não disponível'}
                    </p>
                    {merged.cpvDesignacao && (
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        {merged.cpvDesignacao}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Local de Execução
                    </span>
                    <p className="text-slate-800 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{merged.localExecucao || 'Não especificado'}</span>
                    </p>
                    {detailData?.nuts && detailData.nuts.length > 0 && (
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        NUTS: {detailData.nuts.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Área de Investimento & Natureza
                    </span>
                    <p
                      className="font-bold mt-1 inline-flex items-center gap-1.5"
                      style={{ color: AREA_META[merged.areaDespesa].color }}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      {merged.areaDespesa}
                    </p>
                    {merged.tipoContrato && (
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        {merged.tipoContrato}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Datas Administrativas
                    </span>
                    <div className="grid grid-cols-2 gap-3 mt-1 font-mono text-[11px] text-slate-800">
                      <div>
                        <span className="text-slate-400 text-[9px] uppercase block font-sans">
                          Celebração
                        </span>
                        {merged.dataCelebracao || '—'}
                      </div>
                      <div>
                        <span className="text-slate-400 text-[9px] uppercase block font-sans">
                          Publicação
                        </span>
                        {merged.dataPublicacao || '—'}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 md:col-span-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Fundamentação Legal (CCP)
                    </span>
                    <p className="text-slate-700 mt-1.5 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                      {merged.fundamentacao ||
                        'Não consta fundamentação específica neste registo.'}
                    </p>
                  </div>

                  {(merged.causaExtincao || merged.dataFecho) && (
                    <div className="border-t border-slate-100 pt-3 md:col-span-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Informação de Fecho
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5 bg-emerald-50/60 border border-emerald-200/60 rounded-xl p-3">
                        <div>
                          <span className="text-emerald-700/70 text-[9px] uppercase font-bold block">
                            Data de Fecho
                          </span>
                          <span className="font-mono text-emerald-900 font-semibold">
                            {merged.dataFecho || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-emerald-700/70 text-[9px] uppercase font-bold block">
                            Causa de Extinção
                          </span>
                          <span className="text-emerald-900 font-medium">
                            {merged.causaExtincao || '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex justify-between items-center shrink-0">
                <span className="text-[11px] text-slate-400">
                  {detailData
                    ? 'Detalhe enriquecido em tempo real via Portal BASE'
                    : 'Dados normalizados a partir do Portal BASE'}
                </span>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-900 text-white font-semibold hover:bg-slate-800 rounded-xl transition-colors text-xs cursor-pointer"
                >
                  Fechar Ficha
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
