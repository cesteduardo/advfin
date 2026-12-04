/**
 * Base ampliada da demonstração estática: as normas do catálogo, lidas do texto oficial
 * por scripts/gerar-base-estatica.mjs e servidas em /base (public/base).
 *
 * O navegador baixa primeiro o índice (lista de normas e radical → partes) e, a cada
 * pergunta, só as partes onde os termos aparecem. Cada parte baixada fica em memória.
 * Tudo entra como "em_revisao" (não conferido pelo curador), com vigência provisória.
 * Sem índice publicado (ou sem rede), a busca segue só com a base embutida.
 */
import { BASE_LOCAL, recuperarLocal } from "./base-local";
import { ADERENCIA_MINIMA, SINONIMOS, aderencia, palavrasDoTrecho, radical, termosDaPergunta } from "./termos";
import { normalizar } from "./verificador";
import type { Trecho } from "./tipos";

export interface NormaAmpliada {
  id: string;
  norma: string;
  ementa: string;
  url: string;
  grupo: string;
  vigenciaInicio: string;
  dispositivos: number;
}

export interface IndiceAmpliado {
  versao: number;
  geradoEm: string;
  normas: NormaAmpliada[];
  partes: { arquivo: string; norma: string; dispositivos: number }[];
  termos: Record<string, number[]>;
}

interface DispositivoAmpliado {
  id: string;
  rotulo: string;
  texto: string;
}

