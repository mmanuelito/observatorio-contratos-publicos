// Meta tags por entidade no HTML inicial (sem JavaScript).
//
// As páginas /entidade/<NIF> são servidas pela SPA (rewrite para /index.html),
// por isso o HTML inicial trazia o título e as meta tags genéricos da página
// principal. Crawlers que não executam JavaScript (pré-visualizações de links,
// alguns crawlers de IA) viam só esse texto genérico, igual para todas as
// entidades do sitemap.
//
// Este Edge Middleware interceta apenas /entidade/<NIF de 9 dígitos>, obtém o
// nome da entidade na API própria (/api/entity/<NIF>, que resolve a partir do
// registo local e da API Aberta) e reescreve título, meta description,
// canonical, Open Graph e Twitter Card, acrescentando ainda um bloco JSON-LD
// específico da entidade. O resto do HTML (incluindo Google Analytics com
// consentimento e a verificação do Search Console) fica intacto, e a SPA
// continua a arrancar normalmente no navegador.
//
// Se o nome não puder ser obtido, usa-se um texto honesto só com o NIF —
// nunca se inventa um nome. Qualquer falha devolve `undefined`, ou seja, o
// comportamento anterior (HTML genérico da SPA).

const SITE_ORIGIN = "https://observatorio-contratos-publicos.vercel.app";
const SITE_NAME = "Observatório de Contratos Públicos";

// Palavras que ficam em minúsculas ao normalizar nomes vindos em maiúsculas
// do registo de NIF (ex.: "SERVICOS MUNICIPALIZADOS DE AGUA E TRANSPORTES...").
const SMALL_WORDS = new Set([
  "de", "da", "do", "das", "dos", "e", "em", "a", "o", "as", "os",
  "para", "com", "ao", "à", "aos", "às", "no", "na", "nos", "nas",
]);

// Siglas que devem manter-se em maiúsculas.
const ACRONYMS = new Set([
  "EPE", "SA", "IP", "ULS", "SNS", "INEM", "ARS", "IPO", "SPMS", "CCP",
  "EM", "EIM", "CRL", "LDA", "ACE", "AE", "ES", "EB", "IPSS", "SCM",
  "GNR", "PSP", "PJ", "AT", "INE", "DGS", "AMA", "IMT", "APDL", "APA",
]);

// Acentos frequentes em nomes do registo de NIF, que vêm sem diacríticos.
const ACCENT_WORDS = {
  MUNICIPIO: "Município",
  CAMARA: "Câmara",
  SAUDE: "Saúde",
  ACAO: "Ação",
  ASSOCIACAO: "Associação",
  FUNDACAO: "Fundação",
  FEDERACAO: "Federação",
  MISERICORDIA: "Misericórdia",
  EDUCACAO: "Educação",
  SEGURANCA: "Segurança",
  DIRECAO: "Direção",
  AGENCIA: "Agência",
  REGIAO: "Região",
  UNIAO: "União",
  AGUAS: "Águas",
  AGUA: "Água",
  SERVICOS: "Serviços",
  SERVICO: "Serviço",
  PUBLICOS: "Públicos",
  PUBLICO: "Público",
  POLITECNICO: "Politécnico",
  POLITECNICA: "Politécnica",
  SAO: "São",
  JOAO: "João",
  ANTONIO: "António",
  SEBASTIAO: "Sebastião",
  EVORA: "Évora",
  AGUEDA: "Águeda",
  OBIDOS: "Óbidos",
  SANTAREM: "Santarém",
  SETUBAL: "Setúbal",
  BRAGANCA: "Bragança",
  GUIMARAES: "Guimarães",
  FAMALICAO: "Famalicão",
  PORTIMAO: "Portimão",
  COVILHA: "Covilhã",
  LOULE: "Loulé",
  NAZARE: "Nazaré",
  LOUSA: "Lousã",
  REGUA: "Régua",
  PACOS: "Paços",
  POVOA: "Póvoa",
  GRANDOLA: "Grândola",
  ALCACER: "Alcácer",
  OLHAO: "Olhão",
  ALCOBACA: "Alcobaça",
  FIGUEIRO: "Figueiró",
  GOIS: "Góis",
  MERTOLA: "Mértola",
  TABUA: "Tábua",
  TABUACO: "Tabuaço",
  VALPACOS: "Valpaços",
  SINES: "Sines",
  BELEM: "Belém",
};

