import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { _limparCache } from "./base-ampliada";
import { RESPOSTAS_PRONTAS, acharRespostaPronta, responderPronta } from "./respostas-prontas";

/** Serve public/base do disco, como o GitHub Pages serve no navegador. */
const buscar = (async (url: string) => {
  const arquivo = String(url).split("/base/")[1];
  try {
    const corpo = readFileSync(join(process.cwd(), "public/base", arquivo), "utf8");
    return new Response(corpo, { status: 200 });
  } catch {
    return new Response("{}", { status: 404 });
  }
}) as typeof fetch;

const HOJE = "2026-12-03";

describe("respostas prontas", () => {
  beforeEach(() => _limparCache());

  it("cada resposta passa pelo verificador com a base publicada", async () => {
    const falhas: string[] = [];
    for (const r of RESPOSTAS_PRONTAS) {
      const d = await responderPronta(r, HOJE, buscar);
      if (d?.status !== "respondida") falhas.push(r.id);
    }
    expect(falhas).toEqual([]);
  });

  it("cada exemplo cai na própria resposta", () => {
    const erradas = RESPOSTAS_PRONTAS.flatMap((r) => r.exemplos.filter((e) => acharRespostaPronta(e)?.id !== r.id).map((e) => `${r.id}: ${e} → ${acharRespostaPronta(e)?.id}`));
    expect(erradas).toEqual([]);
  });

  it("variações de redação acham o tema certo", () => {
    const casos: [string, string][] = [
      ["quanto vou pagar de cbs no ano que vem, em 2027?", "transicao-2027"],
      ["em 2026 eu já pago ibs?", "aliquota-2026"],
      ["o icms vai acabar?", "icms-iss-extincao"],
      ["como será a redução do icms em 2030", "icms-iss-2029-2032"],
      ["escritório de advocacia paga menos IBS?", "profissionais-liberais"],
      ["como funciona o split payment", "split-payment"],
      ["a clinica medica tem desconto na reforma", "saude"],
      ["prazo do mandado de segurança", "mandado-seguranca"],
      ["prazo para embargos na execução fiscal", "embargos-execucao"],
      ["quem tem direito ao cashback", "cashback"],
      ["empresa do simples nacional e a reforma", "simples-nacional"],
      ["dá pra tomar crédito de cbs na compra de insumos?", "creditos"],
    ];
    expect(casos.map(([q]) => acharRespostaPronta(q)?.id)).toEqual(casos.map(([, id]) => id));
  });

  it("pergunta fora dos temas não vira resposta pronta", () => {
    expect(acharRespostaPronta("bom dia")).toBeNull();
    expect(acharRespostaPronta("qual a capital da França?")).toBeNull();
  });

  it("pergunta do sistema atual não cai em resposta da Reforma", () => {
    expect(acharRespostaPronta("Como funciona a substituição tributária do ICMS para bebidas?")).toBeNull();
    expect(acharRespostaPronta("ICMS sobre medicamentos tem isenção?")).toBeNull();
    expect(acharRespostaPronta("Bebidas alcoólicas pagam Imposto Seletivo?")?.id).toBe("imposto-seletivo");
    expect(acharRespostaPronta("Medicamentos têm redução no IBS?")?.id).toBe("saude");
  });
});
