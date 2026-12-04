"use client";

import Link from "next/link";
import { useEffect, useId, useState, type CSSProperties, type FormEvent } from "react";
import { EMAIL_INSCRICOES } from "@/config/site";
import { Icone, type NomeIcone } from "@/components/app/Icone";
import { CASO_EXEMPLO } from "./exemplo";
import { useDemo } from "./estado";

/*
 * Roteiro de teste para quem chega pelo link: seis passos curtos que passam pelo que o
 * AdvFin promete (fonte verificável, caso, cálculo, prazos e a pergunta do próprio advogado) e terminam pedindo a
 * opinião. O progresso fica neste navegador; cada tela marca o próprio passo ao abrir.
 */

export type IdPasso = "pesquisa" | "caso" | "calculo" | "prazos" | "pergunta" | "opiniao";

export const PERGUNTA_ROTEIRO = "Qual a alíquota da CBS e do IBS em 2026?";

export const PASSOS: { id: IdPasso; titulo: string; texto: string; href: string; icone: NomeIcone }[] = [
  {
    id: "pesquisa",
    titulo: "Pergunte e confira a fonte",
    texto: "A pergunta já vai pronta. Toque no número da citação: o trecho original e a vigência aparecem ao lado.",
    href: `/app/pesquisa/?q=${encodeURIComponent(PERGUNTA_ROTEIRO)}`,
    icone: "pesquisa",
  },
  {
    id: "caso",
    titulo: "Abra o caso de exemplo",
    texto: "Uma distribuidora de alimentos na transição: notas da equipe e as consultas já feitas no caso.",
    href: `/app/casos/?caso=${CASO_EXEMPLO}`,
    icone: "casos",
  },
  {
    id: "calculo",
    titulo: "Simule a carga IBS/CBS",
    texto: "Valores já preenchidos. Mude o ano e o regime para ver a transição de 2026 a 2033.",
    href: "/app/calculo/",
    icone: "calculo",
  },
  {
    id: "prazos",
    titulo: "Calcule um prazo",
    texto: "Impugnação, recurso ao CARF, mandado de segurança, embargos, decadência ou prescrição: a data de vencimento com a norma ao lado.",
    href: "/app/prazos/",
    icone: "prazos",
  },
  {
    id: "pergunta",
    titulo: "Traga a sua pergunta",
    texto: "Pergunte algo do seu dia a dia, com as suas palavras. Quando não encontro fonte segura na base, digo que não encontrei.",
    href: "/app/pesquisa/",
    icone: "pesquisa",
  },
  {
    id: "opiniao",
    titulo: "Conte o que achou",
    texto: "Três perguntas rápidas. É o que decide o que entra primeiro.",
    href: "/app/#opiniao",
    icone: "perfil",
  },
];

const CHAVE = "advfin-roteiro";
const EVENTO = "advfin-roteiro";

interface EstadoRoteiro {
  feitos: IdPasso[];
  recolhido?: boolean;
}

function ler(): EstadoRoteiro {
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
    const validos = new Set<string>(PASSOS.map((p) => p.id));
    return { feitos: Array.isArray(j.feitos) ? j.feitos.filter((x: unknown) => typeof x === "string" && validos.has(x)) : [], recolhido: j.recolhido === true };
  } catch {
    return { feitos: [] };
  }
}

function gravar(e: EstadoRoteiro) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

export function marcarPasso(id: IdPasso) {
  const e = ler();
  if (!e.feitos.includes(id)) gravar({ ...e, feitos: [...e.feitos, id] });
}

export function recolherRoteiro(recolhido: boolean) {
  gravar({ ...ler(), recolhido });
}

export function zerarRoteiro() {
  gravar({ feitos: [] });
}

export function useRoteiro(): EstadoRoteiro | null {
  const [e, setE] = useState<EstadoRoteiro | null>(null);
  useEffect(() => {
    const atualizar = () => setE(ler());
    atualizar();
    window.addEventListener(EVENTO, atualizar);
    window.addEventListener("storage", atualizar);
    return () => {
      window.removeEventListener(EVENTO, atualizar);
      window.removeEventListener("storage", atualizar);
    };
  }, []);
  return e;
}

