import { Suspense } from "react";
import { PesquisaDemo } from "@/components/demo/PesquisaDemo";

export const metadata = { title: "Pesquisa — demonstração AdvFin" };

export default function PesquisaPaginaDemo() {
  return (
    <>
      <h1 className="so-leitor">Pesquisa fundamentada</h1>
      {/* A conversa aberta vem do endereço (?conversa=…), que muda sem recarregar a página. */}
      <Suspense>
        <PesquisaDemo />
      </Suspense>
    </>
  );
}
