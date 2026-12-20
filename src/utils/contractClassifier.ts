import Papa from 'papaparse';
import {
  PublicContract,
  DashboardStats,
  AreaInvestimentoType,
  AREA_ORDER,
  AREA_META,
} from '../types';

// Always format Portuguese Euro amounts with space thousands separators (even for 4-digit numbers: "3 839 €")
function groupThousands(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

export function formatEuro(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0\u00a0€';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const fixed = abs.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formatted = decimals > 0 ? `${groupThousands(intPart)},${decPart}` : groupThousands(intPart);
  return `${sign}${formatted}\u00a0€`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const sign = value < 0 ? '-' : '';
  const intPart = Math.round(Math.abs(value)).toString();
  return `${sign}${groupThousands(intPart)}`;
}

export function formatAxisEuro(val: number): string {
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M€`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(0)}k€`;
  return `${Math.round(val)}€`;
}

// Normalized helper to clean currency strings
export function parseCurrency(valStr: any): number {
  if (valStr === undefined || valStr === null) return 0;
  if (typeof valStr === 'number') return valStr;

  let clean = String(valStr).replace(/[€\s]/g, '').trim();
  if (!clean) return 0;

  if (clean.includes('.') && clean.includes(',')) {
    clean = clean.replace(/\./g, '').replace(',', '.');
  } else if (clean.includes(',')) {
    const lastCommaIdx = clean.lastIndexOf(',');
    if (clean.length - lastCommaIdx <= 3) {
      clean = clean.replace(',', '.');
    } else {
      clean = clean.replace(/,/g, '');
    }
  }

  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

const norm = (s: string) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// Clean HTML entities and duplicate <BR/> lines from Portal BASE exports
export function cleanHtmlText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, ' · ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanMultiLineDedupe(raw: string): string {
  if (!raw) return '';
  const parts = raw
    .split(/<br\s*\/?>|\r?\n|;/i)
    .map((p) => cleanHtmlText(p))
    .filter(Boolean);
  return [...new Set(parts)].join(' · ');
}

function extractRegion(localExecucao: string): string {
  if (!localExecucao) return 'Não especificado';
  const first = localExecucao.split('·')[0].trim();
  const parts = first.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) return `${parts[2]} (${parts[1]})`;
  if (parts.length === 2) return parts[1];
  return parts[0] || 'Portugal';
}

// Helper to test word-boundary or phrase matches on normalized text
function hasAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((rx) => rx.test(text));
}

