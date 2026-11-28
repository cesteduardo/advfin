/**
 * Conserta, sem baixar de novo, duas falhas do leitor antigo: artigos colados num só
 * dispositivo ("Art . 2º" no meio da linha: LC 214, arts. 1º a 4º; Lei 4.502) e
 * "Art. 8º -A." lido como art. 8º (LC 116, Lei 9.718, Lei 11.457, Lei 6.404). Aplica o
 * leitor atual (planalto.mjs, artigos()) ao texto já gravado em public/base/ e reescreve
 * as partes e as contagens do índice. O texto não muda: só é dividido nos cabeçalhos.
 * As notas de alteração do bloco colado ficam no primeiro artigo, para o curador datar.
 *
 *   node scripts/reparticionar-base.mjs          grava
 *   node scripts/reparticionar-base.mjs --ver    só mostra o que mudaria
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { artigos } from "./planalto.mjs";

const dir = join(import.meta.dirname, "..", "public", "base");
const ver = process.argv.includes("--ver");
const ix = JSON.parse(readFileSync(join(dir, "indice.json"), "utf8"));
const slug = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let novos = 0;
let renomeados = 0;

for (const parte of ix.partes) {
  const caminho = join(dir, parte.arquivo);
  const p = JSON.parse(readFileSync(caminho, "utf8"));
  const existentes = new Set(p.dispositivos.map((d) => d.rotulo));
  const saida = [];
  for (const d0 of p.dispositivos) {
    let d = d0;
    // "Art. 8º -A." lido pelo leitor antigo como art. 8º (a redação do 8º se perdeu: refazer a carga).
    const sufixo = /^((?:.+, )?art\. [\d.]+º?)$/.test(d.rotulo) && /^-([A-Z])(?![a-zà-ú])[.\s]\s*/.exec(d.texto);
    if (sufixo) {
      const rotulo = `${d.rotulo}-${sufixo[1]}`;
      console.log(`${parte.arquivo}: ${d.rotulo} → ${rotulo} (a redação original do ${d.rotulo} precisa de nova carga)`);
      renomeados++;
      if (existentes.has(rotulo)) continue;
      d = { ...d, id: `${d.id}-${sufixo[1].toLowerCase()}`, rotulo, texto: d.texto.slice(sufixo[0].length) };
    }
    const m = /^((?:.+, )?)art\. ([\d.]+[º]?(?:-[A-Z])?)$/.exec(d.rotulo);
    if (!m || !/\sArt[ \t]+\.[ \t]*\d/.test(d.texto)) { saida.push(d); continue; }
    const lista = artigos(`Art. ${m[2]} ${d.texto}`);
    if (lista.length < 2) { saida.push(d); continue; }
    const prefixoId = d.id.slice(0, d.id.length - slug(d.rotulo).length);
    lista.forEach((a, i) => {
      const rotulo = `${m[1]}${a.rotulo}`;
      if (i > 0 && existentes.has(rotulo)) return; // já existe com redação própria
      saida.push({ id: `${prefixoId}${slug(rotulo)}`, rotulo, texto: a.texto, ...(i === 0 && d.notas ? { notas: d.notas } : {}) });
      if (i > 0) { novos++; console.log(`${parte.arquivo}: ${d.rotulo} → + ${rotulo}`); }
    });
  }
  if (saida.length !== p.dispositivos.length || saida.some((d, i) => d !== p.dispositivos[i])) {
    const delta = saida.length - p.dispositivos.length;
    parte.dispositivos += delta;
    ix.normas.find((n) => n.id === parte.norma).dispositivos += delta;
    if (!ver) writeFileSync(caminho, JSON.stringify({ ...p, dispositivos: saida }));
  }
}
if (!ver && (novos || renomeados)) writeFileSync(join(dir, "indice.json"), JSON.stringify(ix));
console.log(`${novos} artigo(s) separado(s), ${renomeados} renomeado(s)${ver ? " (só conferência)" : ""}.`);
