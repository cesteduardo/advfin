/**
 * Leitura de normas publicadas no Planalto (planalto.gov.br/ccivil_03).
 *
 * Puro: recebe o HTML, devolve os artigos vigentes no texto compilado.
 * Remove o que o Planalto mostra tachado (redação revogada ou alterada) e as
 * notas entre parênteses de alteração. O resultado entra na base como
 * 'rascunho': quem decide o rótulo final e a vigência de cada artigo é o curador.
 */

/** Decodifica respeitando o charset declarado (o Planalto ainda usa windows-1252 em muitas páginas). */
export function decodificar(bytes, contentType = "") {
  const doCabecalho = /charset=([\w-]+)/i.exec(contentType)?.[1];
  const ascii = new TextDecoder("latin1").decode(bytes.slice(0, 2048));
  const doHtml = /<meta[^>]+charset=["']?([\w-]+)/i.exec(ascii)?.[1];
  const declarado = (doCabecalho || doHtml || "").toLowerCase();
  // A Câmara grava em UTF-8 páginas que declaram windows-1252 ("redaÃ§Ã£o"). Texto com acento em
  // Windows-1252 quase nunca é UTF-8 válido; então UTF-8 válido vence a declaração.
  if (declarado && declarado !== "utf-8") {
    try {
      const t = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (/[^\x00-\x7f]/.test(t)) return t;
    } catch {
      /* não é UTF-8: vale o declarado */
    }
  }
  if (declarado) return new TextDecoder(declarado === "iso-8859-1" ? "windows-1252" : declarado).decode(bytes);
  // Sem charset declarado (caso de muitas páginas antigas do Planalto, feitas no FrontPage):
  // UTF-8 se os bytes forem UTF-8 válido; senão Windows-1252, que é o que essas páginas usam.
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

const ENTIDADES = { nbsp: " ", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", hellip: "…", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ordm: "º", ordf: "ª", sect: "§", ndash: "–", mdash: "—", laquo: "«", raquo: "»" };

const DIACRITICOS = { acute: "\u0301", grave: "\u0300", circ: "\u0302", tilde: "\u0303", cedil: "\u0327", uml: "\u0308" };

/** "&#150;" no Planalto é o travessão do Windows-1252 (bytes 128 a 159), não um caractere de controle. */
const CP1252 = new TextDecoder("windows-1252");
const caractere = (n) => (n >= 128 && n <= 159 ? CP1252.decode(new Uint8Array([n])) : String.fromCodePoint(n));

/**
 * O que a página traz depois do texto da norma e que não pertence ao último artigo: o fecho
 * ("Brasília, 10 de janeiro de 2002; 181º da Independência..."), as assinaturas, o aviso do
 * Planalto e o índice. Corta a partir do fecho.
 */
const FECHO = /\s(?:Bras[ií]lia|Rio de Janeiro|S[aã]o Paulo|Pal[aá]cio dos Bandeirantes|Senado Federal),?\s+(?:em\s+)?\d{1,2}\s*[º°o]?\s+de\s+[a-zç]+\s+de\s+\d{4}[\s\S]*$|\s*Este texto n[aã]o substitui o publicado[\s\S]*$/;

/**
 * Títulos da estrutura (CAPÍTULO V, Seção I...) que ficam colados no fim do artigo anterior.
 * Só sai o que vem depois da última pontuação e começa por um desses títulos.
 */
const TITULOS_NO_FIM = /([.;:)])["”]?\s+["“]?\s*(?:LIVRO|PARTE|T[IÍ]TULO|TITULO|SUBT[IÍ]TULO|CAP[IÍ]TULO|CAPITULO|SE[CÇ][AÃ]O|Se[cç][aã]o|SUBSE[CÇ][AÃ]O|Subse[cç][aã]o)\s+(?:[IVXLC]+\b|[ÚU]NIC[OA]\b|GERAL\b|ESPECIAL\b|COMPLEMENTAR\b)[^.;:]*$/;

/** Notas de alteração do Planalto: "(Redação dada pela Lei Complementar nº 227, de 2026)". */
export const NOTA = /\(\s*(?:Reda[cç][aã]o\s+dada|Inclu[ií]d[oa]|Revogad[oa]|Vide|Regulamento|Vig[eê]ncia|Produ[cç][aã]o\s+de\s+efeitos?)[^)]*\)/gi;

/**
 * Notas da Legislação Informatizada da Câmara (www2.camara.leg.br/legin, "texto atualizado"):
 * "(Parágrafo acrescido pela Lei nº 12.973, de 13/5/2014)", "(Inciso com redação dada pelo
 * Decreto nº 13.075, de 2026)", "(Revogado pela ...)", "(“Caput” do artigo com redação dada ...)",
 * "(VETADO na Lei ...)", "(Inciso retificado no DOU ...)". A Câmara já tira a redação antiga do
 * texto; o que sobra é a nota, que vai para "notas" como as do Planalto. Admite um nível de
 * parênteses dentro da nota ("(... em vigor em 1/1/2015 (vide art. 119))").
 */
export const NOTA_CAMARA = /\(\s*(?:[^()]{0,60}?\s)?(?:acrescid[oa]s?|(?:com\s+)?(?:nova\s+)?reda[cç][aã]o\s+dada|com\s+reda[cç][aã]o|revogad[oa]s?|retificad[oa]s?|republicad[oa]s?|transformad[oa]s?|renumerad[oa]s?|VETAD[OA]S?\s+n[ao]|vetad[oa]s?\s+pel[oa]|declarad[oa]s?\s+inconstitucional|suspens[oa]s?\s+pel[oa]|Vide|Valores\s+alterados|Regulamento|Vig[eê]ncia|Produ[cç][aã]o\s+de\s+efeitos?)\b[^()]*(?:\([^()]*\)[^()]*)*\)/gi;

/**
 * A Câmara gera o texto atualizado pelo LibreOffice, que quebra a linha do código-fonte no meio
 * da frase ("Art.\n127. O CGIBS..."). A quebra não é parágrafo: vira espaço antes da leitura.
 */
export const juntarLinhasDoFonte = (html) => html.replace(/[\r\n]+/g, " ");

/**
 * HTML do Planalto em texto corrido. Com manterNotas, as notas de alteração ficam no
 * texto para que artigos() as guarde à parte (o curador usa a nota para datar a versão).
 */
/**
 * Redação revogada marcada por estilo, e não por <strike>: style="text-decoration:line-through"
 * no próprio elemento ou numa classe declarada no <style> da página (span.msoDel, do Word).
 * Sai o elemento inteiro, até o fechamento correspondente.
 */
export function tirarTachadoPorEstilo(html) {
  const classes = new Set();
  for (const bloco of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi))
    for (const regra of bloco[1].matchAll(/([^{}]+)\{([^}]*)\}/g))
      if (/line-through/i.test(regra[2])) for (const c of regra[1].matchAll(/\.([\w-]+)/g)) classes.add(c[1].toLowerCase());
  const abre = /<([a-z][a-z0-9]*)\b([^>]*)>/gi;
  const tachado = (attrs) =>
    /style\s*=\s*["'][^"']*line-through/i.test(attrs) ||
    [...(/class\s*=\s*["']?([^"'>]+)/i.exec(attrs)?.[1] ?? "").toLowerCase().split(/\s+/)].some((c) => classes.has(c));
  let saida = "";
  let pos = 0;
  abre.lastIndex = 0;
  let m;
  while ((m = abre.exec(html))) {
    if (/^(style|script)$/i.test(m[1]) || !tachado(m[2]) || m[0].endsWith("/>")) continue;
    const nome = m[1].toLowerCase();
    const marca = new RegExp(`<(/?)${nome}\\b[^>]*>`, "gi");
    marca.lastIndex = m.index + m[0].length;
    let nivel = 1;
    let fim = html.length;
    let k;
    while ((k = marca.exec(html))) {
      nivel += k[1] ? -1 : 1;
      if (nivel === 0) {
        fim = k.index + k[0].length;
        break;
      }
    }
    saida += html.slice(pos, m.index) + " ";
    pos = fim;
    abre.lastIndex = fim;
  }
  return saida + html.slice(pos);
}

export function textoLimpo(html, { manterNotas = false, nota = NOTA } = {}) {
  const t = tirarTachadoPorEstilo(html)
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(strike|s|del)\b[\s\S]*?<\/\1>/gi, " ") // redação revogada
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => caractere(Number(n)))
    .replace(/&([a-zA-Z])(acute|grave|circ|tilde|cedil|uml);/g, (_, l, d) => (l + DIACRITICOS[d]).normalize("NFC"))
    .replace(/&(\w+);/g, (m, n) => ENTIDADES[n.toLowerCase()] ?? m)
  ;
  return (manterNotas ? t : t.replace(nota, " "))
    .replace(/[ \t ]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

/**
 * Norma de destino de uma alteração, lida na frase que abre o artigo: "A Constituição
 * Federal passa a vigorar...", "O Ato das Disposições... passa a vigorar acrescido...",
 * "A Lei Complementar nº 87, de 13 de setembro de 1996, passa a vigorar...".
 */
export function destinoDaAlteracao(texto) {
  if (/Ato das Disposi[cç][oõ]es Constitucionais Transit[oó]rias/i.test(texto)) return "ADCT";
  if (/Constitui[cç][aã]o Federal/i.test(texto) && /passa(?:m)? a vigorar|com as seguintes altera/i.test(texto)) return "CF";
  const m = /(Lei Complementar|Decreto-Lei|Lei)\s+n[ºo°.]*\s*([\d.]+)\s*,\s*de\s+[^,]*?(\d{4})/i.exec(texto);
  if (m && /passa(?:m)? a vigorar|alterad|acrescid/i.test(texto)) {
    const sigla = /complementar/i.test(m[1]) ? "LC" : /decreto/i.test(m[1]) ? "DL" : "Lei";
    return `${sigla} ${m[2]}/${m[3]}`;
  }
  return null;
}

/**
 * Quebra em artigos. Cada artigo leva seus parágrafos, incisos e alíneas até o
 * próximo "Art. N". Rótulo: "art. 125", "art. 9º", "art. 156-A".
 *
 * Artigo entre aspas é texto que a norma insere em OUTRA norma (a EC 132 reescreve a
 * Constituição e acrescenta artigos ao ADCT; a LC 214 altera leis antigas). Ele ganha o
 * prefixo do destino, lido no artigo que o introduz: "CF, art. 156-A", "ADCT, art. 125",
 * "LC 87/1996, art. 12". Sem destino reconhecível, fica "alteração, art. N" para o curador.
 *
 * Cada item traz as notas de alteração do Planalto quando o texto veio com manterNotas.
 */
export function artigos(texto, { nota = NOTA } = {}) {
  // "Art. 1º" (federal) e "Artigo 1º" (leis e decretos de São Paulo).
  // Números com ponto de milhar ("Art. 2.046" no Código Civil, "Art. 1.072" no CPC).
  // "Art. 8º -A." (com espaço antes do hífen, LC 116 e Lei 9.718) é o art. 8º-A, não o 8º.
  // Algumas páginas (LC 214, Lei 4.502) trazem "Art . 2º" no meio da linha, com espaço antes
  // do ponto: é cabeçalho de artigo (remissão escreve "art. 2º", em minúscula e sem espaço).
  texto = texto.replace(/([^\n])[ \t]+(?=Art[ \t]+\.[ \t]*\d)/g, "$1\n");
  // Artigo que começa na mesma linha em que a citação anterior fecha ('...regulamento." Art. 3º A Lei
  // nº 9.249...', publicação original na Câmara): fecho de aspas seguido de "Art. N" e maiúscula.
  texto = texto.replace(/(["”](?:[ \t]*\((?:NR|AC)\))?)[ \t]+(?=Art\.[ \t]*\d+[ \t]*[º°o]?[ \t.\-–]*[A-ZÀ-Ú])/g, "$1\n");
  const re = /(?:^|\n)\s*(["“]?)\s*Art(?:igo|\s*\.)\s*(\d{1,3}(?:\.\d{3})+|\d+)\s*([º°o])?(?:[ \t]*(-[A-Z])(?![a-zà-ú]))?\s*[.\-–—]?\s+/g;
  const marcas = [...texto.matchAll(re)];
  let destino = null;
  // Citação aberta antes de um título ('..." "CAPÍTULO II-A ... Art. 323-G'): os artigos seguintes
  // continuam dentro das aspas, embora não comecem por elas, até o que fecha ('...." (NR)').
  let continuacao = false;
  const lista = [];
  marcas.forEach((m, i) => {
    const ini = m.index + m[0].length;
    const fim = i + 1 < marcas.length ? marcas[i + 1].index : texto.length;
    const n = Number(m[2].replace(/\./g, ""));
    const bruto = texto.slice(ini, fim);
    const citado = Boolean(m[1]) || continuacao;
    if (citado && /["”]\s*(?:\((?:NR|AC)\))?\s*$/.test(bruto.trim())) continuacao = false;
    if (/(?:["”]|:|\((?:NR|AC)\))\s+["“]\s*(?:LIVRO|PARTE|T[IÍ]TULO|SUBT[IÍ]TULO|CAP[IÍ]TULO|SE[CÇ][AÃ]O|Se[cç][aã]o|SUBSE[CÇ][AÃ]O|Subse[cç][aã]o)\s[^"“”]*$/.test(bruto)) continuacao = true;
    const notas = [...bruto.matchAll(nota)].map((x) => x[0].replace(/\s+/g, " ").trim());
    const corpo = bruto
      .replace(nota, " ")
      .replace(/\s*\n\s*/g, " ")
      .replace(/\s+/g, " ")
      .replace(/["”]\s*\(NR\)\s*$/, "")
      .replace(/\s*\(NR\)\s*$/, "")
      .replace(/["”]\s*$/, "")
      .replace(/([;:,.])(?:\s+\.)+(?=\s|$)/g, "$1") // ponto que ficou sozinho quando a nota saiu
      .replace(FECHO, "")
      .replace(TITULOS_NO_FIM, "$1")
      .replace(/\s*\bVig[eê]ncia\s*$/, "") // link "Vigência" que sobra ao lado de uma nota
      .trim();
    const base = `art. ${String(n).replace(/\B(?=(\d{3})+$)/g, ".")}${n < 10 ? "º" : ""}${m[4] ?? ""}`;
    if (!citado) destino = destinoDaAlteracao(corpo);
    const rotulo = citado ? `${destino ?? "alteração"}, ${base}` : base;
    if (/[\p{L}\d]/u.test(corpo)) lista.push({ rotulo, numero: n, texto: corpo, notas, citado, destino: citado ? destino : null, introducao: false });
  });
  // "A Constituição Federal passa a vigorar com as seguintes alterações:" só anuncia o que vem
  // entre aspas. Não serve de fonte; a ingestão pula.
  lista.forEach((a, i) => {
    a.introducao = !a.citado && Boolean(lista[i + 1]?.citado) && /:\s*$/.test(a.texto);
  });
  return lista;
}

/** O artigo de vigência da própria norma ("Esta Lei entra em vigor..."), para orientar o curador. */
export function artigoDeVigencia(lista) {
  return [...lista].reverse().find((a) => !a.citado && /entra(?:m)? em vigor/i.test(a.texto)) ?? null;
}

/**
 * Baixa uma página do Planalto, com nova tentativa em falha de rede. O Planalto às vezes
 * recusa clientes sem cara de navegador; o cabeçalho abaixo resolve na maioria das vezes.
 * Se continuar recusando, salve a página pelo navegador e use --arquivo / --pasta.
 */
export async function baixar(url, tentativas = 3) {
  let ultimo;
  for (let i = 0; i < tentativas; i++) {
    try {
      const r = await fetch(url, {
        headers: {
          "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 advfin-ingestao/1.1",
          accept: "text/html,application/xhtml+xml",
        },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return decodificar(new Uint8Array(await r.arrayBuffer()), r.headers.get("content-type") ?? "");
    } catch (e) {
      ultimo = e;
      await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
    }
  }
  throw new Error(`não consegui baixar ${url}: ${ultimo?.message}`);
}

/**
 * Recorte de uma página grande: só o trecho depois de um marco ("desde", para o ADCT) ou antes de um marco ("ATO DAS DISPOSIÇÕES
 * CONSTITUCIONAIS TRANSITÓRIAS" na Constituição) e só os artigos de uma faixa (145 a 162,
 * o Sistema Tributário Nacional). Artigos entre aspas não entram no recorte por número.
 */
export function recortar(texto, { desde, ate, artigos: faixa } = {}) {
  let t = texto;
  // Marcos são títulos em caixa alta: a busca diferencia maiúsculas para não parar numa
  // menção corrida ("...do Ato das Disposições Constitucionais Transitórias") no meio do texto.
  if (desde) {
    const achados = [...t.matchAll(new RegExp(desde, "g"))];
    const ultimo = achados.at(-1);
    if (ultimo) t = t.slice(ultimo.index + ultimo[0].length);
  }
  if (ate) {
    const i = t.search(new RegExp(ate));
    if (i > 0) t = t.slice(0, i);
  }
  return { texto: t, faixa: faixa ?? null };
}

export function dentroDaFaixa(item, faixa) {
  if (!faixa) return true;
  return !item.citado && item.numero >= faixa[0] && item.numero <= faixa[1];
}

/**
 * Documento sem artigos (solução de consulta, parecer, ato declaratório): um único
 * dispositivo com a ementa. Procura "Ementa" ou "Assunto:" e para em "Dispositivos Legais".
 */
export function ementaDoDocumento(texto) {
  const t = texto.replace(/\s+/g, " ").trim();
  const ini = t.search(/\b(EMENTA|Ementa|ASSUNTO|Assunto)\s*:?/);
  let corpo = ini >= 0 ? t.slice(ini) : t;
  const fim = corpo.search(/\b(Dispositivos Legais|DISPOSITIVOS LEGAIS|RELATÓRIO|Relatório)\b/);
  if (fim > 40) corpo = corpo.slice(0, fim);
  return corpo.replace(/^(EMENTA|Ementa)\s*:?\s*/, "").slice(0, 6000).trim();
}
