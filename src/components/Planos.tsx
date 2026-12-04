"use client";

import { useState } from "react";
import { Segmentado } from "./Segmentado";
import { formatarReais } from "@/lib/tax/money";

type Periodo = "mensal" | "anual";

/** Item com `breve`: ainda não existe no produto e aparece marcado "em breve" (Provimento 205/2021 da OAB: não prometer o que não há). */
type Item = string | { t: string; breve: true };
const breve = (t: string): Item => ({ t, breve: true });

/**
 * Na fase de validação, a landing mostra só dois planos e "fale conosco" (menos opções, respostas
 * mais claras na entrevista). Os demais ficam aqui, com `oculto`, para voltar quando o preço for validado.
 */
const PLANOS: { nome: string; publico: string; centavos: number | null; unidade: string; itens: Item[]; recomendado?: boolean; oculto?: boolean }[] = [
  { nome: "Essencial", publico: "Advogado autônomo", centavos: 19_700, unidade: "/mês", itens: ["Pesquisa fundamentada", "Copiloto da Reforma", "Impressão e PDF da resposta", breve("Minuta em Word com as citações"), "Limite mensal de consultas"] },
  { nome: "Escritório", publico: "3 a 20 usuários", centavos: 24_900, unidade: "/usuário/mês", itens: ["Tudo do Essencial", "Casos, notas e conversas da equipe", "Colaboração e papéis", breve("Base privada do escritório"), breve("Modelos e estilo próprios")], recomendado: true },
  { nome: "Tributário Pro", publico: "Escritórios e jurídicos de empresa", centavos: 44_900, unidade: "/usuário/mês", itens: ["Tudo do Escritório", breve("Simulador avançado de créditos"), breve("Análise de SPED"), breve("Monitoramento por cliente")], oculto: true },
  { nome: "Equipes maiores e empresas", publico: "Bancas, jurídicos e fiscais de empresa", centavos: null, unidade: "", itens: ["Proposta conforme o tamanho da equipe", breve("SSO, API e auditoria dedicada"), breve("Contrato e SLA próprios")] },
];

/** Anual = 10 mensalidades (dois meses de desconto), exibido como equivalente mensal. */
const anualPorMes = (c: number) => Math.round((c * 10) / 12);
const semCentavos = (txt: string) => txt.replace(/,00$/, "");

export function Planos() {
  const [periodo, setPeriodo] = useState<Periodo>("mensal");
  return (
    <>
      <div className="planos-periodo">
        <Segmentado
          rotulo="Período de cobrança"
          valor={periodo}
          muda={setPeriodo}
          opcoes={[
            { id: "mensal", nome: "Mensal" },
            { id: "anual", nome: <>Anual <span className="selo-desconto">2 meses grátis</span></> },
          ]}
        />
      </div>
      <div className="planos">
        {PLANOS.filter((p) => !p.oculto).map((p) => {
          const preco = p.centavos === null ? null : periodo === "mensal" ? p.centavos : anualPorMes(p.centavos);
          return (
            <article key={p.nome} className={`plano${p.recomendado ? " recomendado" : ""}`}>
              {p.recomendado && <p className="sobretitulo">Recomendado</p>}
              <h3>{p.nome}</h3>
              <p className="nota-pequena">{p.publico}</p>
              <p className="preco" aria-live="polite">
                {preco === null ? "Sob consulta" : semCentavos(formatarReais(preco))} <small>{p.unidade}</small>
              </p>
              <p className="preco-nota">
                {p.centavos === null
                  ? "Proposta sob medida"
                  : periodo === "anual"
                    ? `${semCentavos(formatarReais(p.centavos * 10))} por ano`
                    : "Cobrança mensal, sem fidelidade"}
              </p>
              <ul>
                {p.itens.map((i) =>
                  typeof i === "string" ? (
                    <li key={i}>{i}</li>
                  ) : (
                    <li key={i.t} className="em-breve">
                      {i.t} <span className="selo-breve">em breve</span>
                    </li>
                  ),
                )}
              </ul>
              <a className={`botao${p.recomendado ? " ouro" : " secundario"}`} href="#lista">
                {p.centavos === null ? "Falar conosco" : "Entrar no beta"}
              </a>
            </article>
          );
        })}
      </div>
    </>
  );
}
