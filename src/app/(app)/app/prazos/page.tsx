import { Prazos } from "@/components/app/Prazos";
import { exigirSessao } from "@/lib/auth/sessao";

export const metadata = { title: "Prazos — AdvFin" };

export default async function PaginaPrazos() {
  const s = await exigirSessao();
  return <Prazos trilha={`${s.escritorio} / Prazos`} />;
}
