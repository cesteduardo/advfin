"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Balao } from "@/components/ui/Balao";
import { Icone } from "@/components/app/Icone";
import { MAX_TITULO, apagarConversa, pedirNovaConversa, renomearConversa, tituloDe, useConversaAtiva, useConversas, type ConversaDemo } from "./conversas";

export const hrefConversa = (id: string) => `/app/pesquisa/?conversa=${encodeURIComponent(id)}`;

/** Quantas conversas o menu lateral mostra; as demais ficam em "Todas as conversas". */
const NA_LATERAL = 12;

/**
 * Abre uma conversa em branco. Na própria Pesquisa o endereço pode não mudar,
 * por isso o pedido também vai por evento.
 */
export function useNovaConversa() {
  const router = useRouter();
  return () => {
    pedirNovaConversa();
    router.push("/app/pesquisa/");
  };
}

/** Histórico no menu lateral (e na gaveta do celular): nova conversa e as mais recentes. */
export function ConversasLateral() {
  const lista = useConversas();
  const ativa = useConversaAtiva();
  const caminho = usePathname();
  const nova = useNovaConversa();
  const naPesquisa = caminho.replace(/\/$/, "").endsWith("/app/pesquisa");
  return (
    <section className="historico" aria-labelledby="historico-titulo">
      <div className="historico-topo">
        <p className="mesa-rotulo" id="historico-titulo">Conversas</p>
        <button type="button" className="historico-nova" onClick={nova} data-fecha-menu>
          <Icone nome="nova" />
          Nova
        </button>
      </div>
      {lista.length === 0 ? (
        <p className="mesa-vazio historico-vazio">Suas conversas aparecem aqui, para retomar quando quiser.</p>
      ) : (
        <ul className="historico-lista">
          {lista.slice(0, NA_LATERAL).map((c) => (
            <ItemConversa key={c.id} c={c} ativa={naPesquisa && ativa === c.id} />
          ))}
        </ul>
      )}
      {lista.length > 0 && (
        <Link href="/app/conversas/" className="historico-todas">
          Todas as conversas{lista.length > NA_LATERAL ? ` (${lista.length})` : ""}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </section>
  );
}

/** Uma linha do histórico: abre ao clicar; o botão de reticências renomeia ou apaga. */
function ItemConversa({ c, ativa }: { c: ConversaDemo; ativa: boolean }) {
  const [editando, setEditando] = useState(false);
  const titulo = tituloDe(c);
  return (
    <li className="historico-item" data-ativa={ativa ? "" : undefined} data-editando={editando ? "" : undefined}>
      {editando ? (
        <CampoNome c={c} aoFim={() => setEditando(false)} />
      ) : (
        <>
          <Link href={hrefConversa(c.id)} className="historico-link" aria-current={ativa ? "page" : undefined} title={titulo}>
            {titulo}
          </Link>
          <MenuConversa c={c} ativa={ativa} aoRenomear={() => setEditando(true)} />
        </>
      )}
    </li>
  );
}

/** Campo de renomear no lugar do título: Enter ou sair do campo grava, Esc desiste. */
export function CampoNome({ c, aoFim, classe = "historico-campo" }: { c: ConversaDemo; aoFim: () => void; classe?: string }) {
  const [valor, setValor] = useState(tituloDe(c));
  const ref = useRef<HTMLInputElement>(null);
  const feito = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const gravar = () => {
    if (feito.current) return;
    feito.current = true;
    if (valor.trim() !== tituloDe(c)) renomearConversa(c.id, valor);
    aoFim();
  };
  return (
    <input
      ref={ref}
      className={classe}
      value={valor}
      maxLength={MAX_TITULO}
      aria-label="Nome da conversa"
      onChange={(e) => setValor(e.target.value)}
      onBlur={gravar}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          gravar();
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          feito.current = true;
          aoFim();
        }
      }}
    />
  );
}

/** Menu de uma conversa: Renomear e Apagar, com confirmação no próprio balão. */
export function MenuConversa({ c, ativa, aoRenomear, classe = "historico-mais" }: { c: ConversaDemo; ativa: boolean; aoRenomear: () => void; classe?: string }) {
  const botao = useRef<HTMLButtonElement>(null);
  const [aberto, setAberto] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const nova = useNovaConversa();
  const fechar = () => {
    setAberto(false);
    setConfirmar(false);
  };
  const apagar = () => {
    apagarConversa(c.id);
    fechar();
    if (ativa) nova();
  };
  return (
    <>
      <button
        ref={botao}
        type="button"
        className={classe}
        aria-label={`Opções da conversa “${tituloDe(c)}”`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        data-aberto={aberto ? "" : undefined}
        onClick={() => (aberto ? fechar() : setAberto(true))}
      >
        <Icone nome="reticencias" />
      </button>
      <Balao ancora={botao} aberto={aberto} aoFechar={fechar} largura={confirmar ? 260 : 190} papel="menu" rotulo="Opções da conversa" classe="historico-balao">
        {confirmar ? (
          <div className="historico-confirma" role="alertdialog" aria-label="Apagar conversa">
            <p>
              <strong>Apagar esta conversa?</strong>
              Perguntas, respostas e fontes saem deste navegador. Não dá para desfazer.
            </p>
            <div>
              <button type="button" className="historico-confirma-nao" onClick={fechar} autoFocus>
                Cancelar
              </button>
              <button type="button" className="historico-confirma-sim" onClick={apagar}>
                Apagar
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              role="menuitem"
              className="balao-opcao historico-opcao"
              onClick={() => {
                fechar();
                aoRenomear();
              }}
            >
              <span>Renomear</span>
              <Icone nome="editar" />
            </button>
            <button type="button" role="menuitem" className="balao-opcao historico-opcao historico-opcao-apagar" onClick={() => setConfirmar(true)}>
              <span>Apagar</span>
              <Icone nome="lixo" />
            </button>
          </>
        )}
      </Balao>
    </>
  );
}
