import { MarcarPasso } from "@/components/demo/roteiro";
import { CalculoDemo } from "@/components/demo/ComEscritorio";

export const metadata = { title: "Cálculo — demonstração AdvFin" };

export default function Pagina() {
  return (
    <>
      <MarcarPasso id="calculo" />
      <CalculoDemo />
    </>
  );
}
