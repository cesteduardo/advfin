"use client";

import { useEffect, useState } from "react";
import type { TurnoSalvo } from "@/components/app/PesquisaMesa";

/**
 * Histórico de conversas da Pesquisa. Enquanto o servidor não entra, tudo fica neste
 * navegador: perguntas, respostas, fontes e datas, para reabrir, renomear, apagar e
 * continuar de onde parou. Fica fora do estado principal porque as fontes pesam.
 *
 * O formato já é o da tabela `conversas` do banco (db/migrations/007_conversas.sql):
 * id → id, caso → caso_id, titulo → titulo, turnos → turnos (jsonb),
 * criadaEm → criada_em, atualizadaEm → atualizada_em. A migração é só trocar estas
 * funções por chamadas ao servidor, com a mesma assinatura.
 */
export interface ConversaDemo {
  id: string;
  caso: string | null;
  /** Nome dado pela pessoa. Sem ele, vale a primeira pergunta (ver `tituloDe`). */
  titulo?: string;
  turnos: TurnoSalvo[];
  criadaEm: string;
  atualizadaEm: string;
}

const CHAVE = "advfin-demo-conversas";
const EVENTO = "advfin-conversas";
/** Pedido de conversa em branco (menu lateral, topo do celular). */
export const NOVA_CONVERSA = "advfin-nova-conversa";
const ATIVA = "advfin-conversa-ativa";
const MAX = 100;
export const MAX_TITULO = 80;

export function lerConversas(): ConversaDemo[] {
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return Array.isArray(j) ? j.filter((c) => c && typeof c.id === "string" && Array.isArray(c.turnos)) : [];
  } catch {
    return [];
  }
}

export function lerConversa(id: string): ConversaDemo | undefined {
  return lerConversas().find((c) => c.id === id);
}

/** O nome que aparece na lista: o dado pela pessoa ou o começo da primeira pergunta. */
export function tituloDe(c: Pick<ConversaDemo, "titulo" | "turnos">) {
  const dado = c.titulo?.trim();
  if (dado) return dado;
  const p = c.turnos[0]?.texto.replace(/\s+/g, " ").trim() ?? "";
  if (!p) return "Conversa sem título";
  return p.length > 64 ? `${p.slice(0, 62).trimEnd()}…` : p;
}

/** Começo da última resposta, para a lista completa. */
export function trechoDe(c: ConversaDemo) {
  const d = [...c.turnos].reverse().find((t) => t.desfecho)?.desfecho;
  if (!d) return "";
  const t = d.status === "respondida" || d.status === "conversa" ? d.paragrafos.join(" ") : "mensagem" in d ? d.mensagem : "";
  return t.replace(/\[\d+\]/g, "").replace(/[*_#>`]/g, "").replace(/\s+/g, " ").trim().slice(0, 200);
}

function gravar(lista: ConversaDemo[]) {
  // Navegador cheio: solta as mais antigas até caber.
  for (;;) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
      break;
    } catch {
      if (lista.length <= 1) break;
      lista = lista.slice(0, Math.ceil(lista.length / 2));
    }
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function guardarConversa(c: Omit<ConversaDemo, "criadaEm" | "atualizadaEm" | "titulo">) {
  const todas = lerConversas();
  const antiga = todas.find((x) => x.id === c.id);
  // Reabrir não é conversar: sem mudança nos turnos, a conversa não sobe na lista.
  if (antiga && JSON.stringify(antiga.turnos) === JSON.stringify(c.turnos) && antiga.caso === c.caso) return;
  const agora = new Date().toISOString();
  const nova: ConversaDemo = { ...c, titulo: antiga?.titulo, criadaEm: antiga?.criadaEm ?? agora, atualizadaEm: agora };
  gravar([nova, ...todas.filter((x) => x.id !== c.id)].slice(0, MAX));
}

/** Renomeia sem mexer na ordem. Nome vazio volta ao automático (a primeira pergunta). */
export function renomearConversa(id: string, titulo: string) {
  const t = titulo.replace(/\s+/g, " ").trim().slice(0, MAX_TITULO);
  gravar(lerConversas().map((c) => (c.id === id ? { ...c, titulo: t || undefined } : c)));
}

export function apagarConversa(id: string) {
  gravar(lerConversas().filter((c) => c.id !== id));
}

/** Conversas (de um caso, se pedido), mais recentes primeiro; atualiza quando outra tela grava. */
export function useConversas(caso?: string | null) {
  const [lista, setLista] = useState<ConversaDemo[]>([]);
  useEffect(() => {
    const ler = () => setLista(lerConversas().filter((c) => caso === undefined || c.caso === caso));
    ler();
    window.addEventListener(EVENTO, ler);
    window.addEventListener("storage", ler);
    return () => {
      window.removeEventListener(EVENTO, ler);
      window.removeEventListener("storage", ler);
    };
  }, [caso]);
  return lista;
}

/** A conversa aberta na Pesquisa, para o menu lateral marcar onde a pessoa está. */
let ativaAgora: string | null = null;
export function marcarConversaAtiva(id: string | null) {
  ativaAgora = id;
  window.dispatchEvent(new Event(ATIVA));
}
export function useConversaAtiva() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const ler = () => setId(ativaAgora);
    ler();
    window.addEventListener(ATIVA, ler);
    return () => window.removeEventListener(ATIVA, ler);
  }, []);
  return id;
}

export function pedirNovaConversa() {
  window.dispatchEvent(new Event(NOVA_CONVERSA));
}