/** Marca o passo quando a tela abre. Vai nas páginas do servidor que não têm estado próprio. */
export function MarcarPasso({ id }: { id: IdPasso }) {
  useEffect(() => marcarPasso(id), [id]);
  return null;
}

/** Faixa no topo de toda tela: onde a pessoa está no roteiro e qual o próximo passo. */
export function RoteiroFaixa() {
  const r = useRoteiro();
  const dentro = !!useDemo();
  const feitos = r?.feitos.length ?? 0;
  const proximo = r ? PASSOS.find((p) => !r.feitos.includes(p.id)) : undefined;
  return (
    <div className="alerta aviso demo-faixa roteiro-faixa" role="note">
      <span className="roteiro-faixa-texto">
        <strong>Versão de teste.</strong>{" "}
        <span className="demo-faixa-longa">Dados fictícios, salvos só neste navegador. A base ainda passa pela revisão do curador: nada aqui serve para parecer.</span>
        <span className="demo-faixa-curta">Dados fictícios; não serve para parecer.</span>
      </span>
      {r && dentro && (
        <span className="roteiro-faixa-passo">
          <span className="roteiro-contagem" aria-label={`${feitos} de ${PASSOS.length} passos feitos`}>
            {PASSOS.map((p) => (
              <i key={p.id} data-feito={r.feitos.includes(p.id) ? "" : undefined} />
            ))}
          </span>
          {proximo ? (
            <Link href={proximo.href}>
              <span className="demo-faixa-longa">Próximo: </span>
              {proximo.titulo} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <span>Roteiro concluído. Obrigado!</span>
          )}
        </span>
      )}
    </div>
  );
}

/** Cartão do Início com os seis passos e, no fim, o formulário de opinião. */
export function RoteiroCartao() {
  const r = useRoteiro();
  // O formulário de opinião só abre no passo 5 (ou chegando por #opiniao), para não empurrar o Início para baixo.
  const [opinar, setOpinar] = useState(false);
  useEffect(() => {
    const ver = () => {
      if (location.hash !== "#opiniao") return;
      setOpinar(true);
      recolherRoteiro(false);
      rolarAteOpiniao();
    };
    ver();
    window.addEventListener("hashchange", ver);
    return () => window.removeEventListener("hashchange", ver);
  }, []);
  if (!r) return null;
  const feitos = r.feitos.length;
  const todos = feitos === PASSOS.length;
  return (
    <section className="mesa-cartao roteiro mesa-entra" aria-labelledby="roteiro-titulo" data-recolhido={r.recolhido ? "" : undefined}>
      <div className="roteiro-topo">
        <div>
          <p className="mesa-rotulo">Roteiro de teste · uns 10 minutos</p>
          <h2 id="roteiro-titulo">{todos ? "Pronto. Obrigado por testar." : feitos ? `${feitos} de ${PASSOS.length} feitos. Siga do ponto em que parou.` : "Comece por aqui: seis passos, na ordem."}</h2>
        </div>
        <button type="button" className="mesa-botao secundario roteiro-recolher" onClick={() => recolherRoteiro(!r.recolhido)} aria-expanded={!r.recolhido}>
          {r.recolhido ? "Mostrar" : "Recolher"}
        </button>
      </div>
      {!r.recolhido && (
        <>
          <ol className="roteiro-passos">
            {PASSOS.map((p, i) => {
              const feito = r.feitos.includes(p.id);
              const conteudo = (
                <>
                  <span className="roteiro-numero" aria-hidden="true">{feito ? "✓" : i + 1}</span>
                  <span className="roteiro-corpo">
                    <strong>
                      <Icone nome={p.icone} />
                      {p.titulo}
                      {feito && <span className="so-leitor"> (feito)</span>}
                    </strong>
                    <span>{p.texto}</span>
                  </span>
                </>
              );
              return (
                <li key={p.id} style={{ "--i": i } as CSSProperties}>
                  {p.id === "opiniao" ? (
                    <button
                      type="button"
                      className="roteiro-passo"
                      data-feito={feito ? "" : undefined}
                      aria-expanded={opinar}
                      onClick={() => {
                        setOpinar(true);
                        rolarAteOpiniao();
                      }}
                    >
                      {conteudo}
                    </button>
                  ) : (
                  <Link href={p.href} className="roteiro-passo" data-feito={feito ? "" : undefined}>
                    {conteudo}
                  </Link>
                  )}
                </li>
              );
            })}
          </ol>
          {(opinar || r.feitos.includes("opiniao")) && <Opiniao />}
        </>
      )}
    </section>
  );
}