const prefixo = () => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/base`;

let indice: Promise<IndiceAmpliado | null> | null = null;
const partes = new Map<string, Promise<DispositivoAmpliado[]>>();

export function carregarIndice(buscar: typeof fetch = fetch): Promise<IndiceAmpliado | null> {
  indice ??= buscar(`${prefixo()}/indice.json`)
    .then((r) => (r.ok ? (r.json() as Promise<IndiceAmpliado>) : null))
    .catch(() => null)
    .then((i) => {
      if (!i) indice = null; // tenta de novo na próxima pergunta
      return i;
    });
  return indice;
}

function carregarParte(arquivo: string, buscar: typeof fetch): Promise<DispositivoAmpliado[]> {
  let p = partes.get(arquivo);
  if (!p) {
    p = buscar(`${prefixo()}/${arquivo}`)
      .then((r) => (r.ok ? r.json() : { dispositivos: [] }))
      .then((j: { dispositivos: DispositivoAmpliado[] }) => j.dispositivos)
      .catch(() => {
        partes.delete(arquivo);
        return [];
      });
    partes.set(arquivo, p);
  }
  return p;
}

/** Radicais da pergunta, com as siglas expandidas (CBS → 195), como na base embutida. */
function radicaisDaPergunta(pergunta: string): string[] {
  return [...new Set(termosDaPergunta(pergunta).flatMap((t) => [t, ...(SINONIMOS[t] ?? [])]).map(radical))];
}

/**
 * Temas que apontam a norma de referência. Sem isso, normas longas (LC 214, RIR, CC) contêm
 * quase toda palavra e tomam o lugar da lei própria do assunto: "ISS" caía no RIR, não na
 * LC 116. A pergunta casa com o padrão (texto sem acento, minúsculo) e as partes dessas normas
 * entram na leitura, com peso maior no ranking. Lista de domínio, mantida pelo curador.
 */
export const TEMAS: { padrao: RegExp; normas: string[] }[] = [
  { padrao: /\b(ibs|cbs|imposto seletivo|split payment|cashback|cesta basica|comite gestor|cgibs|nanoempreendedor|lc 214|reforma tributaria|regimes? diferenciados?|aliquotas? de referencia|ano[- ]teste|de teste|202[6-9]|203[0-3])\b/, normas: ["lc-214-2025", "ec-132-2023", "cf-1988-adct-1988"] },
  { padrao: /\b(comite gestor|cgibs|itcmd|causa mortis|contencioso (administrativo )?do ibs|distribuicao do produto da arrecadacao)\b/, normas: ["lc-227-2026"] },
  { padrao: /\b(regulamento da cbs|decreto 12\.?955)\b/, normas: ["decreto-12955-2026"] },
  { padrao: /\b(codigo de defesa do contribuinte|devedor contumaz|bom pagador)\b/, normas: ["lc-225-2026"] },
  { padrao: /\b(altas rendas|tributacao minima|imposto minimo|lucros e dividendos|dividendos)\b/, normas: ["lei-15270-2025", "lei-9250-1995", "lei-9249-1995"] },
  { padrao: /\b(cautelar fiscal)\b/, normas: ["lei-8397-1992"] },
  { padrao: /\b(voto de qualidade|empate no carf)\b/, normas: ["lei-14689-2023", "decreto-70235-1972"] },
  { padrao: /\b(itr|territorial rural)\b/, normas: ["lei-9393-1996"] },
  { padrao: /\b(subvenc\w*)\b/, normas: ["lei-14789-2023"] },
  { padrao: /\b(offshore|trusts?|fundos? de investimento|aplicacoes financeiras no exterior)\b/, normas: ["lei-14754-2023"] },
  { padrao: /\b(difal|diferencial de aliquota)\b/, normas: ["lc-190-2022", "lc-87-1996"] },
  { padrao: /\b(icms\b.*\bcombustive\w*|combustive\w*.*\bicms|icms monofasico)\b/, normas: ["lc-192-2022", "lc-194-2022"] },
  { padrao: /\b(icms|circulacao de mercadorias|lei kandir)\b/, normas: ["lc-87-1996", "lc-24-1975", "lc-160-2017"] },
  { padrao: /\b(iss|issqn|imposto sobre servicos)\b/, normas: ["lc-116-2003"] },
  { padrao: /\b(pis|pasep|cofins)\b/, normas: ["lei-10637-2002", "lei-10833-2003", "lei-9718-1998", "lei-10865-2004"] },
  { padrao: /\b(ipi|produtos industrializados)\b/, normas: ["lei-4502-1964", "decreto-7212-2010"] },
  { padrao: /\b(irpj|lucro presumido|lucro real|juros sobre (o )?capital proprio)\b/, normas: ["lei-9249-1995", "lei-9430-1996", "decreto-9580-2018"] },
  { padrao: /\bcsll\b/, normas: ["lei-7689-1988", "lei-9249-1995"] },
  { padrao: /\b(irpf|imposto de renda da pessoa fisica)\b/, normas: ["lei-7713-1988", "lei-9250-1995"] },
  { padrao: /\b(previdenciaria|patronal|seguridade social)\b/, normas: ["lei-8212-1991"] },
  { padrao: /\b(simples nacional|microempresa|pequeno porte|mei)\b/, normas: ["lc-123-2006"] },
  { padrao: /\b(mandado de seguranca|impetrar|impetracao)\b/, normas: ["lei-12016-2009"] },
  { padrao: /\b(execucao fiscal|embargos a execucao|divida ativa|executado)\b/, normas: ["lei-6830-1980"] },
  { padrao: /\b(auto de infracao|impugna\w*|recurso voluntario|carf|processo administrativo fiscal)\b/, normas: ["decreto-70235-1972"] },
  { padrao: /\b(transacao)\b/, normas: ["lei-13988-2020", "lei-5172-1966"] },
  { padrao: /\b(parcela\w*|cadin)\b/, normas: ["lei-10522-2002"] },
  { padrao: /\b(compensa\w* .*declaracao|per\/?dcomp)\b/, normas: ["lei-9430-1996"] },
  { padrao: /\b(multa .*oficio|lancamento de oficio)\b/, normas: ["lei-9430-1996"] },
  { padrao: /\b(crime|sonegacao)\b/, normas: ["lei-8137-1990"] },
  { padrao: /\b(sigilo bancario|dados bancarios)\b/, normas: ["lc-105-2001"] },
  { padrao: /\b(precos de transferencia)\b/, normas: ["lei-14596-2023"] },
  { padrao: /\b(personalidade juridica|codigo civil)\b/, normas: ["lei-10406-2002"] },
  { padrao: /\b(tutela|cpc|processo civil)\b/, normas: ["lei-13105-2015"] },
  { padrao: /\b(ctn|tributo|credito tributario|obrigacao tributaria|fato gerador da obrigacao|sujeito passivo|lancamento|decadencia|prescri\w*|restituicao|denuncia espontanea|solidari\w*|incorpora\w*|fundo de comercio|socio|responde pessoalmente|exigibilidade|exclusao do credito|isencao|retroagir|certidao|alienacao de bens|juros de mora|legislacao tributaria)\b/, normas: ["lei-5172-1966"] },
  { padrao: /\b(constitui\w*|competencia|limitacoes|lei complementar em materia tributaria)\b/, normas: ["cf-1988-1988", "ec-132-2023"] },
];

/** Normas de referência do tema da pergunta (ids do índice). */
export function normasDoTema(pergunta: string): Set<string> {
  const t = normalizar(pergunta);
  return new Set(TEMAS.filter((x) => x.padrao.test(t)).flatMap((x) => x.normas));
}

/**
 * Como a lei escreve o que a pergunta pede: "prazo" aparece como "30 (trinta) dias",
 * "alíquota" como "por cento". Só pesa no ranking (metade do peso do termo original).
 */
const EXPRESSOES: Record<string, string[]> = {
  prazo: ["dias", "anos"],
  aliqu: ["cento"],
  impet: ["reque"],
};

/** Aderência mínima quando a pergunta não cai em nenhum tema conhecido. */
export const ADERENCIA_SEM_TEMA = 0.6;

/** Peso de um radical: raro entre as partes pesa mais (IDF), comum quase não conta. */
const idf = (total: number, presentes: number) => Math.log(1 + total / (1 + presentes));

/**
 * As partes a ler (no máximo `maximo`): primeiro as das normas do tema que contêm algum termo,
 * depois as de maior soma de IDF dos termos da pergunta.
 */
export function escolherPartes(ix: IndiceAmpliado, pergunta: string, maximo = 4): number[] {
  const total = ix.partes.length;
  const nota = new Map<number, number>();
  for (const r of radicaisDaPergunta(pergunta)) {
    const ps = ix.termos[r] ?? [];
    for (const p of ps) nota.set(p, (nota.get(p) ?? 0) + idf(total, ps.length));
  }
  // As partes das normas do tema entram mesmo sem termo no índice (ele guarda só os radicais
  // mais úteis); entre elas, primeiro as que têm mais termos.
  const tema = normasDoTema(pergunta);
  const doTema = ix.partes.map((_, i) => i).filter((p) => tema.has(ix.partes[p].norma)).sort((a, b) => (nota.get(b) ?? 0) - (nota.get(a) ?? 0) || a - b).slice(0, maximo + 1);
  if (nota.size === 0 && doTema.length === 0) return [];
  const melhor = Math.max(0, ...nota.values());
  const outras = [...nota.entries()]
    .filter(([p, n]) => !tema.has(ix.partes[p].norma) && n >= melhor * 0.6)
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([p]) => p);
  return [...doTema, ...outras].slice(0, doTema.length ? Math.max(maximo + 2, doTema.length + 1) : maximo);
}

/**
 * Recuperação na base embutida mais a ampliada. Quando uma norma da base embutida também
 * veio da ampliada (EC 132, LC 214), vale a ampliada, que é o texto lido da página oficial.
 * Ranking: soma do IDF dos termos presentes (calculado entre os dispositivos lidos), com
 * bônus quando o termo está no começo do artigo (o caput diz do que o artigo trata) e quando
 * a norma é a de referência do tema.
 */
export async function recuperarAmpliada(pergunta: string, data: string, limite = 6, buscar: typeof fetch = fetch): Promise<Trecho[]> {
  const ix = await carregarIndice(buscar);
  if (!ix) return recuperarLocal(pergunta, data, limite);
  const ts = radicaisDaPergunta(pergunta);
  if (ts.length === 0) return [];
  const escolhidas = escolherPartes(ix, pergunta);
  const normas = new Map(ix.normas.map((n) => [n.id, n]));
  const tema = normasDoTema(pergunta);
  const temaPorNome = new Set([...tema].map((id) => normas.get(id)?.norma).filter(Boolean) as string[]);
  const candidatos: Omit<Trecho, "ref">[] = [];
  const nomesAmpliados = new Set<string>();
  const lidas = await Promise.all(escolhidas.map((i) => carregarParte(ix.partes[i].arquivo, buscar).then((ds) => ({ ds, n: normas.get(ix.partes[i].norma) }))));
  for (const { ds, n } of lidas) {
    if (!n || n.vigenciaInicio > data) continue;
    nomesAmpliados.add(n.norma);
    for (const d of ds) {
      candidatos.push({ id: d.id, norma: n.norma, ementa: n.ementa, url: n.url, rotulo: d.rotulo, texto: d.texto, vigenciaInicio: n.vigenciaInicio, vigenciaFim: null, curadoria: "em_revisao", origem: "ingestao" });
    }
  }
  const ampliadas = new Set(ix.normas.map((n) => n.norma));
  for (const d of BASE_LOCAL) {
    if (ampliadas.has(d.norma) && nomesAmpliados.has(d.norma)) continue;
    if (d.vigenciaInicio <= data && (!d.vigenciaFim || d.vigenciaFim >= data)) candidatos.push({ ...d, curadoria: "em_revisao", origem: "semente" });
  }
  const palavras = candidatos.map((d) => palavrasDoTrecho(d));
  const inicios = candidatos.map((d) => palavrasDoTrecho({ rotulo: "", texto: d.texto.slice(0, 220) }));
  const peso = new Map(ts.map((t) => [t, idf(candidatos.length, palavras.filter((p) => p.has(t)).length)]));
  const notas = candidatos.map((d, i) => {
    let nota = 0;
    for (const t of ts) {
      if (palavras[i].has(t)) nota += peso.get(t)! * (inicios[i].has(t) ? 1.5 : 1);
      else if (EXPRESSOES[t]?.some((e) => palavras[i].has(e))) nota += peso.get(t)! * 0.5;
    }
    // Norma de referência do tema vem antes das demais: quem pergunta de ICMS quer a LC 87,
    // ainda que a LC 123 também fale em "contribuinte".
    if (nota > 0 && temaPorNome.has(d.norma)) nota += 100;
    return nota;
  });
  const ordem = candidatos
    .map((d, i) => ({ d, nota: notas[i], a: aderencia(pergunta, d) }))
    // Sem tema reconhecido, a pergunta tende a estar fora da base: exige mais aderência antes de citar.
    .filter((x) => x.nota > 0 && x.a >= (tema.size ? ADERENCIA_MINIMA : ADERENCIA_SEM_TEMA))
    .sort((x, y) => y.nota - x.nota || x.d.texto.length - y.d.texto.length)
    .slice(0, limite);
  const topo = ordem[0]?.nota ?? 1;
  const base = topo >= 100 ? 100 : 0; // a relevância compara só a parte da nota que vem dos termos
  return ordem.map(({ d, nota, a }, i): Trecho => ({ ...d, ref: `D${i + 1}`, aderencia: Math.round(a * 100) / 100, relevancia: nota < base ? 0 : Math.round(((nota - base) / Math.max(1e-9, topo - base)) * 100) / 100 }));
}

/**
 * Sem IA, a resposta é o trecho do primeiro dispositivo. Ele só vai como resposta quando a
 * busca tem confiança: a pergunta tem tema reconhecido, o dispositivo cobre ao menos 60% dos
 * termos e o segundo colocado fica claramente atrás (abaixo de 90% da relevância do primeiro).
 * Fora disso, a pesquisa se abstém e mostra os dispositivos como leitura sugerida.
 * Medido no banco de avaliação (04/12/2026): precisão sem IA de 47% para 67%, abstenção
 * correta nas perguntas fora do escopo de 36% para 86%, ao custo de cobertura (51% para 27%).
 * Para um advogado, "não encontrei com segurança" é aceitável; o artigo errado, não.
 */
export const CONFIANCA_EXTRATIVA = { aderencia: 0.6, empate: 0.9 };
export function confiancaExtrativa(pergunta: string, fontes: Trecho[]): boolean {
  const [d1, d2] = fontes;
  if (!d1) return false;
  if (normasDoTema(pergunta).size === 0) return false;
  if ((d1.aderencia ?? 0) < CONFIANCA_EXTRATIVA.aderencia) return false;
  return (d2?.relevancia ?? 0) < CONFIANCA_EXTRATIVA.empate;
}

/** Um dispositivo pelo id da norma no índice e pelo rótulo (respostas prontas da demonstração). */
export async function carregarDispositivo(normaId: string, rotulo: string, buscar: typeof fetch = fetch): Promise<Omit<Trecho, "ref"> | null> {
  const ix = await carregarIndice(buscar);
  const n = ix?.normas.find((x) => x.id === normaId);
  if (!ix || !n) return null;
  for (const p of ix.partes) {
    if (p.norma !== normaId) continue;
    const d = (await carregarParte(p.arquivo, buscar)).find((x) => x.rotulo === rotulo);
    if (d) return { id: d.id, norma: n.norma, ementa: n.ementa, url: n.url, rotulo: d.rotulo, texto: d.texto, vigenciaInicio: n.vigenciaInicio, vigenciaFim: null, curadoria: "em_revisao", origem: "ingestao" };
  }
  return null;
}

/** Só para testes: esquece índice e partes já baixados. */
export function _limparCache() {
  indice = null;
  partes.clear();
}
