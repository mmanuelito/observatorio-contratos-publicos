export type EntityCategory =
  | 'Município'
  | 'Saúde'
  | 'Educação'
  | 'Freguesia'
  | 'Empresa Pública'
  | 'Justiça / Estado'
  | 'Social / IPSS'
  | 'Entidade Pública';

export interface EntitySearchResult {
  nif: string;
  name: string;
  category: EntityCategory;
  district?: string;
  matchScore: number;
  matchType: 'nif_exact' | 'nif_partial' | 'exact' | 'fuzzy' | 'cache' | 'upstream';
  matchReason: string;
  sampleContracts?: number;
}

export interface NearbyRegionResponse {
  outsidePortugal: boolean;
  region: {
    municipality: string;
    district: string;
    distanceKm: number;
    nearbyMunicipalities: Array<{
      name: string;
      district: string;
      distanceKm: number;
    }>;
  } | null;
  results: EntitySearchResult[];
}

export interface ActiveEntity {
  nif: string;
  name: string;
  category: EntityCategory;
  district?: string | null;
  address?: string | null;
  postalCode?: string | null;
}

export type AreaInvestimentoType =
  | 'Obras e Infraestruturas'
  | 'Saúde e Medicamentos'
  | 'Tecnologia e Digital'
  | 'Energia e Combustíveis'
  | 'Educação, Social e Alimentação'
  | 'Mobilidade e Frota'
  | 'Ambiente, Água e Limpeza'
  | 'Cultura, Desporto e Eventos'
  | 'Comunicação e Marketing'
  | 'Gestão e Serviços Técnicos';

export const AREA_ORDER: AreaInvestimentoType[] = [
  'Obras e Infraestruturas',
  'Saúde e Medicamentos',
  'Tecnologia e Digital',
  'Energia e Combustíveis',
  'Educação, Social e Alimentação',
  'Mobilidade e Frota',
  'Ambiente, Água e Limpeza',
  'Cultura, Desporto e Eventos',
  'Comunicação e Marketing',
  'Gestão e Serviços Técnicos',
];

export const AREA_META: Record<
  AreaInvestimentoType,
  {
    label: string;
    shortLabel: string;
    color: string;
    lightBg: string;
    textColor: string;
    borderColor: string;
    desc: string;
  }
> = {
  'Obras e Infraestruturas': {
    label: 'Obras e Infraestruturas',
    shortLabel: 'Obras',
    color: '#d97706',
    lightBg: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200/80',
    desc: 'Empreitadas, construção, reabilitação, pavimentação, projetos e fiscalização técnica.',
  },
  'Saúde e Medicamentos': {
    label: 'Saúde e Medicamentos',
    shortLabel: 'Saúde',
    color: '#e11d48',
    lightBg: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: 'border-rose-200/80',
    desc: 'Fármacos, dispositivos médicos, reagentes, cuidados clínicos, análises e veterinária.',
  },
  'Tecnologia e Digital': {
    label: 'Tecnologia e Digital',
    shortLabel: 'Tecnologia',
    color: '#4f46e5',
    lightBg: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    borderColor: 'border-indigo-200/80',
    desc: 'Software, licenças, hardware, cibersegurança, cloud, ERP e telecomunicações.',
  },
  'Energia e Combustíveis': {
    label: 'Energia e Combustíveis',
    shortLabel: 'Energia',
    color: '#ca8a04',
    lightBg: 'bg-yellow-50',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200/80',
    desc: 'Eletricidade, gás, combustíveis, eficiência energética, solar e iluminação pública.',
  },
  'Educação, Social e Alimentação': {
    label: 'Educação, Social e Alimentação',
    shortLabel: 'Educação/Social',
    color: '#0d9488',
    lightBg: 'bg-teal-50',
    textColor: 'text-teal-700',
    borderColor: 'border-teal-200/80',
    desc: 'Escolas, formação, ação social, cantinas, refeições, géneros alimentares e livros.',
  },
  'Mobilidade e Frota': {
    label: 'Mobilidade e Frota',
    shortLabel: 'Mobilidade',
    color: '#0284c7',
    lightBg: 'bg-sky-50',
    textColor: 'text-sky-700',
    borderColor: 'border-sky-200/80',
    desc: 'Aquisição e manutenção de viaturas, máquinas, transporte de passageiros e logística.',
  },
  'Ambiente, Água e Limpeza': {
    label: 'Ambiente, Água e Limpeza',
    shortLabel: 'Ambiente/Água',
    color: '#059669',
    lightBg: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200/80',
    desc: 'Resíduos urbanos, saneamento, abastecimento de água, espaços verdes e higienização.',
  },
  'Cultura, Desporto e Eventos': {
    label: 'Cultura, Desporto e Eventos',
    shortLabel: 'Cultura/Eventos',
    color: '#7c3aed',
    lightBg: 'bg-violet-50',
    textColor: 'text-violet-700',
    borderColor: 'border-violet-200/80',
    desc: 'Espetáculos, feiras, festivais, museus, desporto, palcos e animação cultural.',
  },
  'Comunicação e Marketing': {
    label: 'Comunicação e Marketing',
    shortLabel: 'Comunicação',
    color: '#db2777',
    lightBg: 'bg-pink-50',
    textColor: 'text-pink-700',
    borderColor: 'border-pink-200/80',
    desc: 'Publicidade, audiovisual, vídeo, impressão, design, promoção e comunicação institucional.',
  },
  'Gestão e Serviços Técnicos': {
    label: 'Gestão e Serviços Técnicos',
    shortLabel: 'Gestão/Técnicos',
    color: '#475569',
    lightBg: 'bg-slate-100',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-200',
    desc: 'Consultoria, jurídico, seguros, segurança privada, mobiliário e manutenção geral.',
  },
};