// ---------------------------------------------------------------------------
// Universal Investment Area Classifier (10 Portuguese public-sector categories)
// Works accurately across Municipalities, Hospitals/ULS, Universities, Companies, etc.
// ---------------------------------------------------------------------------
export function classifyArea(
  objeto: string,
  cpv: string = '',
  cpvDesignacao: string = ''
): AreaInvestimentoType {
  const text = norm(`${objeto} ${cpvDesignacao}`);
  const cpvCode = String(cpv || '').trim();

  // 1. Energia e Combustíveis (checked early so "Eletricidade ... Faculdade de Medicina" goes to Energia!)
  if (
    cpvCode.startsWith('09') ||
    cpvCode.startsWith('654') ||
    hasAny(text, [
      /\benergia\s+eletric/,
      /\beletricidad/,
      /\bfornecimento\s+de\s+energia/,
      /\baquisicao\s+de\s+energia/,
      /\bgas\s+natural/,
      /\bcombustive/,
      /\bgasolin/,
      /\bgasoleo/,
      /\bfotovoltaic/,
      /\bpaineis?\s+solar/,
      /\bsolar\s+termic/,
      /\beficiencia\s+energetic/,
      /\bcertificacao\s+energetic/,
      /\biluminacao\s+public/,
      /\biluminacao\s+led/,
      /\bbaixa\s+tensao/,
      /\bmedia\s+tensao/,
      /\balta\s+tensao/,
      /\bbateria[s]?\s+de\s+armazenamento/,
      /\bcarregador[es]?\s+eletric/,
      /\bpostos?\s+de\s+carregamento/,
      /\bpellet/,
      /\bbiomassa/,
      /\blenha\b/,
      /\bbutano\b|\bpropano\b/,
    ])
  ) {
    return 'Energia e Combustíveis';
  }

  // 2. Saúde e Medicamentos (high specificity for Hospitals/ULS + vet)
  if (
    cpvCode.startsWith('33') ||
    cpvCode.startsWith('851') ||
    cpvCode.startsWith('852') ||
    hasAny(text, [
      /\bmedicament/,
      /\bfarmaco/,
      /\bfarmac/,
      /\bvacina/,
      /\bdispositivo[s]?\s+medic/,
      /\bmaterial\s+clinic/,
      /\bmaterial\s+hospital/,
      /\bmaterial\s+cirurgic/,
      /\bclinico\b|\bclinica\b|\bclinicos\b/,
      /\breagente/,
      /\blaborator/,
      /\bdiagnostic/,
      /\bterapi/,
      /\bprotes/,
      /\bortes/,
      /\bconsumivei?s?\s+(medic|clinic|hospital)/,
      /\bcuidados\s+de\s+saude/,
      /\bservicos?\s+medic/,
      /\banalises?\s+clinic/,
      /\bhemodial|\bdialise/,
      /\bimagio|\bendoscop/,
      /\bradiolog|\bradiot/,
      /\bodontolog|\bestomatolog/,
      /\boftalm|\bdermato|\burolog|\bgineco|\bpedia|\bpsiqui/,
      /\boncolog|\bimunolog|\bhematolog|\bneurolog|\bgastro|\borto/,
      /\bcardiolog|\banestes/,
      /\benfermagem/,
      /\bveterinar/,
      /\bhospitalar/,
      /\bambulanc/,
      /\bdesinfecc?ao\s+hospital/,
      /\besterilizac/,
      /\bpenso[s]?\b/,
      /\bseringa/,
      /\bcateter/,
      /\banticorpo/,
      /\bmg\/ml\b|\bui\/ml\b|\bmcg\/ml\b/,
      /\bcomprimid/,
      /\binjetav|\binj\./,
      /\bfrasco\s+ampola|\bampola/,
      /\bdoenca|\bdoente|\bpaciente/,
      /\bgas[es]?\s+medicina|\boxigenio\s+medic/,
      /\bexames?\s+medic/,
      /\bplasma\b|\bsangue\b|\btransfus|\bantibiot/,
      /\bacordo\s+quadro.*spms/,
    ])
  ) {
    return 'Saúde e Medicamentos';
  }

  // 3. Tecnologia e Digital
  if (
    cpvCode.startsWith('302') ||
    cpvCode.startsWith('48') ||
    cpvCode.startsWith('72') ||
    cpvCode.startsWith('32') ||
    cpvCode.startsWith('642') ||
    hasAny(text, [
      /\bsoftware\b/,
      /\blicenciament/,
      /\blicencas?\b.*(microsoft|office|adobe|autodesk|autocad|vmware|oracle|sap|cloud|digital|software)/,
      /\bcloud\b/,
      /\bciberseguranc/,
      /\bseguranca\s+informatic/,
      /\binformatic/,
      /\bsistemas?\s+de\s+informac/,
      /\btecnologi[as]?\s+de\s+informac/,
      /\bhardware\b/,
      /\bcomputador/,
      /\bportatil|\bportateis/,
      /\bservidor(es)?\b/,
      /\bdesktop/,
      /\bmonitor(es)?\b/,
      /\bimpressora|\btoner/,
      /\brede\s+de\s+dados/,
      /\bfibra\s+otic/,
      /\btelecomunicac/,
      /\binternet\b/,
      /\bconectividad/,
      /\btelefoni/,
      /\bwebsite|\bportal\b|\bplataforma\s+(eletronic|digital|web)/,
      /\baplicac(ao|oes)\s+(mov|web|informatic)/,
      /\bapis?\b/,
      /\bdns\b/,
      /\bsalvaguarda|\bbackup\b/,
      /\berp\b|\bairc\b|\bcrm\b/,
      /\bgeorreferenc|\bsig\b/,
      /\binteligencia\s+artificial/,
      /\bbase\s+de\s+dados/,
      /\bdigitalizac/,
      /\baudio\s*visual\s+de\s+sala/,
      /\bvideovigilanc|\bcctv\b/,
      /\brouter|\bswitch\b|\bfirewall\b|\bwifi\b|\bwi-fi\b/,
      /\bdatacenter|\bdata\s+center\b/,
      /\bhosting\b|\balojamento\s+web/,
    ])
  ) {
    return 'Tecnologia e Digital';
  }

  // 4. Cultura, Desporto e Eventos
  if (
    cpvCode.startsWith('920') ||
    cpvCode.startsWith('923') ||
    cpvCode.startsWith('925') ||
    cpvCode.startsWith('926') ||
    cpvCode.startsWith('7995') ||
    cpvCode.startsWith('374') ||
    hasAny(text, [
      /\bespetacul|\bespectacul/,
      /\bconcerto/,
      /\bfesta[s]?\b/,
      /\bfestival/,
      /\bfeira[s]?\b/,
      /\bstands?\b/,
      /\btasquinha/,
      /\bpalco[s]?\b/,
      /\btenda[s]?\b/,
      /\biluminacao\s+decorativ/,
      /\bpista\s+de\s+gelo/,
      /\bteatro/,
      /\bdanca\b/,
      /\bnatacao\b/,
      /\bpatinagem\b/,
      /\bartista/,
      /\bbanda[s]?\b/,
      /\borquestra/,
      /\bmusica\b|\bmusical/,
      /\brecreativ/,
      /\bdesport/,
      /\bfutebol|\bfutsal|\batletismo|\bpavilh(ao|oes)\s+desport/,
      /\btoiros|\btouros|\bcorrida\s+de\s+toiros/,
      /\banimacao/,
      /\bentretenimento/,
      /\bcultural|\bcultura\b/,
      /\bmuseu|\bexposic/,
      /\bevento[s]?\b/,
      /\bmercadinho|\bnatal\b/,
      /\bbibliotec/,
      /\bcinema\b/,
      /\bcamarins?\b/,
      /\bproducao\s+artistic/,
      /\bseminario|\bcongresso|\bconferenc/,
    ])
  ) {
    return 'Cultura, Desporto e Eventos';
  }

  // 5. Obras e Infraestruturas
  if (
    cpvCode.startsWith('45') ||
    cpvCode.startsWith('44') ||
    cpvCode.startsWith('71') ||
    hasAny(text, [
      /\bempreitad/,
      /\breq?ualificac/,
      /\bobra[s]?\b/,
      /\bconstruc(ao|oes)/,
      /\breabilitac/,
      /\bremodelac/,
      /\brenovacao\s+de\s+espaco/,
      /\bpintura[s]?\b/,
      /\bmoradia/,
      /\bmuro[s]?\b/,
      /\bpavimentac/,
      /\brepavimentac/,
      /\basfalt|\bbetuminos/,
      /\baqueduto/,
      /\bdemolic/,
      /\bcaixilhari/,
      /\bpaisagist/,
      /\bcanalizac/,
      /\bcaldeira/,
      /\btermoacumulador/,
      /\bpassagens?\s+hidraulic/,
      /\bpergula/,
      /\barruamento/,
      /\bhabitac(ao|oes)/,
      /\bjardim\b/,
      /\barranjos?\s+exterior/,
      /\bedifici/,
      /\bcobertura|\btelhado|\bimpermeabiliz/,
      /\bserralhari/,
      /\bcarpintari/,
      /\bpedreir/,
      /\bfiscalizacao\s+de\s+obra/,
      /\bprojeto\s+de\s+(execucao|arquitetura|engenharia|reabilitac)/,
      /\barquitetur/,
      /\bengenhari/,
      /\bfontes?\s+ornament/,
      /\bgrades?\b/,
      /\bsinalizacao\s+de\s+transito/,
      /\bmodulos?\s+pre-fabricad/,
      /\bferrovia|\bvia\s+ferrea|\bponte[s]?\b|\bviaduto/,
      /\baterro|\bescavac/,
      /\brecuperacao\s+estrutur/,
      /\binstalacao\s+eletric/,
    ])
  ) {
    return 'Obras e Infraestruturas';
  }

  // 6. Educação, Social e Alimentação
  if (
    cpvCode.startsWith('80') ||
    cpvCode.startsWith('853') ||
    cpvCode.startsWith('55') ||
    cpvCode.startsWith('15') ||
    cpvCode.startsWith('221') ||
    hasAny(text, [
      /\brefeic(ao|oes)/,
      /\brefeitorio|\bcantin/,
      /\bcatering/,
      /\bprodutos?\s+alimentar/,
      /\bgeneros?\s+alimentar/,
      /\bfrutas?\b|\bhorticol/,
      /\balimentac(ao|oes)\b/,
      /\bjantar\b|\balmoco\b/,
      /\bescola[rs]?\b/,
      /\baluno[s]?\b/,
      /\bdocente|\bprofessor/,
      /\bagrupamento\s+de\s+escolas/,
      /\bnecessidades\s+especificas/,
      /\bcadernos?\s+de\s+atividade/,
      /\bmanuais?\s+escolar/,
      /\blivros?\s+escolar/,
      /\bcreche|\binfantil|\bpre-escolar/,
      /\bidoso[s]?\b|\bsenior\b|\blar\b|\berpi\b/,
      /\bapoio\s+social|\bacao\s+social|\bsolidari/,
      /\bformac(ao|oes)\s+profission/,
      /\bformacao\b|\bcurso[s]?\b/,
      /\bensino\b|\buniversit|\bbolsa[s]?\b/,
      /\binvestigacao\s+(cientific|aplicada)/,
      /\bmindfulness/,
      /\baecs?\b|\baaafs?\b/,
      /\bhotelaria|\balojamento\s+e\s+refeic/,
    ])
  ) {
    return 'Educação, Social e Alimentação';
  }

  // 7. Mobilidade e Frota
  if (
    cpvCode.startsWith('34') ||
    cpvCode.startsWith('501') ||
    cpvCode.startsWith('60') ||
    hasAny(text, [
      /\bviatura/,
      /\bveiculo/,
      /\bautomove/,
      /\bcamiao|\bcamioes|\bautocarro/,
      /\bfrota\b/,
      /\btrator|\bretro\b|\bmaquina[s]?\s+agricol/,
      /\bpneu[s]?\b/,
      /\breparacao\s+de\s+(viatur|veicul|maquin)/,
      /\bmanutencao.*(viatur|veicul|automove|frota|maquin)/,
      /\brenting|\baluguer\s+operacional\s+de\s+viatur/,
      /\btransporte[s]?\b/,
      /\brodoviari/,
      /\bferroviari/,
      /\blogistic/,
      /\bcorreio|\bpostal|\bexpresso/,
      /\bvoo[s]?\b|\bpassagens?\s+aereas|\bviagen[s]?\b|\baere[ao]s?\b/,
      /\balojamento\b/,
      /\bmobilidade\b/,
      /\bempilhador/,
      /\breboque/,
      /\bsinistr|\boficina\b/,
    ])
  ) {
    return 'Mobilidade e Frota';
  }

  // 8. Ambiente, Água e Limpeza
  if (
    cpvCode.startsWith('90') ||
    cpvCode.startsWith('651') ||
    cpvCode.startsWith('773') ||
    cpvCode.startsWith('398') ||
    hasAny(text, [
      /\bresiduo/,
      /\blixo\b|\brsu\b/,
      /\bcontentor/,
      /\bvarredor|\baspirador\s+urbano/,
      /\blimpeza/,
      /\bhigiene\s+e\s+limpeza/,
      /\bdesinfecao|\bdesratiz|\bdesbaratiz|\bpragas/,
      /\bsaneamento/,
      /\baguas?\s+residuai?s/,
      /\babastecimento\s+de\s+agua/,
      /\btratamento\s+de\s+agua|\beta\b|\betar\b/,
      /\brecurso[s]?\s+hidric/,
      /\bespacos?\s+verd/,
      /\baspersor|\brega\b|\bjardinag/,
      /\bflorest|\barvor|\bdesmat|\broca\b/,
      /\bambiental|\bambiente\b|\bsustentabil|\bods\b/,
      /\blavandari/,
      /\bpiscina.*(quimic|limpez|tratamento)/,
      /\bprodutos?\s+quimic/,
      /\bqualidade\s+do\s+ar/,
      /\breciclag/,
      /\baterro\s+sanitario/,
    ])
  ) {
    return 'Ambiente, Água e Limpeza';
  }

  // 9. Comunicação e Marketing
  if (
    cpvCode.startsWith('7934') ||
    cpvCode.startsWith('798') ||
    cpvCode.startsWith('921') ||
    hasAny(text, [
      /\bpublicidad|\bpublicitari/,
      /\bpromocao\s+(digital|turistic|institucional|territorial)/,
      /\bmarketing\b/,
      /\bcomunicacao\b/,
      /\bassessoria\s+de\s+imprensa/,
      /\bdivulgac/,
      /\baudiovisua/,
      /\bvideo[s]?\b|\bfilme[s]?\b|\bdrone\b/,
      /\bfotograf/,
      /\bimpress(ao|oes)|\bgrafic|\btipograf/,
      /\bfolhet|\bbrochur|\bcartaz|\boutdoor|\blona[s]?\b/,
      /\bdesign\b|\bidentidade\s+(visual|territorial)/,
      /\bnoticias?|\bjornal\b|\brevista|\bedicao\b/,
      /\bmedia\b|\bradio\b|\btelevis/,
      /\bagenda\s+cultural/,
      /\bredes?\s+sociais/,
      /\bbranding/,
    ])
  ) {
    return 'Comunicação e Marketing';
  }

  // 10. Gestão e Serviços Técnicos (default catch-all)
  return 'Gestão e Serviços Técnicos';
}

