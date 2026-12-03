"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Seletor } from "@/components/ui/Seletor";
import { Simbolo } from "@/components/app/Marca";
import { criarDemo, useDemo } from "./estado";
import { criarVisita } from "./exemplo";
import { PASSOS } from "./roteiro";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

/**
 * Na primeira visita, a pessoa entra num escritório de exemplo com um toque (só o nome, se
 * quiser) ou cria o próprio do zero. Depois disso, a demonstração abre direto, com os dados
 * guardados no navegador.
 */
export function Portao({ children }: { children: ReactNode }) {
  const e = useDemo();
  const [doZero, setDoZero] = useState(false);
  if (e === undefined) return <div className="demo-carregando" aria-hidden="true" />;
  if (e === null) return doZero ? <Cadastro voltar={() => setDoZero(false)} /> : <Boasvindas doZero={() => setDoZero(true)} />;
  return <>{children}</>;
}

function Boasvindas({ doZero }: { doZero: () => void }) {
  const entrar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    criarVisita(String(new FormData(ev.currentTarget).get("nome") ?? "").trim().slice(0, 60));
  };
  return (
    <div className="demo-cadastro boasvindas mesa-entra">
      <form className="mesa-cartao" onSubmit={entrar}>
        <p className="mesa-autor">
          <Simbolo /> AdvFin · versão de teste
        </p>
        <h2>
          A IA do tributarista, com a norma ao lado.
          <span>Teste em uns 5 minutos, sem cadastro.</span>
        </h2>
        <p>
          Você entra num escritório de exemplo, com um caso de uma distribuidora de alimentos na transição para IBS e CBS. Um roteiro curto
          mostra o essencial; depois, fique à vontade para perguntar o que quiser.
        </p>
        <ol className="boasvindas-passos">
          {PASSOS.map((p) => (
            <li key={p.id}>{p.titulo}</li>
          ))}
        </ol>
        <div className="campo">
          <label htmlFor="v-nome">Como quer ser chamado? (opcional)</label>
          <input id="v-nome" name="nome" autoComplete="given-name" placeholder="Ex.: Dra. Helena" maxLength={60} />
        </div>
        <div className="mesa-form-pe boasvindas-pe">
          <button type="button" className="boasvindas-zero" onClick={doZero}>
            Prefiro criar o meu escritório do zero
          </button>
          <button className="mesa-botao">Entrar na versão de teste</button>
        </div>
        <p className="mesa-nota">Dados fictícios, salvos só neste navegador. Nenhum dado seu é enviado.</p>
      </form>
    </div>
  );
}

function Cadastro({ voltar }: { voltar: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const enviar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("nome").length < 2) return setErro("Informe o seu nome.");
    if (v("escritorio").length < 2) return setErro("Informe o nome do escritório.");
    if (v("email") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) return setErro("Revise o e-mail.");
    criarDemo({
      nome: v("nome"),
      email: v("email").toLowerCase(),
      cargo: v("cargo"),
      oab: v("oab"),
      uf: v("uf"),
      escritorio: v("escritorio"),
      dominio: v("email").split("@")[1]?.toLowerCase() ?? "",
      exemplo: f.get("exemplo") === "on",
    });
  };
  return (
    <div className="demo-cadastro mesa-entra">
      <form className="mesa-cartao" onSubmit={enviar} noValidate>
        <p className="mesa-autor">
          <Simbolo /> AdvFin · demonstração
        </p>
        <h2>Crie o seu perfil e o do escritório</h2>
        <p>Você entra como Titular, com acesso de administrador a tudo: pessoas, casos, configurações e auditoria. Fica salvo só neste navegador.</p>
        {erro && <p className="alerta erro" role="alert">{erro}</p>}
        <p className="mesa-rotulo">Você</p>
        <div className="duas-col">
          <div className="campo">
            <label htmlFor="d-nome">Nome</label>
            <input id="d-nome" name="nome" autoComplete="name" required />
          </div>
          <div className="campo">
            <label htmlFor="d-cargo">Cargo</label>
            <input id="d-cargo" name="cargo" placeholder="Sócio, Gestora…" />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="d-email">E-mail profissional</label>
          <input id="d-email" name="email" type="email" autoComplete="email" />
        </div>
        <div className="duas-col">
          <div className="campo">
            <label htmlFor="d-oab">OAB (opcional)</label>
            <input id="d-oab" name="oab" inputMode="numeric" />
          </div>
          <div className="campo">
            <label htmlFor="d-uf">UF</label>
            <Seletor id="d-uf" name="uf" defaultValue="" opcoes={[{ valor: "", rotulo: "—" }, ...UFS.map((u) => ({ valor: u, rotulo: u }))]} />
          </div>
        </div>
        <p className="mesa-rotulo">Escritório</p>
        <div className="campo">
          <label htmlFor="d-escritorio">Nome do escritório</label>
          <input id="d-escritorio" name="escritorio" autoComplete="organization" required />
        </div>
        <label className="mesa-escolha">
          <input type="checkbox" name="exemplo" defaultChecked />
          <span>
            Incluir uma equipe de exemplo
            <small>Três pessoas fictícias, uma de cada nível, para ver pessoas, níveis e casos funcionando.</small>
          </span>
        </label>
        <div className="mesa-form-pe boasvindas-pe">
          <button type="button" className="boasvindas-zero" onClick={voltar}>
            Voltar ao escritório de exemplo
          </button>
          <button className="mesa-botao">Criar e entrar</button>
        </div>
      </form>
    </div>
  );
}
