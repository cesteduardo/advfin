"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Seletor } from "@/components/ui/Seletor";
import { CamposChave, useChave } from "@/components/app/ChaveAnthropic";
import { PesquisaMesa, type TurnoSalvo } from "@/components/app/PesquisaMesa";
import { NOVA_CONVERSA, guardarConversa, lerConversa, marcarConversaAtiva } from "./conversas";
import { revisarComModelo, rodarLab } from "@/lib/pesquisa/laboratorio";
import { acharRespostaPronta, responderPronta } from "@/lib/pesquisa/respostas-prontas";
import type { DocumentoAnexo, TurnoAnterior } from "@/lib/pesquisa/geracao";
import { agora, alterar, chamadoDe, euDe, novoId, useDemo } from "./estado";
import { PERGUNTA_ROTEIRO, marcarPasso } from "./roteiro";

const STATUS: Record<string, string> = { respondida: "Respondida", conversa: "Conversa sem fonte", bloqueada_citacao: "Bloqueada pelo verificador", sem_resultado: "Sem resposta segura", erro: "Erro" };

type Modo = "extrativo" | "anthropic" | "groq" | "openrouter";
const MODOS: { id: Modo; nome: string }[] = [
  { id: "extrativo", nome: "Sem IA" },
  { id: "openrouter", nome: "Grátis · OpenRouter (minha chave)" },
  { id: "anthropic", nome: "Claude (minha chave)" },
  { id: "groq", nome: "Groq (só no app com servidor)" },
];

const GUARDA_MODO = "advfin-demo-resposta";

/** Sem IA, as sugestões são perguntas com resposta pronta (redigida e conferida na base). */
const SUGESTOES_SEM_IA = [
  "O que muda em 2027?",
  "Advogados têm redução no IBS e na CBS?",
  "Como funciona o split payment na Reforma?",
  "Quais alimentos têm alíquota zero?",
];

