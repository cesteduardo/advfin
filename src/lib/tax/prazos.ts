/**
 * Calculadora de prazos do tributarista: contencioso administrativo federal, mandado de
 * segurança, embargos à execução fiscal, decadência, prescrição e restituição.
 *
 * Regra da casa, a mesma do cronograma: o cálculo é determinístico (a mesma entrada dá sempre
 * a mesma data), cada prazo traz a norma e o trecho literal que o fundamenta, e o teste
 * prazos.test.ts confere cada trecho contra public/base. Datas em AAAA-MM-DD, sem fuso.
 *
 * Calendário: feriados nacionais (Lei 662/1949, Lei 6.802/1980, Lei 9.093/1995 e Lei
 * 14.759/2023) e, por padrão, os pontos facultativos federais de Carnaval e Corpus Christi.
 * Feriados estaduais e municipais e suspensões de expediente do órgão não entram: a tela avisa.
 */

export type IdPrazo =
  | "impugnacao"
  | "recurso-voluntario"
  | "mandado-seguranca"
  | "embargos-execucao"
  | "decadencia-173"
  | "decadencia-150"
  | "prescricao-174"
  | "restituicao-168";

export interface FontePrazo {
  /** id da norma no índice da base (public/base/indice.json). */
  norma: string;
  /** Nome curto para a tela. */
  nome: string;
  rotulo: string;
  /** Trecho literal do dispositivo. */
  trecho: string;
}

export interface DefPrazo {
  id: IdPrazo;
  grupo: "Administrativo federal" | "Judicial" | "Decadência e prescrição";
  rotulo: string;
  /** O que a data de entrada significa. */
  marco: string;
  fontes: FontePrazo[];
  /** Premissas e cuidados mostrados junto do resultado. */
  notas: string[];
}

const D70235 = "decreto-70235-1972";
const CTN = "lei-5172-1966";
const CPC = "lei-13105-2015";

