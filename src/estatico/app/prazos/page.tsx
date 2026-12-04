import { MarcarPasso } from "@/components/demo/roteiro";
import { PrazosDemo } from "@/components/demo/ComEscritorio";

export const metadata = { title: "Prazos — demonstração AdvFin" };

export default function Pagina() {
  return (
    <>
      <MarcarPasso id="prazos" />
      <PrazosDemo />
    </>
  );
}
