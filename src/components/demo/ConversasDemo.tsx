"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cabeca } from "@/components/app/Cabeca";
import { Icone } from "@/components/app/Icone";
import { CampoNome, MenuConversa, hrefConversa, useNovaConversa } from "./HistoricoConversas";
import { tituloDe, trechoDe, useConversas, type ConversaDemo } from "./conversas";
import { useDemo } from "./estado";

/** Junta por período, como nos chats de IA: hoje, ontem, nesta semana, neste mês e antes. */
function periodo(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dias = Math.floor((hoje.getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 864e5);
  if (dias <= 0) return "Hoje";
  if (dias === 1) return "Ontem";
  if (dias < 7) return "Últimos 7 dias";
  if (dias < 30) return "Últimos 30 dias";
  return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }).replace(/^./, (l) => l.toUpperCase());
}

function quando(iso: string) {
  const d = new Date(iso);
  const hoje = new Date().toDateString() === d.toDateString();
  return hoje ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
}

/** Sem acento e sem caixa, para a busca achar "credito" em "crédito". */
const plano = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Todas as conversas guardadas: buscar, abrir, renomear e apagar. */
export function ConversasDemo() {
  const e = useDemo();
  const lista = useConversas();
  const [busca, setBusca] = useState("");
  const nova = useNovaConversa();
  const achadas = useMemo(() => {
    const q = plano(busca.trim());
    if (!q) return lista;
    return lista.filter((c) => plano([tituloDe(c), ...c.turnos.map((t) => t.texto)].join(" ")).includes(q));
  }, [lista, busca]);
  const grupos = useMemo(() => {
    const m = new Map<string, ConversaDemo[]>();
    for (const c of achadas) {
      const p = periodo(c.atualizadaEm);
      m.set(p, [...(m.get(p) ?? []), c]);
    }
    return [...m];
  }, [achadas]);
  const casos = new Map((e?.casos ?? []).map((c) => [c.id, c.titulo]));

  return (
    <>
      <Cabeca trilha={`${e?.escritorio.nome ?? "AdvFin"} / Pesquisa`} titulo="Conversas" descricao="Tudo o que você perguntou, com as respostas e as fontes de cada uma. Fica salvo só neste navegador.">
        <button type="button" className="mesa-botao historico-pagina-nova" onClick={nova}>
          <Icone nome="nova" />
          Nova conversa
        </button>
      </Cabeca>

      {lista.length > 0 && (
        <label className="historico-busca mesa-entra">
          <Icone nome="pesquisa" />
          <input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar nas conversas" aria-label="Buscar nas conversas" />
          <span className="historico-busca-conta">
            {achadas.length} {achadas.length === 1 ? "conversa" : "conversas"}
          </span>
        </label>
      )}

      {lista.length === 0 ? (
        <div className="mesa-vazio-cartao historico-pagina-vazio mesa-entra">
          <Icone nome="conversa" />
          <p>Nenhuma conversa ainda. Cada pergunta que você fizer na Pesquisa fica guardada aqui, com as respostas e as fontes.</p>
          <Link href="/app/pesquisa/" className="mesa-botao">
            Fazer a primeira pergunta
          </Link>
        </div>
      ) : achadas.length === 0 ? (
        <p className="mesa-vazio-cartao mesa-entra">Nenhuma conversa com “{busca.trim()}”.</p>
      ) : (
        grupos.map(([p, cs], g) => (
          <section key={p} className="historico-grupo mesa-entra" style={{ "--i": g } as React.CSSProperties} aria-label={p}>
            <h2 className="mesa-rotulo">{p}</h2>
            <ul className="historico-cartoes">
              {cs.map((c) => (
                <Cartao key={c.id} c={c} caso={c.caso ? casos.get(c.caso) : undefined} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

function Cartao({ c, caso }: { c: ConversaDemo; caso?: string }) {
  const [editando, setEditando] = useState(false);
  const trecho = trechoDe(c);
  const n = c.turnos.length;
  return (
    <li className="historico-cartao" data-editando={editando ? "" : undefined}>
      {editando ? (
        <div className="historico-cartao-corpo">
          <CampoNome c={c} aoFim={() => setEditando(false)} classe="historico-campo historico-campo-grande" />
        </div>
      ) : (
        <Link href={hrefConversa(c.id)} className="historico-cartao-corpo">
          <strong>{tituloDe(c)}</strong>
          {trecho && (
            <span className="historico-cartao-trecho">
              {trecho}
              {trecho.length >= 200 ? "…" : ""}
            </span>
          )}
          <span className="historico-cartao-meta">
            {n} {n === 1 ? "pergunta" : "perguntas"}
            {caso ? <> · <span className="historico-cartao-caso">{caso}</span></> : null} · {quando(c.atualizadaEm)}
          </span>
        </Link>
      )}
      {!editando && <MenuConversa c={c} ativa={false} aoRenomear={() => setEditando(true)} classe="historico-mais historico-mais-cartao" />}
    </li>
  );
}
