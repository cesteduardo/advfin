import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { normalizar } from "../pesquisa/verificador";
import { PRAZOS, calcularPrazo, diaUtil, feriados, pascoa } from "./prazos";

const BASE = join(process.cwd(), "public/base");
const ix = JSON.parse(readFileSync(join(BASE, "indice.json"), "utf8")) as { normas: { id: string }[]; partes: { norma: string; arquivo: string }[] };
function dispositivo(norma: string, rotulo: string): string | null {
  for (const p of ix.partes.filter((x) => x.norma === norma)) {
    const d = (JSON.parse(readFileSync(join(BASE, p.arquivo), "utf8")).dispositivos as { rotulo: string; texto: string }[]).find((x) => x.rotulo === rotulo);
    if (d) return d.texto;
  }
  return null;
}

describe("prazos: fontes", () => {
  it("cada trecho citado está, literalmente, no dispositivo da base", () => {
    const falhas = PRAZOS.flatMap((p) =>
      p.fontes.filter((f) => !normalizar(dispositivo(f.norma, f.rotulo) ?? "").includes(normalizar(f.trecho))).map((f) => `${p.id}: ${f.norma} ${f.rotulo}`),
    );
    expect(falhas).toEqual([]);
  });
});

describe("prazos: calendário", () => {
  it("Páscoa e feriados móveis", () => {
    expect(pascoa(2026)).toBe("2026-04-05");
    expect(pascoa(2027)).toBe("2027-03-28");
    const f = feriados(2026);
    expect(f.get("2026-04-03")).toBe("Sexta-feira Santa");
    expect(f.get("2026-02-16")).toMatch(/Carnaval/);
    expect(f.get("2026-06-04")).toMatch(/Corpus Christi/);
    expect(f.get("2026-11-20")).toMatch(/Consciência Negra/);
    expect(feriados(2026, false).has("2026-02-16")).toBe(false);
  });
  it("fim de semana e feriado não são dias úteis", () => {
    expect(diaUtil("2026-12-05")).toBe(false); // sábado
    expect(diaUtil("2026-12-25")).toBe(false);
    expect(diaUtil("2026-12-04")).toBe(true);
  });
});

describe("prazos: cálculo", () => {
  it("impugnação: 20 dias úteis, exclui o dia da intimação e pula feriados", () => {
    // intimação na sexta 30/10/2026; 2/11 (Finados) e 20/11 (Consciência Negra) não contam
    const r = calcularPrazo("impugnacao", "2026-10-30");
    expect(r.inicio).toBe("2026-11-03");
    expect(r.vencimento).toBe("2026-12-01");
    expect(r.pulados.map((p) => p.dia)).toContain("2026-11-20");
  });
  it("intimação no sábado: a contagem começa na segunda", () => {
    expect(calcularPrazo("recurso-voluntario", "2026-11-07").inicio).toBe("2026-11-09");
  });
  it("mandado de segurança: 120 dias corridos, com aviso se cair sem expediente", () => {
    const r = calcularPrazo("mandado-seguranca", "2026-01-02");
    expect(r.vencimento).toBe("2026-05-02"); // sábado
    expect(r.prorrogacao?.vencimento).toBe("2026-05-04");
  });
  it("embargos: dias úteis com suspensão de 20/12 a 20/1, e a data em dias corridos ao lado", () => {
    const r = calcularPrazo("embargos-execucao", "2026-12-10");
    expect(r.pulados.some((p) => /art\. 220/.test(p.motivo))).toBe(true);
    expect(r.vencimento > "2027-02-01").toBe(true);
    expect(r.alternativa?.vencimento).toBe("2027-01-11"); // 9/1/2027 é sábado
  });
  it("decadência do art. 173, I: cinco anos a partir de 1º de janeiro seguinte", () => {
    const r = calcularPrazo("decadencia-173", "2021-03-15");
    expect(r.inicio).toBe("2022-01-01");
    expect(r.vencimento).toBe("2026-12-31");
  });
  it("art. 150, § 4º, prescrição e restituição: cinco anos no dia de igual número", () => {
    expect(calcularPrazo("decadencia-150", "2021-03-15").vencimento).toBe("2026-03-15");
    expect(calcularPrazo("prescricao-174", "2024-02-29").vencimento).toBe("2029-02-28");
  });
  it("data inválida é recusada", () => {
    expect(() => calcularPrazo("impugnacao", "2026-02-30")).toThrow();
  });
});