/** Pesquisa da demonstração: mesma mesa do app, com a resposta montada no navegador. */
export function PesquisaDemo() {
  const [modo, setModo] = useState<Modo>("extrativo");
  const claude = useChave("anthropic");
  const groq = useChave("groq");
  const livre = useChave("openrouter");
  const c = modo === "groq" ? groq : modo === "openrouter" ? livre : claude;
  // A escolha de quem responde fica guardada; sem escolha guardada, uma chave salva já liga a IA.
  const [escolheu, setEscolheu] = useState(false);
  useEffect(() => {
    try {
      const g = localStorage.getItem(GUARDA_MODO) as Modo | null;
      if (g && MODOS.some((m) => m.id === g)) {
        setModo(g);
        setEscolheu(true);
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (escolheu) return;
    if (livre.lembrar) setModo("openrouter");
    else if (claude.lembrar) setModo("anthropic");
  }, [escolheu, livre.lembrar, claude.lembrar]);
  // Salvou e a chave passou no teste: este passa a ser o modo guardado.
  useEffect(() => {
    if (c.teste?.estado !== "ok") return;
    try {
      localStorage.setItem(GUARDA_MODO, modo);
    } catch {}
  }, [c.teste, modo]);
  const escolher = (m: Modo) => {
    setEscolheu(true);
    setModo(m);
    try {
      localStorage.setItem(GUARDA_MODO, m);
    } catch {}
  };

  // Liga a IA grátis: com chave salva, já conversa; sem chave, abre o quadro para colar a chave.
  const ligarIa = () => {
    const m: Modo = claude.lembrar && !livre.lembrar ? "anthropic" : "openrouter";
    escolher(m);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".lab-config input, .lab-config .mesa-botao")?.focus());
  };

  const e = useDemo();
  const eu = e ? euDe(e) : null;
  // O caso vem pelo endereço (?caso=...) quando a pessoa clica em "Pesquisar neste caso".
  // Pela barra do caso vem também a pergunta (?q=...); pelo histórico, ?conversa=...
  // O endereço muda sem recarregar (menu lateral), então a conversa aberta acompanha.
  const params = useSearchParams();
  const busca = params.toString();
  const [casoInicial, setCasoInicial] = useState<string | undefined>(undefined);
  const [endereco, setEndereco] = useState<{ conversa: string; turnos?: TurnoSalvo[]; q?: string } | null>(null);
  const aberta = useRef<string | null>(null);
  // Conversa nova pedida com uma conversa no endereço: espera a navegação limpar o ?conversa=.
  const esperaLimpar = useRef(false);
  const [pedido, setPedido] = useState(0);
  useEffect(() => {
    const nova = () => {
      aberta.current = null;
      esperaLimpar.current = new URLSearchParams(location.search).has("conversa");
      setPedido((n) => n + 1);
    };
    window.addEventListener(NOVA_CONVERSA, nova);
    return () => window.removeEventListener(NOVA_CONVERSA, nova);
  }, []);
  useEffect(() => {
    const u = new URLSearchParams(busca);
    const id = u.get("conversa");
    if (id && esperaLimpar.current) return;
    esperaLimpar.current = false;
    // A própria conversa acabou de ganhar endereço (replaceState): nada a reabrir.
    if (id && id === aberta.current) return;
    const salva = id ? lerConversa(id) : undefined;
    const conversa = salva?.id ?? novoId();
    aberta.current = salva ? conversa : null;
    setCasoInicial(salva?.caso ?? u.get("caso") ?? undefined);
    setEndereco({ conversa, turnos: salva?.turnos, q: salva ? undefined : (u.get("q") ?? undefined) });
  }, [busca, pedido]);
  useEffect(() => {
    marcarConversaAtiva(endereco?.conversa ?? null);
  }, [endereco?.conversa]);
  useEffect(() => () => marcarConversaAtiva(null), []);
  /** Guarda a conversa e põe o endereço dela na barra, para recarregar sem perder. */
  const guardar = (turnos: TurnoSalvo[]) => {
    if (!endereco) return;
    guardarConversa({ id: endereco.conversa, caso: casoDaConversa.current ?? casoInicial ?? null, turnos });
    if (aberta.current !== endereco.conversa) {
      aberta.current = endereco.conversa;
      window.history.replaceState(null, "", `${location.pathname}?conversa=${encodeURIComponent(endereco.conversa)}`);
    }
  };
  const casoDaConversa = useRef<string | null>(null);

  const executar = async (pergunta: string, data: string, caso?: string | null, documentos: DocumentoAnexo[] = [], historico: TurnoAnterior[] = []) => {
    if (modo !== "extrativo" && !c.chave.trim()) {
      const quem = modo === "anthropic" ? "sua chave da Anthropic" : modo === "groq" ? "sua chave do Groq" : "sua chave grátis do OpenRouter";
      return { status: "invalida" as const, mensagem: `Cole ${quem} no quadro abaixo do campo, ou volte ao modo sem IA.` };
    }
    casoDaConversa.current = caso ?? null;
    // Sem IA, as perguntas frequentes têm resposta pronta, conferida pelo mesmo verificador.
    const pronta = modo === "extrativo" && !documentos.length ? acharRespostaPronta(pergunta) : null;
    const desfecho = (pronta && (await responderPronta(pronta, data))) || (await rodarLab({ pergunta, data, modo, chave: c.chave.trim(), modelo: c.modelo, documentos, historico })).desfecho;
    marcarPasso("pesquisa");
    // A pergunta do próprio advogado: nem a do roteiro nem uma sugestão pronta.
    const propria = ![PERGUNTA_ROTEIRO, ...SUGESTOES_SEM_IA].some((x) => x.trim().toLowerCase() === pergunta.trim().toLowerCase());
    if (propria) marcarPasso("pergunta");
    {
      alterar(
        (x) => ({ ...x, consultas: [{ id: novoId(), pergunta, data, caso: caso ?? null, status: STATUS[desfecho.status] ?? desfecho.status, criadoEm: agora() }, ...x.consultas].slice(0, 200) }),
        "consulta",
        pergunta.slice(0, 120),
      );
    }
    return desfecho;
  };
  const vigencia = e && e.perfil.vigencia !== "hoje" ? e.perfil.vigencia : undefined;

  return (
    <>
      {endereco && <PesquisaMesa
        key={endereco.conversa}
        turnosIniciais={endereco.turnos}
        perguntaInicial={endereco.q}
        aoMudar={guardar}
        executar={executar}
        falhaRede="Não foi possível montar a resposta neste navegador."
        dataInicial={vigencia}
        casos={e?.casos.map((x) => ({ id: x.id, titulo: x.titulo }))}
        casoInicial={casoInicial && e?.casos.some((x) => x.id === casoInicial) ? casoInicial : ""}
        nome={eu ? chamadoDe(eu.nome) : undefined}
        sugestoes={modo === "extrativo" ? SUGESTOES_SEM_IA : undefined}
        minimo={2}
        conectarIa={modo === "extrativo" ? ligarIa : undefined}
        revisarDitado={modo !== "extrativo" && modo !== "groq" && c.lembrar && c.chave.trim() ? (t) => revisarComModelo(modo, c.chave.trim(), c.modelo, t) : undefined}
        notaAnexos={modo === "extrativo" ? "Sem IA, o texto do anexo é lido mas não entra na resposta. Escolha um modelo em Resposta para ele ser considerado." : undefined}
        opcoesCampo={
          <span className="app-data">
            <span className="app-data-rotulo">Resposta</span>
            <Seletor value={modo} onChange={(v) => escolher(v as Modo)} rotulo="Quem redige a resposta" compacto opcoes={MODOS.map((m) => ({ valor: m.id, rotulo: m.nome }))} />
          </span>
        }
        abaixoDoCampo={
          modo === "extrativo" ? (
            <div className="demo-ia-desligada" role="note">
              <span aria-hidden="true" />
              <p>
                <strong>Versão de teste, sem IA.</strong> As perguntas frequentes da Reforma e do contencioso têm resposta pré-conferida, escrita pela
                equipe e com cada citação conferida na base. Nas demais, mostro o trecho literal da norma só quando a busca tem confiança; quando
                não tem, digo que não encontrei e indico o que ler. A IA que redige qualquer resposta entra no beta.
              </p>
              <button type="button" className="mesa-botao secundario" onClick={ligarIa}>
                Tenho uma chave de IA
              </button>
            </div>
          ) : (
            <div className="mesa-cartao lab-config demo-origem mesa-entra" data-conectado={c.lembrar ? "" : undefined} key={modo}>
              {!c.lembrar && <p className="mesa-nota">
                {modo === "openrouter" ? (
                  <>
                    Para testar sem custo. O OpenRouter dá acesso grátis a modelos abertos e aceita chamadas direto deste navegador. Crie a sua
                    chave em{" "}
                    <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">openrouter.ai/keys</a>, cole abaixo e toque em Salvar e testar.
                  </>
                ) : modo === "groq" ? (
                  "O Groq não aceita chamadas direto do navegador, e esta demonstração não tem servidor. A chave dele funciona no app publicado com servidor (LLM_PROVEDOR=groq). Aqui, use o OpenRouter."
                ) : (
                  "O Claude é chamado direto deste navegador, com a sua chave. O custo sai da sua conta, e cada pergunta custa centavos."
                )}
              </p>}
              <CamposChave c={c} trocar={(p) => escolher(p)} />
            </div>
          )
        }
      />}
    </>
  );
}