export interface PublicContract {
  id: string;
  objeto: string;
  procedimento: string;
  tipoContrato: string;
  cpv: string;
  cpvDesignacao: string;
  cpvValor: number;
  adjudicante: string;
  adjudicataria: string;
  precoContratual: number;
  dataPublicacao: string;
  dataCelebracao: string;
  prazoExecucao: string;
  localExecucao: string;
  fundamentacao: string;
  causaExtincao: string;
  dataFecho: string;
  precoEfetivo: number;
  estado: string;
  source?: string;

  // Derived properties
  ano: number | null;
  areaDespesa: AreaInvestimentoType;
  regiaoExecucao: string;
}

export interface ContractDetail extends Partial<PublicContract> {
  id: string;
  precoBase?: number | null;
  dataAdjudicacao?: string;
  nuts?: string[];
  cpvs?: Array<{ id: string; description: string; value: number; role: string }>;
  regime?: string;
  competitorsCount?: number;
  invitedCount?: number;
  lotsCount?: number;
  isCentralized?: boolean;
  isEcological?: boolean;
  isSmeAwarded?: boolean;
}

export interface LoadedYearBucket {
  year: number;
  contracts: PublicContract[];
  totalRemote: number;
  /** true enquanto houver páginas por carregar (os totais do ano são parciais) */
  isTruncated: boolean;
  /** Próxima página a pedir ao servidor; null quando o ano está completo */
  nextPage: number | null;
  maxContracts: number;
  loadedAt: string;
}

export interface DashboardStats {
  totalContratos: number;
  totalPrecoContratual: number;
  totalPrecoEfetivo: number;
  mediaValorContrato: number;
  medianaValorContrato: number;
  fornecedoresUnicos: number;
  areasAtivas: number;
  indiceConcentracaoAreas: number; // Top-1 share %
  maxValorContrato: {
    id: string;
    objeto: string;
    valor: number;
    adjudicataria: string;
    areaDespesa: AreaInvestimentoType;
  } | null;
  despesaPorArea: Record<AreaInvestimentoType, { count: number; value: number }>;
  areaPorProcedimento: Array<{
    area: AreaInvestimentoType;
    shortLabel: string;
    'Ajuste Direto': number;
    'Consulta Prévia': number;
    'Concurso Público': number;
    'Acordo-Quadro / Outros': number;
    total: number;
  }>;
  procedimentosStats: Record<string, { count: number; value: number }>;
  tipoContratoStats: Record<string, { count: number; value: number }>;
  faixasValor: Array<{
    faixa: string;
    count: number;
    value: number;
  }>;
  evolucaoMensal: Array<{
    mes: string;
    valor: number;
    count: number;
    sortKey: string;
    byArea: Partial<Record<AreaInvestimentoType, number>>;
  }>;
  evolucaoAnual: Array<{
    ano: string;
    valor: number;
    count: number;
    media: number;
    byArea: Partial<Record<AreaInvestimentoType, number>>;
  }>;
  topAreas: AreaInvestimentoType[];
  principaisAdjudicatarias: Array<{
    nome: string;
    nif: string;
    valorTotal: number;
    quantidade: number;
  }>;
  cumprimentoPrazos: {
    concluidos: number;
    ativos: number;
    poupancaTotal: number;
    comPrecoEfetivo: number;
  };
  intervaloDatas: {
    inicio: string | null;
    fim: string | null;
  };
  anosPresentes: number[];
}