// Find column preferring exact normalized match
function findColumn(headers: string[], targetNorm: string): string {
  const cleanTarget = norm(targetNorm).trim();
  const exact = headers.find((h) => norm(h).trim() === cleanTarget);
  if (exact) return exact;
  const matched = headers.find(
    (h) => norm(h).includes(cleanTarget) || cleanTarget.includes(norm(h).trim())
  );
  return matched || '';
}

// Robust helper to parse Portuguese dates (DD/MM/YYYY, DD-MM-YYYY) or ISO (YYYY-MM-DD)
export function parseDateStr(dateStr: string): Date | null {
  if (!dateStr) return null;
  const cleaned = dateStr.trim();
  if (!cleaned) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    const [y, m, d] = cleaned.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return isNaN(dt.getTime()) ? null : dt;
  }

  const parts = cleaned.split(/[-/]/);
  if (parts.length === 3) {
    const part0 = parseInt(parts[0], 10);
    const part1 = parseInt(parts[1], 10);
    const part2 = parseInt(parts[2], 10);

    if (parts[2].length === 4) {
      const d = new Date(part2, part1 - 1, part0);
      return isNaN(d.getTime()) ? null : d;
    }
    if (parts[0].length === 4) {
      const d = new Date(part0, part1 - 1, part2);
      return isNaN(d.getTime()) ? null : d;
    }
  }

  const parsed = new Date(cleaned);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function extractYear(dateCelebracao: string, datePublicacao: string): number | null {
  const d = parseDateStr(dateCelebracao || datePublicacao);
  return d ? d.getFullYear() : null;
}