export const PRAZOS: DefPrazo[] = [
  {
    id: "impugnacao",
    grupo: "Administrativo federal",
    rotulo: "Impugnação de auto de infração (PAF federal)",
    marco: "Data da intimação da exigência",
    fontes: [
      { norma: D70235, nome: "Decreto 70.235/1972", rotulo: "art. 15", trecho: "será apresentada ao órgão preparador no prazo de 20 (vinte) dias úteis, contado da data em que for feita a intimação da exigência" },
      { norma: D70235, nome: "Decreto 70.235/1972", rotulo: "art. 5º", trecho: "será excluído da contagem o dia do início e incluído o dia do vencimento" },
    ],
    notas: [
      "Na intimação por via postal sem data de recebimento, ou por meio eletrônico, a data da intimação segue as regras do art. 23 do Decreto 70.235: confira qual se aplica.",
    ],
  },
  {
    id: "recurso-voluntario",
    grupo: "Administrativo federal",
    rotulo: "Recurso voluntário ao CARF",
    marco: "Data da ciência da decisão de primeira instância",
    fontes: [
      { norma: D70235, nome: "Decreto 70.235/1972", rotulo: "art. 33", trecho: "Da decisão caberá recurso voluntário, total ou parcial, com efeito suspensivo, dentro dos 20 (vinte) dias úteis seguintes à ciência da decisão" },
      { norma: D70235, nome: "Decreto 70.235/1972", rotulo: "art. 5º", trecho: "será excluído da contagem o dia do início e incluído o dia do vencimento" },
    ],
    notas: [],
  },
  {
    id: "mandado-seguranca",
    grupo: "Judicial",
    rotulo: "Mandado de segurança",
    marco: "Data da ciência do ato impugnado",
    fontes: [
      { norma: "lei-12016-2009", nome: "Lei 12.016/2009", rotulo: "art. 23", trecho: "O direito de requerer mandado de segurança extinguir-se-á decorridos 120 (cento e vinte) dias, contados da ciência, pelo interessado, do ato impugnado" },
    ],
    notas: [
      "Prazo decadencial, em dias corridos: não se suspende no recesso forense.",
      "Contra lei em tese não cabe mandado de segurança, e no preventivo não há prazo: o cálculo vale para o ato concreto já praticado.",
    ],
  },
  {
    id: "embargos-execucao",
    grupo: "Judicial",
    rotulo: "Embargos à execução fiscal",
    marco: "Data do depósito, da juntada da fiança ou do seguro, ou da intimação da penhora",
    fontes: [
      { norma: "lei-6830-1980", nome: "Lei 6.830/1980", rotulo: "art. 16", trecho: "O executado oferecerá embargos, no prazo de 30 (trinta) dias, contados" },
      { norma: CPC, nome: "CPC", rotulo: "art. 219", trecho: "Na contagem de prazo em dias, estabelecido por lei ou pelo juiz, computar-se-ão somente os dias úteis" },
      { norma: CPC, nome: "CPC", rotulo: "art. 220", trecho: "Suspende-se o curso do prazo processual nos dias compreendidos entre 20 de dezembro e 20 de janeiro, inclusive" },
    ],
    notas: [
      "Contado em dias úteis (CPC, art. 219), com a suspensão de 20/12 a 20/1 (CPC, art. 220). Ao lado, a data em dias corridos, por cautela: confira o entendimento do juízo.",
      "O termo inicial depende da forma de garantia (art. 16, I a III). Na intimação eletrônica, a contagem começa no primeiro dia útil seguinte à intimação.",
    ],
  },
  {
    id: "decadencia-173",
    grupo: "Decadência e prescrição",
    rotulo: "Decadência: lançamento de ofício ou sem pagamento",
    marco: "Data do fato gerador",
    fontes: [
      { norma: CTN, nome: "CTN", rotulo: "art. 173", trecho: "O direito de a Fazenda Pública constituir o crédito tributário extingue-se após 5 (cinco) anos, contados: I - do primeiro dia do exercício seguinte àquele em que o lançamento poderia ter sido efetuado" },
    ],
    notas: [
      "Premissa: o lançamento poderia ter sido feito no mesmo ano do fato gerador. Em tributo de apuração anual ou com vencimento no ano seguinte, ajuste a data.",
      "Na anulação do lançamento por vício formal, o prazo recomeça da decisão definitiva (art. 173, II). Medida preparatória notificada antecipa o início (parágrafo único).",
      "Para tributo sujeito a homologação sem nenhum pagamento, ou com dolo, fraude ou simulação, aplica-se este artigo, e não o art. 150, § 4º.",
    ],
  },
  {
    id: "decadencia-150",
    grupo: "Decadência e prescrição",
    rotulo: "Decadência: lançamento por homologação com pagamento",
    marco: "Data do fato gerador",
    fontes: [
      { norma: CTN, nome: "CTN", rotulo: "art. 150", trecho: "Se a lei não fixar prazo a homologação, será êle de cinco anos, a contar da ocorrência do fato gerador" },
    ],
    notas: ["Vale quando houve pagamento antecipado, ainda que parcial, e não houve dolo, fraude ou simulação; do contrário, use o art. 173, I."],
  },
  {
    id: "prescricao-174",
    grupo: "Decadência e prescrição",
    rotulo: "Prescrição da cobrança",
    marco: "Data da constituição definitiva do crédito",
    fontes: [
      { norma: CTN, nome: "CTN", rotulo: "art. 174", trecho: "A ação para a cobrança do crédito tributário prescreve em cinco anos, contados da data da sua constituição definitiva" },
    ],
    notas: [
      "A prescrição se interrompe, entre outros atos, pelo despacho que ordena a citação, pelo protesto da CDA e pelo reconhecimento do débito, como o pedido de parcelamento (art. 174, § 1º). Interrompida, recomeça do zero.",
      "Enquanto pende impugnação ou recurso administrativo, o crédito não está definitivamente constituído.",
    ],
  },
  {
    id: "restituicao-168",
    grupo: "Decadência e prescrição",
    rotulo: "Restituição do indébito",
    marco: "Data da extinção do crédito (o pagamento indevido)",
    fontes: [
      { norma: CTN, nome: "CTN", rotulo: "art. 168", trecho: "O direito de pleitear a restituição extingue-se com o decurso do prazo de 5 (cinco) anos, contados: I - nas hipótese dos incisos I e II do art. 165, da data da extinção do crédito tributário" },
    ],
    notas: [
      "No lançamento por homologação, o crédito se considera extinto no pagamento antecipado (LC 118/2005, art. 3º).",
      "Se a restituição decorre de decisão que reformou a condenação, o prazo conta da decisão definitiva (art. 168, II).",
    ],
  },
];