function prettifyName(rawName) {
  const name = String(rawName || "").trim().replace(/\s+/g, " ");
  if (!name) return "";
  // Nomes já com maiúsculas e minúsculas (registo local) ficam como estão.
  if (/[a-zà-öø-ÿ]/.test(name)) return name;
  return name
    .split(" ")
    .map((word, index) => {
      const bare = word.replace(/[^A-Za-zÀ-ÖØ-Þ]/g, "");
      if (ACRONYMS.has(bare)) return word;
      if (ACCENT_WORDS[bare]) {
        return word.replace(bare, ACCENT_WORDS[bare]);
      }
      const lower = word.toLowerCase();
      if (index > 0 && SMALL_WORDS.has(lower.replace(/[^a-zà-öø-ÿ]/g, ""))) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Substitui o atributo content de uma meta tag identificada por name/property,
// tolerando atributos em várias linhas e em qualquer ordem.
function replaceMetaContent(html, attr, key, value) {
  const pattern = new RegExp(
    `(<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*\\bcontent=["'])[^"']*(["'])`,
    "i"
  );
  if (pattern.test(html)) {
    return html.replace(pattern, `$1${escapeHtml(value)}$2`);
  }
  const reversed = new RegExp(
    `(<meta\\b[^>]*\\bcontent=["'])[^"']*(["'][^>]*\\b${attr}=["']${key}["'])`,
    "i"
  );
  return html.replace(reversed, `$1${escapeHtml(value)}$2`);
}

function buildEntityJsonLd({ nif, name, title, description, url }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: "pt-PT",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        about: { "@id": `${url}#entidade` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "GovernmentOrganization",
        "@id": `${url}#entidade`,
        name,
        taxID: nif,
        url,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: `${SITE_ORIGIN}/`,
          },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };
  // Evita fechar a tag script a partir de texto vindo da API.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function rewriteEntityHtml(html, { nif, rawName }) {
  const knownName = prettifyName(rawName);
  const name = knownName || `Entidade NIF ${nif}`;
  const url = `${SITE_ORIGIN}/entidade/${nif}`;
  const title = `${name} — Contratos Públicos | Observatório`;
  const description = knownName
    ? `Contratos públicos de ${name} (NIF ${nif}) no Portal BASE: ` +
      `valores, procedimentos, adjudicatárias e áreas de investimento, ` +
      `com histórico anual no ${SITE_NAME}.`
    : `Contratos públicos da entidade com o NIF ${nif} no Portal BASE: ` +
      `valores, procedimentos, adjudicatárias e áreas de investimento, ` +
      `com histórico anual no ${SITE_NAME}.`;

  let out = html.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${escapeHtml(title)}</title>`
  );
  out = replaceMetaContent(out, "name", "description", description);
  out = replaceMetaContent(out, "property", "og:title", title);
  out = replaceMetaContent(out, "property", "og:description", description);
  out = replaceMetaContent(out, "property", "og:url", url);
  out = replaceMetaContent(out, "name", "twitter:title", title);
  out = replaceMetaContent(out, "name", "twitter:description", description);
  out = out.replace(
    /(<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["'])[^"']*(["'])/i,
    `$1${url}$2`
  );

  const jsonLd = buildEntityJsonLd({ nif, name, title, description, url });
  const block =
    `\n    <!-- Structured Data (JSON-LD) da entidade ${nif} -->\n` +
    `    <script type="application/ld+json">${jsonLd}</script>\n  `;
  out = out.replace(/<\/head>/i, `${block}</head>`);
  return out;
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default async function middleware(request) {
  try {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/entidade\/(\d{9})\/?$/);
    if (!match) return undefined;
    const nif = match[1];

    const [htmlRes, entityRes] = await Promise.all([
      fetchWithTimeout(new URL("/index.html", url.origin), 5000),
      fetchWithTimeout(new URL(`/api/entity/${nif}`, url.origin), 4000).catch(
        () => null
      ),
    ]);
    if (!htmlRes.ok) return undefined;
    const html = await htmlRes.text();
    if (!html.includes("</head>")) return undefined;

    let rawName = "";
    if (entityRes && entityRes.ok) {
      const entity = await entityRes.json().catch(() => null);
      const candidate = entity && typeof entity.name === "string"
        ? entity.name.trim()
        : "";
      // A API devolve "Entidade NIF <nif>" quando não conhece o nome;
      // nesse caso mantém-se o fallback só com o NIF.
      if (candidate && candidate !== `Entidade NIF ${nif}`) {
        rawName = candidate;
      }
    }

    return new Response(rewriteEntityHtml(html, { nif, rawName }), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        // 1 hora fresco na CDN, depois serve a cópia enquanto revalida.
        // O HTML referencia assets com hash; uma janela curta evita servir
        // referências antigas depois de um novo deploy.
        "Cache-Control":
          "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    // Em caso de falha, comportamento anterior: HTML genérico da SPA.
    return undefined;
  }
}

export const config = {
  matcher: ["/entidade/:path*"],
};
