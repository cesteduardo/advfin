import { CabecaDemo } from "@/components/demo/ComEscritorio";
import { Classificacao } from "@/components/app/Classificacao";

export const metadata = { title: "Classificação NCM/NBS — demonstração AdvFin" };

export default function ClassificacaoDemo() {
  return (
    <>
      <CabecaDemo
        secao="NCM/NBS"
        titulo="Classificação NCM/NBS"
        descricao="Tabela de exemplo, com poucas linhas e ainda não conferida pelo curador: serve para ver o formato, não para classificar. Os anexos da LC 214 entram em seguida."
      />
      <Classificacao />
    </>
  );
}