// ── Calendário ──────────────────────────────────────────────────────────────

const iso = (d: Date) => d.toISOString().slice(0, 10);
const deIso = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new RangeError(`data inválida: ${s}`);
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || iso(d) !== s) throw new RangeError(`data inválida: ${s}`);
  return d;
};
const somarDias = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
export function pascoa(ano: number): string {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** Dias sem expediente no ano, com o nome. */
export function feriados(ano: number, pontosFacultativos = true): Map<string, string> {
  const m = new Map<string, string>();
  const fixo = (mmdd: string, nome: string) => m.set(`${ano}-${mmdd}`, nome);
  fixo("01-01", "Confraternização Universal");
  fixo("04-21", "Tiradentes");
  fixo("05-01", "Dia do Trabalho");
  fixo("09-07", "Independência");
  fixo("10-12", "Nossa Senhora Aparecida");
  fixo("11-02", "Finados");
  fixo("11-15", "Proclamação da República");
  if (ano >= 2024) fixo("11-20", "Dia Nacional de Zumbi e da Consciência Negra");
  fixo("12-25", "Natal");
  const p = deIso(pascoa(ano));
  m.set(iso(somarDias(p, -2)), "Sexta-feira Santa");
  if (pontosFacultativos) {
    m.set(iso(somarDias(p, -48)), "Carnaval (ponto facultativo)");
    m.set(iso(somarDias(p, -47)), "Carnaval (ponto facultativo)");
    m.set(iso(somarDias(p, 60)), "Corpus Christi (ponto facultativo)");
  }
  return m;
}

const cacheFeriados = new Map<string, Map<string, string>>();
function nomeFeriado(dia: string, pf: boolean): string | undefined {
  const chave = `${dia.slice(0, 4)}-${pf}`;
  if (!cacheFeriados.has(chave)) cacheFeriados.set(chave, feriados(Number(dia.slice(0, 4)), pf));
  return cacheFeriados.get(chave)!.get(dia);
}

/** Motivo de o dia não ser útil, ou null se for útil. */
export function motivoNaoUtil(dia: string, pontosFacultativos = true, recessoForense = false): string | null {
  const d = deIso(dia);
  const sem = d.getUTCDay();
  if (sem === 0) return "domingo";
  if (sem === 6) return "sábado";
  const f = nomeFeriado(dia, pontosFacultativos);
  if (f) return f;
  if (recessoForense) {
    const md = dia.slice(5);
    if (md >= "12-20" || md <= "01-20") return "suspensão de 20/12 a 20/1 (CPC, art. 220)";
  }
  return null;
}

export const diaUtil = (dia: string, pf = true, recesso = false) => motivoNaoUtil(dia, pf, recesso) === null;

export function proximoDiaUtil(dia: string, pf = true, recesso = false): string {
  let d = deIso(dia);
  while (!diaUtil(iso(d), pf, recesso)) d = somarDias(d, 1);
  return iso(d);
}

// ── Cálculo ─────────────────────────────────────────────────────────────────

export interface DiaPulado {
  dia: string;
  motivo: string;
}

export interface ResultadoPrazo {
  id: IdPrazo;
  marco: string;
  /** Primeiro dia da contagem. */
  inicio: string;
  /** Último dia para praticar o ato (ou dia em que o direito se extingue). */
  vencimento: string;
  /** Descrição curta da contagem, para a tela. */
  contagem: string;
  /** Dias não úteis pulados dentro do prazo (só nos prazos em dias úteis). */
  pulados: DiaPulado[];
  /** Data alternativa, quando a forma de contagem é discutida (embargos em dias corridos). */
  alternativa?: { vencimento: string; contagem: string };
  /** Quando o vencimento em dias corridos cai em dia sem expediente. */
  prorrogacao?: { vencimento: string; motivo: string };
}

function contarDiasUteis(marco: string, n: number, pf: boolean, recesso: boolean) {
  let d = deIso(marco);
  let contados = 0;
  let inicio = "";
  const pulados: DiaPulado[] = [];
  while (contados < n) {
    d = somarDias(d, 1);
    const dia = iso(d);
    const m = motivoNaoUtil(dia, pf, recesso);
    if (m) {
      if (inicio) pulados.push({ dia, motivo: m });
      continue;
    }
    if (!inicio) inicio = dia;
    contados++;
  }
  return { inicio, vencimento: iso(d), pulados };
}

/** Soma anos civis: o prazo vence no dia de igual número (29/2 vira 28/2 em ano comum). */
function somarAnos(dia: string, anos: number): string {
  const [a, m, d] = dia.split("-").map(Number);
  const alvo = new Date(Date.UTC(a + anos, m - 1, d));
  if (alvo.getUTCMonth() !== m - 1) return iso(new Date(Date.UTC(a + anos, m, 0)));
  return iso(alvo);
}

export interface OpcoesPrazo {
  /** Carnaval e Corpus Christi como dias sem expediente (padrão: sim). */
  pontosFacultativos?: boolean;
}

export function calcularPrazo(id: IdPrazo, marco: string, op: OpcoesPrazo = {}): ResultadoPrazo {
  deIso(marco);
  const pf = op.pontosFacultativos ?? true;
  switch (id) {
    case "impugnacao":
    case "recurso-voluntario": {
      const r = contarDiasUteis(marco, 20, pf, false);
      return { id, marco, ...r, contagem: "20 dias úteis, excluído o dia da intimação ou da ciência" };
    }
    case "embargos-execucao": {
      const r = contarDiasUteis(marco, 30, pf, true);
      const corrido = iso(somarDias(deIso(marco), 30));
      const corridoUtil = proximoDiaUtil(corrido, pf, false);
      return {
        id,
        marco,
        ...r,
        contagem: "30 dias úteis, com a suspensão de 20/12 a 20/1",
        alternativa: { vencimento: corridoUtil, contagem: `30 dias corridos, sem a suspensão do recesso${corridoUtil !== corrido ? ` (o 30º dia, ${dataBR(corrido)}, não é útil)` : ""}: a data mais conservadora` },
      };
    }
    case "mandado-seguranca": {
      const inicio = iso(somarDias(deIso(marco), 1));
      const vencimento = iso(somarDias(deIso(marco), 120));
      const m = motivoNaoUtil(vencimento, pf, false);
      return {
        id,
        marco,
        inicio,
        vencimento,
        pulados: [],
        contagem: "120 dias corridos da ciência do ato",
        prorrogacao: m ? { vencimento: proximoDiaUtil(vencimento, pf, false), motivo: m } : undefined,
      };
    }
    case "decadencia-173": {
      const inicio = `${Number(marco.slice(0, 4)) + 1}-01-01`;
      return { id, marco, inicio, vencimento: `${Number(marco.slice(0, 4)) + 5}-12-31`, pulados: [], contagem: "5 anos a partir de 1º de janeiro do ano seguinte" };
    }
    case "decadencia-150":
    case "prescricao-174":
    case "restituicao-168": {
      const inicio = iso(somarDias(deIso(marco), 1));
      return { id, marco, inicio, vencimento: somarAnos(marco, 5), pulados: [], contagem: "5 anos, vencendo no dia de igual número" };
    }
  }
}

export const dataBR = (s: string) => s.split("-").reverse().join("/");

/** Dias corridos de hoje até o vencimento (negativo: já venceu). */
export function diasAte(hoje: string, vencimento: string): number {
  return Math.round((deIso(vencimento).getTime() - deIso(hoje).getTime()) / 86_400_000);
}