export function parseContractsCsv(csvText: string): PublicContract[] {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  if (!result.data || result.data.length === 0) return [];
  const headers = result.meta.fields || [];

  const colObjeto = findColumn(headers, 'Objeto do Contrato') || headers[0];
  const colProcedimento = findColumn(headers, 'Tipo de Procedimento') || 'Tipo de Procedimento';
  const colTipoContrato = findColumn(headers, 'Tipo(s) de Contrato') || 'Tipo(s) de Contrato';
  const colCpv = findColumn(headers, 'CPV') || 'CPV';
  const colCpvDesignacao = findColumn(headers, 'CPV Designação') || 'CPV Designação';
  const colCpvValor = findColumn(headers, 'CPV Valor') || 'CPV Valor';
  const colAdjudicante = findColumn(headers, 'Entidade(s) Adjudicante(s)') || 'Entidade(s) Adjudicante(s)';
  const colAdjudicataria = findColumn(headers, 'Entidade(s) Adjudicatária(s)') || 'Entidade(s) Adjudicatária(s)';
  const colPrecoContratual = findColumn(headers, 'Preço Contratual') || 'Preço Contratual';
  const colDataPublicacao = findColumn(headers, 'Data de Publicação') || 'Data de Publicação';
  const colDataCelebracao = findColumn(headers, 'Data de Celebração do Contrato') || 'Data de Celebração do Contrato';
  const colPrazoExecucao = findColumn(headers, 'Prazo de Execução') || 'Prazo de Execução';
  const colLocalExecucao = findColumn(headers, 'Local de Execução') || 'Local de Execução';
  const colFundamentacao = findColumn(headers, 'Fundamentação') || 'Fundamentação';
  const colCausaExtincao = findColumn(headers, 'Causa de Extinção do Contrato') || 'Causa de Extinção do Contrato';
  const colDataFecho = findColumn(headers, 'Data de Fecho do Contrato') || 'Data de Fecho do Contrato';
  const colPrecoEfetivo = findColumn(headers, 'Preço Total Efetivo') || 'Preço Total Efetivo';
  const colEstado = findColumn(headers, 'Estado') || 'Estado';

  return result.data.map((row: any, index: number) => {
    const objeto = cleanHtmlText(String(row[colObjeto] || ''));
    const cpv = cleanHtmlText(String(row[colCpv] || ''));
    const cpvDesignacao = cleanHtmlText(String(row[colCpvDesignacao] || ''));
    const localExecucao = cleanMultiLineDedupe(String(row[colLocalExecucao] || ''));
    const tipoContrato = cleanMultiLineDedupe(String(row[colTipoContrato] || ''));
    const dataPublicacao = cleanHtmlText(String(row[colDataPublicacao] || ''));
    const dataCelebracao = cleanHtmlText(String(row[colDataCelebracao] || ''));
    const causaExtincao = cleanHtmlText(String(row[colCausaExtincao] || ''));
    const dataFecho = cleanHtmlText(String(row[colDataFecho] || ''));
    const rawEstado = cleanHtmlText(String(row[colEstado] || ''));
    const estado = rawEstado || (causaExtincao || dataFecho ? 'Concluído' : 'Ativo');

    return {
      id: `csv-${index + 1}`,
      objeto,
      procedimento: cleanHtmlText(String(row[colProcedimento] || '')),
      tipoContrato,
      cpv,
      cpvDesignacao,
      cpvValor: row[colCpvValor] ? parseCurrency(row[colCpvValor]) : 0,
      adjudicante: cleanHtmlText(String(row[colAdjudicante] || '')),
      adjudicataria: cleanHtmlText(String(row[colAdjudicataria] || '')),
      precoContratual: parseCurrency(row[colPrecoContratual]),
      dataPublicacao,
      dataCelebracao,
      prazoExecucao: cleanHtmlText(String(row[colPrazoExecucao] || '')),
      localExecucao,
      fundamentacao: cleanHtmlText(String(row[colFundamentacao] || '')),
      causaExtincao,
      dataFecho,
      precoEfetivo: row[colPrecoEfetivo] ? parseCurrency(row[colPrecoEfetivo]) : 0,
      estado,
      source: 'csv',
      ano: extractYear(dataCelebracao, dataPublicacao),
      areaDespesa: classifyArea(objeto, cpv, cpvDesignacao),
      regiaoExecucao: extractRegion(localExecucao),
    };
  });
}