/** Espera o formulário existir (ele só monta depois do clique) e rola até ele. */
function rolarAteOpiniao(tentativas = 20) {
  const el = document.getElementById("opiniao");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else if (tentativas > 0) setTimeout(() => rolarAteOpiniao(tentativas - 1), 50);
}

const DESTINO = EMAIL_INSCRICOES ? `https://formsubmit.co/ajax/${EMAIL_INSCRICOES}` : null;

function Opiniao() {
  const id = useId();
  const [estado, setEstado] = useState<"ocioso" | "enviando" | "ok" | "erro">("ocioso");
  const [msg, setMsg] = useState("");
  const enviar = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget));
    if (!f.utilidade) {
      setMsg("Escolha uma nota de 1 a 5.");
      setEstado("erro");
      return;
    }
    if (!DESTINO) {
      setMsg("O envio ainda não está conectado nesta versão.");
      setEstado("erro");
      return;
    }
    setEstado("enviando");
    try {
      const r = await fetch(DESTINO, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          "Nota de utilidade (1 a 5)": f.utilidade,
          "O que mais ajudou": f.ajudou || "—",
          "O que faltou ou atrapalhou": f.faltou || "—",
          Contato: f.contato || "—",
          "Passos feitos": ler().feitos.join(", ") || "nenhum",
          Origem: window.location.href,
          _subject: `AdvFin · opinião de teste (nota ${f.utilidade})`,
          _template: "table",
          _captcha: "false",
          _honey: f.site ?? "",
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(/activat/i.test(String(j.message ?? "")) ? "O envio está sendo ativado. Tente de novo em alguns minutos." : "Não foi possível enviar agora. Tente em instantes.");
      marcarPasso("opiniao");
      setEstado("ok");
    } catch (err) {
      setMsg((err as Error).message);
      setEstado("erro");
    }
  };
  if (estado === "ok") {
    return (
      <p className="roteiro-obrigado" id="opiniao" role="status">
        Recebido. Cada resposta é lida e entra na lista do que fazer primeiro.
      </p>
    );
  }
  return (
    <form className="roteiro-opiniao" id="opiniao" onSubmit={enviar} noValidate>
      <p className="mesa-rotulo">Sua opinião</p>
      <fieldset className="roteiro-nota">
        <legend>Para o seu dia a dia de tributarista, quão útil isto seria?</legend>
        <div>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}>
              <input type="radio" name="utilidade" value={n} />
              <span>{n}</span>
            </label>
          ))}
        </div>
        <small><span>Nada útil</span><span>Usaria toda semana</span></small>
      </fieldset>
      <div className="duas-col">
        <div className="campo">
          <label htmlFor={`${id}-a`}>O que mais ajudou?</label>
          <textarea id={`${id}-a`} name="ajudou" rows={2} maxLength={1500} />
        </div>
        <div className="campo">
          <label htmlFor={`${id}-f`}>O que faltou ou atrapalhou?</label>
          <textarea id={`${id}-f`} name="faltou" rows={2} maxLength={1500} />
        </div>
      </div>
      <div className="campo">
        <label htmlFor={`${id}-c`}>E-mail ou WhatsApp, se aceitar uma conversa de 20 minutos (opcional)</label>
        <input id={`${id}-c`} name="contato" maxLength={160} />
      </div>
      <input type="text" name="site" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      {estado === "erro" && <p className="alerta erro" role="alert">{msg}</p>}
      <div className="mesa-form-pe">
        <button className="mesa-botao" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Enviar opinião"}</button>
      </div>
    </form>
  );
}
