/**
 * Avaliação da pesquisa fundamentada: roda o banco de perguntas pelo mesmo caminho do
 * app (recuperar → gerar → verificar) e mede a precisão de citação. Meta do plano: ≥ 98%.
 *
 *   npm run avaliar                                   base ampliada (public/base, a da demonstração), sem IA
 *   AVALIAR_BASE=local npm run avaliar                base embutida pequena, sem IA
 *   AVALIAR_BASE=banco DATABASE_URL=... npm run avaliar               base real, modo extrativo
 *   AVALIAR_BASE=banco AVALIAR_LLM=anthropic LLM_CHAVE=... npm run avaliar   produto completo
 *
 * AVALIAR_BANCO=controle roda as perguntas de controle (controle.json), nunca usadas para ajustar a busca.
 * Outras variáveis: AVALIAR_LIMITE=10 (só as N primeiras), AVALIAR_CATEGORIA=transicao,
 * AVALIAR_EXIGIR=1 (falha abaixo da meta), BASE_INCLUIR_NAO_REVISADOS=0 (só o publicado).
 * O relatório vai para avaliacao/resultados/, em Markdown e JSON.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";
import { expect, it } from "vitest";
import { ProvedorExtrativo, provedor } from "@/lib/llm/provedores";
import { motivoDoErro, pontuar, resumir, type Entrega, type NotaPergunta, type PerguntaAvaliacao } from "@/lib/pesquisa/avaliacao";
import { carregarIndice, confiancaExtrativa, escolherPartes, recuperarAmpliada } from "@/lib/pesquisa/base-ampliada";
import { recuperarLocal } from "@/lib/pesquisa/base-local";
import { responder } from "@/lib/pesquisa/responder";
import { expandirPergunta, selecionarFontes } from "@/lib/pesquisa/termos";
import { paraTrecho } from "@/lib/pesquisa/trecho";
import type { Trecho } from "@/lib/pesquisa/tipos";

const META = 0.98;
const PASTA_BASE = join(__dirname, "..", "public", "base");
const BASE = process.env.AVALIAR_BASE === "banco" ? "banco" : process.env.AVALIAR_BASE === "local" || !existsSync(join(PASTA_BASE, "indice.json")) ? "local" : "ampliada";

/** O fetch do navegador, servido do disco: a avaliação usa os mesmos arquivos de /base da demonstração. */
const buscarNoDisco = (async (url: string) => {
  const arquivo = join(PASTA_BASE, String(url).replace(/^.*\/base\//, ""));
  if (!existsSync(arquivo)) return new Response(null, { status: 404 });
  return new Response(readFileSync(arquivo), { status: 200, headers: { "content-type": "application/json" } });
}) as typeof fetch;

/** Gabarito que aponta para dispositivo inexistente na base é erro do banco, não da pesquisa. */
function gabaritosSemDispositivo(): string[] {
  if (BASE !== "ampliada") return [];
  const ix = JSON.parse(readFileSync(join(PASTA_BASE, "indice.json"), "utf8")) as { normas: { id: string; norma: string }[]; partes: { arquivo: string; norma: string }[] };
  const nome = new Map(ix.normas.map((n) => [n.id, n.norma]));
  const existe = new Set<string>();
  for (const p of ix.partes) for (const d of JSON.parse(readFileSync(join(PASTA_BASE, p.arquivo), "utf8")).dispositivos) existe.add(`${nome.get(p.norma)}|${d.rotulo}`);
  return perguntas.flatMap((p) => (p.gabarito?.dispositivos?.length && !p.gabarito.dispositivos.some((d) => existe.has(`${d.norma}|${d.rotulo}`)) ? [p.id] : []));
}
const LLM = process.env.AVALIAR_LLM === "anthropic" || process.env.AVALIAR_LLM === "configurado" ? "configurado" : "extrativo";
const dir = join(__dirname);

const ARQUIVO = process.env.AVALIAR_BANCO === "controle" ? "controle.json" : "perguntas.json";
const banco = JSON.parse(readFileSync(join(dir, ARQUIVO), "utf8")) as { versao: string; perguntas: PerguntaAvaliacao[] };
let perguntas = banco.perguntas;
if (process.env.AVALIAR_CATEGORIA) perguntas = perguntas.filter((p) => p.categoria === process.env.AVALIAR_CATEGORIA);
if (process.env.AVALIAR_LIMITE) perguntas = perguntas.slice(0, Number(process.env.AVALIAR_LIMITE));

const pct = (x: number | null) => (x === null ? "—" : `${(x * 100).toFixed(1).replace(".", ",")}%`);

it(`avaliação: ${perguntas.length} perguntas, base ${BASE}, ${LLM}`, async () => {
  if (LLM === "configurado") process.env.LLM_PROVEDOR ??= "anthropic";
  const llm = LLM === "extrativo" ? new ProvedorExtrativo() : provedor();
  const pool = BASE === "banco" ? new Pool({ connectionString: process.env.DATABASE_URL, max: 2 }) : null;
  const incluir = process.env.BASE_INCLUIR_NAO_REVISADOS !== "0";

  const recuperar = async (p: PerguntaAvaliacao): Promise<Trecho[]> => {
    if (BASE === "ampliada") return recuperarAmpliada(p.pergunta, p.data, 6, buscarNoDisco);
    if (!pool) return recuperarLocal(p.pergunta, p.data);
    const { rows } = await pool.query(`select * from pesquisar_dispositivos($1, $2::date, 8, $3)`, [expandirPergunta(p.pergunta), p.data, incluir]);
    return selecionarFontes(p.pergunta, rows.map(paraTrecho));
  };

  const quebrados = gabaritosSemDispositivo();
  expect(quebrados, "perguntas cujo gabarito não existe na base").toEqual([]);

  const notas: NotaPergunta[] = [];
  // Teto do caminho com IA: em quantas perguntas do escopo a fonte certa está entre as enviadas ao modelo.
  let comFonteCerta = 0;
  let custo = 0;
  const inicio = Date.now();
  for (const p of perguntas) {
    let entrega: Entrega;
    try {
      const fontes = await recuperar(p);
      if (p.esperado === "responder" && fontes.some((t) => !motivoDoErro(p, { ref: t.ref, trecho: "", dispositivo: t }))) comFonteCerta++;
      // Sem IA, a demonstração se abstém quando não tem confiança (confiancaExtrativa): mede-se o mesmo.
      if (fontes.length === 0 || (LLM === "extrativo" && BASE === "ampliada" && !confiancaExtrativa(p.pergunta, fontes))) entrega = { status: "sem_resultado" };
      else {
        const { resultado, bastidores } = await responder(llm, p.pergunta, p.data, fontes);
        custo += bastidores.tokens.custo ?? 0;
        entrega = resultado.status === "respondida" ? { status: "respondida", citacoes: resultado.citacoes } : { status: "bloqueada_citacao", motivo: resultado.motivos[0] };
      }
    } catch (e) {
      entrega = { status: "erro", motivo: (e as Error).message };
    }
    notas.push(pontuar(p, entrega));
  }
  await pool?.end();

  // Diagnóstico das perguntas do escopo sem citação correta: a norma do gabarito nem foi
  // lida (falha na escolha das partes) ou foi lida e o dispositivo certo perdeu no ranking.
  const diagnostico = new Map<string, string>();
  if (BASE === "ampliada") {
    const ix = (await carregarIndice(buscarNoDisco))!;
    const nome = new Map(ix.normas.map((n) => [n.id, n.norma]));
    for (const n of notas) {
      const p = perguntas.find((x) => x.id === n.id)!;
      if (n.acerto || p.esperado !== "responder" || !p.gabarito) continue;
      const lidas = new Set(escolherPartes(ix, p.pergunta).map((i) => nome.get(ix.partes[i].norma)));
      diagnostico.set(n.id, p.gabarito.normas.some((x) => lidas.has(x)) ? "norma lida, dispositivo perdeu no ranking" : "norma do gabarito não foi lida");
    }
  }
  const contagem = (m: string) => [...diagnostico.values()].filter((v) => v === m).length;

  const r = resumir(perguntas, notas);
  const quando = new Date().toISOString();
  const nome = `${quando.slice(0, 16).replace(/[:T]/g, "-")}${ARQUIVO === "controle.json" ? "-controle" : ""}-${BASE}-${LLM === "extrativo" ? "extrativo" : llm.nome}`;
  const linhas = [
    `# Avaliação da pesquisa fundamentada`,
    ``,
    `${quando.slice(0, 10)} · base **${BASE}** · ${LLM === "extrativo" ? "modo extrativo (sem IA)" : `IA: ${llm.nome}`} · banco ${ARQUIVO === "controle.json" ? "de controle" : "de perguntas"} ${banco.versao}${incluir ? "" : " · só dispositivos publicados"}`,
    ``,
    `| Métrica | Resultado |`,
    `|---|---|`,
    `| **Precisão de citação** (meta ≥ ${pct(META)}) | **${pct(r.precisao)}** (${r.corretas} de ${r.citadas}) ${r.precisao !== null && r.precisao >= META ? "✓" : "✗"} |`,
    `| Cobertura: perguntas do escopo com citação correta | ${pct(r.cobertura)} |`,
    `| Abstenção: perguntas fora do escopo sem resposta | ${pct(r.abstencao)} |`,
    `| Fonte certa entre as enviadas à IA (teto do modo com IA) | ${pct(comFonteCerta / Math.max(1, perguntas.filter((p) => p.esperado === "responder").length))} |`,
    `| Respondidas · bloqueadas · sem resultado · erro | ${r.respondidas} · ${r.bloqueadas} · ${r.semResultado} · ${r.erros} |`,
    `| Tempo total | ${((Date.now() - inicio) / 1000).toFixed(1)} s${custo ? ` · custo R$ ${(custo / 1e6).toFixed(2)}` : ""} |`,
    ``,
    ...(diagnostico.size
      ? [`Perguntas do escopo sem citação correta: ${diagnostico.size}. A norma do gabarito não foi lida em ${contagem("norma do gabarito não foi lida")}; foi lida, mas o dispositivo certo perdeu no ranking, em ${contagem("norma lida, dispositivo perdeu no ranking")}.`, ``]
      : []),
    `## Por categoria`,
    ``,
    `| Categoria | Perguntas | Acertos | Citações corretas |`,
    `|---|---|---|---|`,
    ...Object.entries(r.porCategoria).map(([c, v]) => `| ${c} | ${v.perguntas} | ${v.acertos} | ${v.corretas} de ${v.citadas} |`),
    ``,
    `## Citações erradas`,
    ``,
    ...(notas.some((n) => n.erradas.length)
      ? notas.flatMap((n) => n.erradas.map((e) => `- ${n.id} · ${e.norma}, ${e.rotulo}: ${e.motivo} — “${perguntas.find((p) => p.id === n.id)!.pergunta}”`))
      : ["Nenhuma."]),
    ``,
    `## Perguntas do escopo sem citação correta`,
    ``,
    ...notas
      .filter((n) => !n.acerto && perguntas.find((p) => p.id === n.id)!.esperado === "responder")
      .map((n) => `- ${n.id} (${n.status}${diagnostico.has(n.id) ? `; ${diagnostico.get(n.id)}` : ""}): ${perguntas.find((p) => p.id === n.id)!.pergunta}`),
    ``,
    `Gabaritos ainda não conferidos pelo curador: ${perguntas.filter((p) => !p.gabarito_conferido).length} de ${perguntas.length}.`,
  ];
  mkdirSync(join(dir, "resultados"), { recursive: true });
  writeFileSync(join(dir, "resultados", `${nome}.md`), linhas.join("\n") + "\n");
  writeFileSync(join(dir, "resultados", `${nome}.json`), JSON.stringify({ quando, base: BASE, llm: llm.nome, resumo: r, diagnostico: Object.fromEntries(diagnostico), notas }, null, 1));
  console.log(linhas.slice(0, 12).join("\n"));
  console.log(`\nRelatório: avaliacao/resultados/${nome}.md`);

  if (process.env.AVALIAR_EXIGIR === "1") expect(r.precisao ?? 0).toBeGreaterThanOrEqual(META);
});