// Map Portuguese short months
const MESES_PORTUGUESES = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export function formatShortDatePt(d: Date): string {
  return `${MESES_PORTUGUESES[d.getMonth()]} ${d.getFullYear()}`;
}

function classifyProcedimentoBucket(
  proc: string
): 'Ajuste Direto' | 'Consulta Prévia' | 'Concurso Público' | 'Acordo-Quadro / Outros' {
  const p = norm(proc);
  if (p.includes('ajuste direto') || p.includes('ajuste directo')) return 'Ajuste Direto';
  if (p.includes('consulta previa')) return 'Consulta Prévia';
  if (p.includes('concurso publico')) return 'Concurso Público';
  return 'Acordo-Quadro / Outros';
}

export function calculateDashboardStats(contracts: PublicContract[]): DashboardStats {
  const totalContratos = contracts.length;
  let totalPrecoContratual = 0;
  let totalPrecoEfetivo = 0;
  let maxValorContrato: DashboardStats['maxValorContrato'] = null;

  const despesaPorArea: DashboardStats['despesaPorArea'] = {} as DashboardStats['despesaPorArea'];
  for (const a of AREA_ORDER) {
    despesaPorArea[a] = { count: 0, value: 0 };
  }

  const areaProcTemp: Record<
    AreaInvestimentoType,
    {
      'Ajuste Direto': number;
      'Consulta Prévia': number;
      'Concurso Público': number;
      'Acordo-Quadro / Outros': number;
      total: number;
    }
  > = {} as any;

  const procedimentosStats: Record<string, { count: number; value: number }> = {};
  const tipoContratoStats: Record<string, { count: number; value: number }> = {};
  const despesaMensalTemp: Record<
    string,
    {
      total: number;
      count: number;
      dateSortKey: string;
      byArea: Partial<Record<AreaInvestimentoType, number>>;
    }
  > = {};
  const despesaAnualTemp: Record<
    string,
    {
      total: number;
      count: number;
      byArea: Partial<Record<AreaInvestimentoType, number>>;
    }
  > = {};
  const fornecedoresTemp: Record<
    string,
    { nome: string; nif: string; total: number; count: number }
  > = {};

  const faixasBuckets = [
    { label: 'Até 5k€', min: 0, max: 5_000, count: 0, value: 0 },
    { label: '5k–20k€', min: 5_000, max: 20_000, count: 0, value: 0 },
    { label: '20k–75k€', min: 20_000, max: 75_000, count: 0, value: 0 },
    { label: '75k–250k€', min: 75_000, max: 250_000, count: 0, value: 0 },
    { label: '> 250k€', min: 250_000, max: Infinity, count: 0, value: 0 },
  ];

  let concluidosCount = 0;
  let ativosCount = 0;
  let poupancaTotal = 0;
  let comPrecoEfetivo = 0;
  let minDate: Date | null = null;
  let maxDate: Date | null = null;
  const yearsSet = new Set<number>();
  const values: number[] = [];

  contracts.forEach((c) => {
    const val = c.precoContratual || 0;
    totalPrecoContratual += val;
    values.push(val);

    if (c.precoEfetivo > 0) {
      totalPrecoEfetivo += c.precoEfetivo;
      comPrecoEfetivo += 1;
    }

    if (!maxValorContrato || val > maxValorContrato.valor) {
      const supplierClean = c.adjudicataria.replace(/\(\d+\)/, '').trim();
      maxValorContrato = {
        id: c.id,
        objeto: c.objeto,
        valor: val,
        adjudicataria: supplierClean || 'N/A',
        areaDespesa: c.areaDespesa,
      };
    }

    // Área de investimento
    const area = AREA_ORDER.includes(c.areaDespesa)
      ? c.areaDespesa
      : 'Gestão e Serviços Técnicos';
    despesaPorArea[area].count += 1;
    despesaPorArea[area].value += val;

    if (!areaProcTemp[area]) {
      areaProcTemp[area] = {
        'Ajuste Direto': 0,
        'Consulta Prévia': 0,
        'Concurso Público': 0,
        'Acordo-Quadro / Outros': 0,
        total: 0,
      };
    }
    const pBucket = classifyProcedimentoBucket(c.procedimento);
    areaProcTemp[area][pBucket] += val;
    areaProcTemp[area].total += val;

    // Procedimento
    const proc = c.procedimento || 'Não Especificado';
    if (!procedimentosStats[proc]) procedimentosStats[proc] = { count: 0, value: 0 };
    procedimentosStats[proc].count += 1;
    procedimentosStats[proc].value += val;

    // Natureza / Tipo de Contrato
    const tipo = c.tipoContrato || 'Não detalhado (API resumo)';
    if (!tipoContratoStats[tipo]) tipoContratoStats[tipo] = { count: 0, value: 0 };
    tipoContratoStats[tipo].count += 1;
    tipoContratoStats[tipo].value += val;

    // Value Brackets
    const bucket = faixasBuckets.find((b) => val >= b.min && val < b.max) || faixasBuckets[0];
    bucket.count += 1;
    bucket.value += val;

    // Dates, monthly & annual evolution
    const parsedDate = parseDateStr(c.dataCelebracao || c.dataPublicacao);
    if (parsedDate) {
      if (!minDate || parsedDate < minDate) minDate = parsedDate;
      if (!maxDate || parsedDate > maxDate) maxDate = parsedDate;

      const mesIdx = parsedDate.getMonth();
      const ano = parsedDate.getFullYear();
      yearsSet.add(ano);
      const mesPadded = String(mesIdx + 1).padStart(2, '0');
      const keyLabel = `${MESES_PORTUGUESES[mesIdx]} ${ano}`;
      const sortKey = `${ano}-${mesPadded}`;

      if (!despesaMensalTemp[keyLabel]) {
        despesaMensalTemp[keyLabel] = {
          total: 0,
          count: 0,
          dateSortKey: sortKey,
          byArea: {},
        };
      }
      despesaMensalTemp[keyLabel].total += val;
      despesaMensalTemp[keyLabel].count += 1;
      despesaMensalTemp[keyLabel].byArea[area] =
        (despesaMensalTemp[keyLabel].byArea[area] || 0) + val;

      const anoKey = String(ano);
      if (!despesaAnualTemp[anoKey]) {
        despesaAnualTemp[anoKey] = { total: 0, count: 0, byArea: {} };
      }
      despesaAnualTemp[anoKey].total += val;
      despesaAnualTemp[anoKey].count += 1;
      despesaAnualTemp[anoKey].byArea[area] =
        (despesaAnualTemp[anoKey].byArea[area] || 0) + val;
    }

    // Suppliers
    let nome = c.adjudicataria;
    let nif = '';
    const nifMatch = c.adjudicataria.match(/\((\d+)\)/);
    if (nifMatch) {
      nif = nifMatch[1];
      nome = c.adjudicataria.replace(/\(\d+\)/, '').trim();
    }
    const sKey = nif || norm(nome);
    if (sKey) {
      if (!fornecedoresTemp[sKey]) {
        fornecedoresTemp[sKey] = { nome, nif, total: 0, count: 0 };
      }
      fornecedoresTemp[sKey].total += val;
      fornecedoresTemp[sKey].count += 1;
    }

    // Status
    const stateLower = norm(c.estado);
    const hasCausaFecho = Boolean(c.causaExtincao || c.dataFecho);
    if (stateLower.includes('conclu') || hasCausaFecho) {
      concluidosCount += 1;
      if (c.precoEfetivo > 0) {
        poupancaTotal += val - c.precoEfetivo;
      }
    } else {
      ativosCount += 1;
    }
  });

  const mediaValorContrato = totalContratos > 0 ? totalPrecoContratual / totalContratos : 0;

  values.sort((a, b) => a - b);
  const medianaValorContrato =
    values.length === 0
      ? 0
      : values.length % 2 === 1
      ? values[Math.floor(values.length / 2)]
      : (values[values.length / 2 - 1] + values[values.length / 2]) / 2;

  const rankedAreas = AREA_ORDER.filter((a) => despesaPorArea[a].count > 0).sort(
    (a, b) => despesaPorArea[b].value - despesaPorArea[a].value
  );
  const topAreas = rankedAreas.slice(0, 5);
  const areasAtivas = rankedAreas.length;
  const indiceConcentracaoAreas =
    totalPrecoContratual > 0 && rankedAreas.length > 0
      ? (despesaPorArea[rankedAreas[0]].value / totalPrecoContratual) * 100
      : 0;

  const areaPorProcedimento = rankedAreas.map((area) => ({
    area,
    shortLabel: AREA_META[area].shortLabel,
    'Ajuste Direto': Number((areaProcTemp[area]?.['Ajuste Direto'] || 0).toFixed(2)),
    'Consulta Prévia': Number((areaProcTemp[area]?.['Consulta Prévia'] || 0).toFixed(2)),
    'Concurso Público': Number((areaProcTemp[area]?.['Concurso Público'] || 0).toFixed(2)),
    'Acordo-Quadro / Outros': Number(
      (areaProcTemp[area]?.['Acordo-Quadro / Outros'] || 0).toFixed(2)
    ),
    total: Number((areaProcTemp[area]?.total || 0).toFixed(2)),
  }));

  const evolucaoMensal = Object.entries(despesaMensalTemp)
    .map(([mes, info]) => ({
      mes,
      valor: Number(info.total.toFixed(2)),
      count: info.count,
      sortKey: info.dateSortKey,
      byArea: info.byArea,
    }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  const evolucaoAnual = Object.entries(despesaAnualTemp)
    .map(([ano, info]) => ({
      ano,
      valor: Number(info.total.toFixed(2)),
      count: info.count,
      media: info.count > 0 ? Number((info.total / info.count).toFixed(2)) : 0,
      byArea: info.byArea,
    }))
    .sort((a, b) => a.ano.localeCompare(b.ano));

  const principaisAdjudicatarias = Object.values(fornecedoresTemp)
    .map((f) => ({
      nome: f.nome,
      nif: f.nif,
      valorTotal: Number(f.total.toFixed(2)),
      quantidade: f.count,
    }))
    .sort((a, b) => b.valorTotal - a.valorTotal)
    .slice(0, 8);

  return {
    totalContratos,
    totalPrecoContratual,
    totalPrecoEfetivo,
    mediaValorContrato,
    medianaValorContrato,
    fornecedoresUnicos: Object.keys(fornecedoresTemp).length,
    areasAtivas,
    indiceConcentracaoAreas,
    maxValorContrato,
    despesaPorArea,
    areaPorProcedimento,
    procedimentosStats,
    tipoContratoStats,
    faixasValor: faixasBuckets.map((b) => ({
      faixa: b.label,
      count: b.count,
      value: Number(b.value.toFixed(2)),
    })),
    evolucaoMensal,
    evolucaoAnual,
    topAreas,
    principaisAdjudicatarias,
    cumprimentoPrazos: {
      concluidos: concluidosCount,
      ativos: ativosCount,
      poupancaTotal,
      comPrecoEfetivo,
    },
    intervaloDatas: {
      inicio: minDate ? formatShortDatePt(minDate) : null,
      fim: maxDate ? formatShortDatePt(maxDate) : null,
    },
    anosPresentes: [...yearsSet].sort((a, b) => b - a),
  };
}

// Adapts an API contract response to PublicContract
export function adaptBaseApiContractToPublicContract(
  apiContract: any,
  index: number
): PublicContract {
  const id = String(apiContract.id || index + 1);
  const objeto = cleanHtmlText(
    String(
      apiContract.objeto ||
        apiContract.objetoContrato ||
        apiContract.object ||
        apiContract.description ||
        ''
    )
  );
  const procedimento = cleanHtmlText(
    String(
      apiContract.procedimento ||
        apiContract.tipoProcedimento ||
        apiContract.procedure ||
        apiContract.procedureType ||
        ''
    )
  );
  const tipoContrato = cleanMultiLineDedupe(
    String(apiContract.tipoContrato || apiContract.contractType || '')
  );
  const cpv = cleanHtmlText(String(apiContract.cpv || apiContract.cpvCode || ''));
  const cpvDesignacao = cleanHtmlText(
    String(
      apiContract.cpvDesignacao ||
        apiContract.cpvDesignation ||
        apiContract.cpv_designacao ||
        ''
    )
  );
  const cpvValor = Number(apiContract.cpvValor || apiContract.cpv_valor || 0);

  let adjudicante = '';
  if (Array.isArray(apiContract.adjudicantes)) {
    adjudicante = apiContract.adjudicantes
      .map((a: any) => `${a.nome || a.designacao} (${a.nif || a.id})`)
      .join('; ');
  } else if (apiContract.adjudicante) {
    adjudicante =
      typeof apiContract.adjudicante === 'object'
        ? `${apiContract.adjudicante.nome || apiContract.adjudicante.designacao} (${apiContract.adjudicante.nif || apiContract.adjudicante.id})`
        : String(apiContract.adjudicante);
  }

  let adjudicataria = '';
  if (Array.isArray(apiContract.adjudicatarias)) {
    adjudicataria = apiContract.adjudicatarias
      .map((a: any) => `${a.nome || a.designacao} (${a.nif || a.id})`)
      .join('; ');
  } else if (apiContract.adjudicataria) {
    adjudicataria =
      typeof apiContract.adjudicataria === 'object'
        ? `${apiContract.adjudicataria.nome || apiContract.adjudicataria.designacao} (${apiContract.adjudicataria.nif || apiContract.adjudicataria.id})`
        : String(apiContract.adjudicataria);
  } else if (apiContract.adjudicatariasSignatarias) {
    adjudicataria = String(apiContract.adjudicatariasSignatarias);
  }

  const dataPublicacao = cleanHtmlText(
    String(apiContract.dataPublicacao || apiContract.publicationDate || '')
  );
  const dataCelebracao = cleanHtmlText(
    String(
      apiContract.dataCelebracao ||
        apiContract.signingDate ||
        apiContract.dataCelebracaoContrato ||
        ''
    )
  );
  const localExecucao = cleanMultiLineDedupe(
    String(apiContract.localExecucao || apiContract.executionPlace || '')
  );
  const causaExtincao = cleanHtmlText(
    String(apiContract.causaExtincao || apiContract.extinctionCause || '')
  );
  const dataFecho = cleanHtmlText(
    String(apiContract.dataFecho || apiContract.closingDate || '')
  );
  const rawEstado = cleanHtmlText(String(apiContract.estado || apiContract.status || ''));
  const estado = rawEstado || (causaExtincao || dataFecho ? 'Concluído' : 'Ativo');

  return {
    id,
    objeto,
    procedimento,
    tipoContrato,
    cpv,
    cpvDesignacao,
    cpvValor,
    adjudicante: cleanHtmlText(adjudicante),
    adjudicataria: cleanHtmlText(adjudicataria),
    precoContratual: Number(
      apiContract.precoContratual || apiContract.price || apiContract.preco_contratual || 0
    ),
    dataPublicacao,
    dataCelebracao,
    prazoExecucao: cleanHtmlText(
      String(apiContract.prazoExecucao || apiContract.executionPeriod || '')
    ),
    localExecucao,
    fundamentacao: cleanHtmlText(
      String(apiContract.fundamentacao || apiContract.legalBasis || '')
    ),
    causaExtincao,
    dataFecho,
    precoEfetivo: Number(
      apiContract.precoEfetivo || apiContract.precoTotalEfetivo || apiContract.actualPrice || 0
    ),
    estado,
    source: apiContract.source || 'apiaberta.pt',
    ano: extractYear(dataCelebracao, dataPublicacao),
    areaDespesa: classifyArea(objeto, cpv, cpvDesignacao),
    regiaoExecucao: extractRegion(localExecucao),
  };
}
