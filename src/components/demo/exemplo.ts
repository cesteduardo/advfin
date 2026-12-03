"use client";

import { rodarLab } from "@/lib/pesquisa/laboratorio";
import { acharRespostaPronta, responderPronta } from "@/lib/pesquisa/respostas-prontas";
import { guardarConversa } from "./conversas";
import { alterar, criarDemo, novoId, type EstadoDemo } from "./estado";

/*
 * Escritório de exemplo para quem chega pelo link de teste: um caso tributário realista,
 * com equipe, notas e duas consultas já respondidas pela base, para nenhuma tela abrir vazia.
 * Tudo é fictício e fica só neste navegador.
 */

export const CASO_EXEMPLO = "caso-exemplo";

const PERGUNTAS_DO_CASO = [
  "Quais alimentos têm alíquota zero?",
  "O que muda em 2027?",
];

const diasAtras = (n: number, h = 10) => {
  const d = new Date(Date.now() - n * 86_400_000);
  d.setHours(h, 12, 0, 0);
  return d.toISOString();
};

export function criarVisita(nome: string) {
  criarDemo({
    nome: nome || "Visitante",
    email: "",
    cargo: "Tributarista",
    oab: "",
    uf: "SP",
    escritorio: "Escritório Exemplo",
    dominio: "exemplo.adv.br",
    exemplo: false,
  });
  alterar((e) => semear(e));
  void semearConversas();
}

function semear(e: EstadoDemo): EstadoDemo {
  const marina = { id: novoId(), nome: "Marina Couto", email: "marina@exemplo.adv.br", cargo: "Sócia", nivel: "admin" as const, situacao: "ativo" as const, desde: diasAtras(90) };
  const rafael = { id: novoId(), nome: "Rafael Lima", email: "rafael@exemplo.adv.br", cargo: "Associado", nivel: "membro" as const, situacao: "ativo" as const, desde: diasAtras(60) };
  const julia = { id: novoId(), nome: "Júlia Prado", email: "julia@exemplo.adv.br", cargo: "Estagiária", nivel: "supervisionado" as const, situacao: "ativo" as const, desde: diasAtras(20) };
  const convite = { id: novoId(), nome: "Pedro Alves", email: "pedro@exemplo.adv.br", cargo: "Associado", nivel: "membro" as const, situacao: "convidado" as const, desde: diasAtras(1) };
  return {
    ...e,
    pessoas: [...e.pessoas, marina, rafael, julia, convite],
    casos: [
      {
        id: CASO_EXEMPLO,
        titulo: "Distribuidora Ribeirão · transição IBS/CBS",
        cliente: "Distribuidora Ribeirão Alimentos Ltda. (fictícia)",
        autor: marina.id,
        criadoEm: diasAtras(6),
        incluidos: [julia.id],
        notas: [
          {
            id: novoId(),
            autor: marina.id,
            criadoEm: diasAtras(6, 9),
            texto:
              "Cliente no lucro real, distribui alimentos no interior de SP. Quer saber o efeito da CBS em 2027 sobre a margem e se os itens da cesta básica ficam com alíquota zero.",
          },
          {
            id: novoId(),
            autor: rafael.id,
            criadoEm: diasAtras(5, 15),
            texto:
              "Levantei os NCMs principais: arroz (1006.30), feijão (0713.33) e óleo de soja (1507.90). Conferir na Classificação NCM/NBS o regime de cada um e o dispositivo da LC 214/2025 que o sustenta.",
          },
          {
            id: novoId(),
            autor: marina.id,
            criadoEm: diasAtras(2, 11),
            texto:
              "Próximo passo: simular a carga com vendas de R$ 1 milhão e compras de R$ 400 mil por mês, regime padrão nas duas pontas, e comparar 2027 com 2033 para a reunião de sexta.",
          },
        ],
      },
      {
        id: novoId(),
        titulo: "Clínica Bem-Estar · regime de saúde",
        cliente: "Clínica Bem-Estar S/S (fictícia)",
        autor: rafael.id,
        criadoEm: diasAtras(12),
        incluidos: [],
        notas: [
          {
            id: novoId(),
            autor: rafael.id,
            criadoEm: diasAtras(12, 16),
            texto: "Verificar se os serviços da clínica entram na redução de 60% dos serviços de saúde e o que muda no ISS até 2032.",
          },
        ],
      },
    ],
    auditoria: [
      { id: novoId(), acao: "caso_criado", detalhe: "Distribuidora Ribeirão · transição IBS/CBS", quem: marina.id, em: diasAtras(6, 9) },
      { id: novoId(), acao: "convite", detalhe: "pedro@exemplo.adv.br", quem: marina.id, em: diasAtras(1) },
      ...e.auditoria,
    ],
  };
}

/** As duas consultas do caso de exemplo, respondidas pela base de verdade (sem IA). */
async function semearConversas() {
  const data = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  for (const [i, pergunta] of PERGUNTAS_DO_CASO.entries()) {
    try {
      const pronta = acharRespostaPronta(pergunta);
      const desfecho = (pronta && (await responderPronta(pronta, data))) || (await rodarLab({ pergunta, data, modo: "extrativo", chave: "", documentos: [], historico: [] })).desfecho;
      const quando = diasAtras(4 - i * 2, 14);
      guardarConversa({
        id: novoId(),
        caso: CASO_EXEMPLO,
        turnos: [{ id: `ex${i}`, texto: pergunta, data, hora: new Date(quando).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), desfecho, anexos: [] }],
      });
      alterar((e) => ({ ...e, consultas: [...e.consultas, { id: novoId(), pergunta, data, caso: CASO_EXEMPLO, status: desfecho.status === "respondida" ? "Respondida" : "Sem dispositivos", criadoEm: quando }] }));
    } catch {
      // Sem a base (rede fora): o caso abre só com as notas.
    }
  }
}
