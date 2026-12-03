import type { Metadata } from "next";
import { NavegacaoDemo } from "@/components/demo/NavegacaoDemo";
import { Portao } from "@/components/demo/Portao";
import { RoteiroFaixa } from "@/components/demo/roteiro";
import "@/styles/mesa.css";
import "@/styles/celular.css";
import "@/styles/tema.css";
import { TemaApp } from "@/components/app/Tema";

/*
 * Demonstração estática do app, publicada no GitHub Pages em /app/.
 * Só entra no build estático: scripts/_estatico.sh copia esta pasta para src/app/app
 * depois de tirar a área logada de verdade. Nada aqui fala com servidor: o escritório
 * inteiro fica no localStorage do navegador (components/demo/estado.ts).
 */
export const metadata: Metadata = {
  title: "Versão de teste — AdvFin",
  robots: { index: false, follow: false },
};

export default function LayoutDemo({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-corpo">
      <TemaApp />
      <div className="mesa">
        <NavegacaoDemo />
        <main className="mesa-principal" id="conteudo">
          <RoteiroFaixa />
          <Portao>{children}</Portao>
        </main>
      </div>
    </div>
  );
}
