"use client";

import { useId, useMemo, useState } from "react";
import { Cabeca } from "./Cabeca";
import { CampoData } from "@/components/ui/CampoData";
import { Seletor } from "@/components/ui/Seletor";
import { PRAZOS, calcularPrazo, dataBR, diasAte, type IdPrazo } from "@/lib/tax/prazos";

const hoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const diaDaSemana = (s: string) => SEMANA[new Date(`${s}T00:00:00Z`).getUTCDay()];

function Falta({ vencimento }: { vencimento: string }) {
  const n = diasAte(hoje(), vencimento);
  if (n < 0) return <span className="prazo-falta vencido">venceu há {-n} {-n === 1 ? "dia" : "dias"}</span>;
  if (n === 0) return <span className="prazo-falta hoje">vence hoje</span>;
  return <span className={`prazo-falta${n <= 5 ? " perto" : ""}`}>faltam {n} {n === 1 ? "dia" : "dias"}</span>;
}

/** Calculadora de prazos: data de entrada, prazo escolhido, vencimento com a norma ao lado. */
export function Prazos({ trilha }: { trilha: string }) {
  const id = useId();
  const [tipo, setTipo] = useState<IdPrazo>("impugnacao");
  const [marco, setMarco] = useState(hoje());
  const [pf, setPf] = useState(true);
  const def = PRAZOS.find((p) => p.id === tipo)!;
  const r = useMemo(() => {
    try {
      return calcularPrazo(tipo, marco, { pontosFacultativos: pf });
    } catch {
      return null;
    }
  }, [tipo, marco, pf]);
  const emAnos = tipo.startsWith("decadencia") || tipo === "prescricao-174" || tipo === "restituicao-168";

  return (
    <>
      <Cabeca
        trilha={trilha}
        titulo="Prazos"
        descricao="Contencioso, decadência e prescrição. Cálculo determinístico: a mesma data dá sempre o mesmo vencimento, com a norma ao lado."
      />
      <div className="ferramenta">
        <form className="mesa-cartao" onSubmit={(ev) => ev.preventDefault()}>
          <div className="campo">
            <label htmlFor={`${id}-tipo`}>Prazo</label>
            <Seletor
              id={`${id}-tipo`}
              value={tipo}
              onChange={(v) => setTipo(v as IdPrazo)}
              opcoes={PRAZOS.map((p) => ({ valor: p.id, rotulo: `${p.rotulo}` }))}
            />
          </div>
          <div className="campo">
            <label htmlFor={`${id}-marco`}>{def.marco}</label>
            <CampoData id={`${id}-marco`} value={marco} onChange={setMarco} rotulo={def.marco} min="1990-01-01" />
          </div>
          {!emAnos && (
            <label className="prazo-opcao">
              <input type="checkbox" checked={pf} onChange={(e) => setPf(e.target.checked)} />
              Tratar Carnaval e Corpus Christi como dias sem expediente
            </label>
          )}
          <p className="nota-pequena">
            Entram os feriados nacionais. Feriados estaduais e municipais, pontos facultativos locais e suspensões de expediente do órgão ou do
            tribunal não entram: confira no calendário de quem recebe o ato.
          </p>
        </form>

        <div className="mesa-coluna">
          {!r ? (
            <p className="alerta erro">Data inválida.</p>
          ) : (
            <article className="mesa-cartao prazo-resultado">
              <p className="duo-rotulo">{def.rotulo}</p>
              <p className="prazo-data">
                {dataBR(r.vencimento)}
                <small> {diaDaSemana(r.vencimento)}</small>
              </p>
              <p className="prazo-linha">
                <Falta vencimento={r.prorrogacao?.vencimento ?? r.vencimento} /> · {r.contagem}; a contagem começa em {dataBR(r.inicio)}.
              </p>
              {emAnos && <p className="prazo-linha">O direito se extingue ao fim desse dia.</p>}
              {r.prorrogacao && (
                <p className="prazo-aviso">
                  O 120º dia cai em {r.prorrogacao.motivo}. Prorrogação para {dataBR(r.prorrogacao.vencimento)}, primeiro dia útil, aplicando o CPC, art.
                  224, § 1º: por ser prazo decadencial, protocole antes se puder.
                </p>
              )}
              {r.alternativa && (
                <p className="prazo-aviso">
                  Em dias corridos: <strong>{dataBR(r.alternativa.vencimento)}</strong>, {r.alternativa.contagem}.
                </p>
              )}
              {r.pulados.length > 0 && (
                <details className="prazo-pulados">
                  <summary>{r.pulados.length} {r.pulados.length === 1 ? "dia não contado" : "dias não contados"} dentro do prazo</summary>
                  <ul>
                    {r.pulados
                      .filter((p) => !/sábado|domingo/.test(p.motivo))
                      .map((p) => (
                        <li key={p.dia}>
                          {dataBR(p.dia)} · {p.motivo}
                        </li>
                      ))}
                    {r.pulados.some((p) => /sábado|domingo/.test(p.motivo)) && <li>Mais os sábados e domingos.</li>}
                  </ul>
                </details>
              )}

              <div className="prazo-fontes">
                <p className="mesa-rotulo">Fundamento</p>
                {def.fontes.map((f) => (
                  <blockquote key={f.norma + f.rotulo}>
                    <cite>
                      {f.nome}, {f.rotulo}
                    </cite>
                    <p>“{f.trecho}”</p>
                  </blockquote>
                ))}
              </div>
              {def.notas.length > 0 && (
                <ul className="prazo-notas">
                  {def.notas.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
              <p className="mesa-aviso-ia">
                Sem uso de IA: data calculada por regra fixa a partir do texto da base, ainda não revisado pelo curador. Não é parecer: o advogado
                confere a data e responde pelo protocolo.
              </p>
            </article>
          )}
        </div>
      </div>
    </>
  );
}
