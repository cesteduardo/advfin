/**
 * Catálogo do vade-mécum tributário: o que entra na base, de onde vem e em que grupo.
 *
 * Campos:
 *   tipo, numero, ano, publicada   identificação e data usada como início provisório da vigência
 *   apelido                        nome curto que o advogado lê ("CTN", "RIR/2018")
 *   esfera, ente                   federal/BR, estadual/SP, municipal/SP-capital
 *   url                            página oficial com o texto compilado (baixada pelo carregador)
 *   portal                         onde achar a página quando não há URL estável; o carregador
 *                                  então exige o arquivo salvo em --pasta
 *   arquivo                        nome do arquivo em --pasta (páginas salvas pelo navegador)
 *   recorte                        { desde: marco onde a leitura começa, ate: marco onde para,
 *                                    artigos: [de, até], prefixo: "ADCT" (antes de "art. N") }
 *   pagina                         arquivo salvo de onde ler, quando duas entradas usam a mesma
 *                                  página (CF e ADCT vêm de constituicao.htm)
 *   modo: "documento"              soluções de consulta e pareceres: guarda só a ementa
 *
 * As URLs do Planalto seguem o padrão do site (ccivil_03). Se alguma mudar, o carregador
 * avisa a norma que falhou e segue com as outras; corrija aqui ou use --pasta.
 * As datas são as das normas; o curador confere a vigência de cada dispositivo na fila.
 */

const P = "https://www.planalto.gov.br/ccivil_03";
const RECEITA = "https://normas.receita.fazenda.gov.br/sijut2consulta/consulta.action";
const SEFAZ_SP = "https://legislacao.fazenda.sp.gov.br/";
const PREFEITURA_SP = "https://legislacao.prefeitura.sp.gov.br/";
// Legislação Informatizada da Câmara dos Deputados: "texto atualizado" (normaatualizada), com as
// alterações já incorporadas e as notas de alteração. Usada quando o Planalto não abre (o ambiente
// de nuvem padrão recusa o Planalto). fonte: "camara" liga o leitor das notas da Câmara.
const CAMARA = "https://www2.camara.leg.br/legin/fed";

export const CATALOGO = [
  // ── Reforma Tributária ──
  {
    grupo: "reforma", arquivo: "emc132.htm",
    tipo: "EC", numero: "132", ano: "2023", publicada: "2023-12-21",
    ementa: "Altera o Sistema Tributário Nacional (Reforma Tributária do consumo).",
    url: `${P}/constituicao/emendas/emc/emc132.htm`,
  },
  {
    grupo: "reforma", arquivo: "lcp214.htm",
    tipo: "LC", numero: "214", ano: "2025", publicada: "2025-01-16",
    ementa: "Institui o Imposto sobre Bens e Serviços (IBS), a Contribuição Social sobre Bens e Serviços (CBS) e o Imposto Seletivo (IS).",
    url: `${P}/leis/lcp/lcp214.htm`,
  },

  // ── Reforma Tributária: regulamentação (Câmara, texto atualizado) ──
  {
    grupo: "reforma", fonte: "camara", arquivo: "leicomplementar-227-13-janeiro-2026-798657-normaatualizada-pl.html",
    tipo: "LC", numero: "227", ano: "2026", publicada: "2026-01-13", apelido: "LC 227/2026 (Comitê Gestor do IBS)",
    ementa: "Institui o Comitê Gestor do IBS (CGIBS); dispõe sobre o processo administrativo tributário do IBS e a distribuição do produto da arrecadação do IBS; institui normas gerais do ITCMD; altera o CTN, a LC 214/2025, a LC 87/1996, a LC 123/2006, a Lei 9.430/1996 e o Decreto 70.235/1972, entre outras.",
    url: `${CAMARA}/leicom/2026/leicomplementar-227-13-janeiro-2026-798657-normaatualizada-pl.html`,
  },
  {
    grupo: "reforma", fonte: "camara", arquivo: "decreto-12955-29-abril-2026-799019-normaatualizada-pe.html",
    tipo: "DECRETO", numero: "12955", ano: "2026", publicada: "2026-04-29", apelido: "Regulamento da CBS (Decreto 12.955/2026)",
    ementa: "Regulamenta a Contribuição Social sobre Bens e Serviços (CBS). O Livro I traz as disposições comuns ao IBS e à CBS.",
    url: `${CAMARA}/decret/2026/decreto-12955-29-abril-2026-799019-normaatualizada-pe.html`,
  },
  {
    grupo: "reforma", fonte: "camara", arquivo: "leicomplementar-235-27-agosto-2026-799870-normaatualizada-pl.html",
    tipo: "LC", numero: "235", ano: "2026", publicada: "2026-08-27", apelido: "LC 235/2026",
    ementa: "Dispõe sobre regras para renúncias de receita diante do choque no mercado internacional de energia e excepcionaliza benefícios tributários (minerais críticos, fertilizantes, Copa do Mundo Feminina).",
    url: `${CAMARA}/leicom/2026/leicomplementar-235-27-agosto-2026-799870-normaatualizada-pl.html`,
  },

  // ── Constituição e normas gerais ──
  {
    grupo: "federal", arquivo: "constituicao.htm",
    tipo: "CF", numero: "1988", ano: "1988", publicada: "1988-10-05", apelido: "CF/1988",
    ementa: "Constituição da República Federativa do Brasil: Sistema Tributário Nacional (arts. 145 a 162).",
    url: `${P}/constituicao/constituicao.htm`,
    recorte: { ate: "ATO DAS DISPOSI[CÇ][OÕ]ES CONSTITUCIONAIS TRANSIT[OÓ]RIAS", artigos: [145, 162] },
  },
  {
    grupo: "reforma", arquivo: "constituicao-adct.htm", pagina: "constituicao.htm",
    tipo: "CF", numero: "1988-ADCT", ano: "1988", publicada: "2023-12-21", apelido: "ADCT (CF/1988)",
    ementa: "Ato das Disposições Constitucionais Transitórias: regras de transição da Reforma Tributária (arts. 124 a 138), incluídas pela EC 132/2023.",
    url: `${P}/constituicao/constituicao.htm`,
    recorte: { desde: "ATO DAS DISPOSI[CÇ][OÕ]ES CONSTITUCIONAIS TRANSIT[OÓ]RIAS", artigos: [124, 138], prefixo: "ADCT" },
  },
  {
    grupo: "federal", arquivo: "l5172compilado.htm",
    tipo: "LEI", numero: "5172", ano: "1966", publicada: "1966-10-25", apelido: "CTN",
    ementa: "Código Tributário Nacional: dispõe sobre o Sistema Tributário Nacional e institui normas gerais de direito tributário.",
    url: `${P}/leis/l5172compilado.htm`,
  },
  {
    grupo: "federal", arquivo: "d70235cons.htm",
    tipo: "DECRETO", numero: "70235", ano: "1972", publicada: "1972-03-06", apelido: "Decreto 70.235/1972 (PAF)",
    ementa: "Dispõe sobre o processo administrativo fiscal.",
    url: `${P}/decreto/d70235cons.htm`,
  },
  {
    grupo: "federal", arquivo: "l6830.htm",
    tipo: "LEI", numero: "6830", ano: "1980", publicada: "1980-09-22", apelido: "Lei 6.830/1980 (LEF)",
    ementa: "Dispõe sobre a cobrança judicial da Dívida Ativa da Fazenda Pública.",
    url: `${P}/leis/l6830.htm`,
  },

  // ── PIS/Cofins ──
  {
    grupo: "federal", arquivo: "l9718compilada.htm",
    tipo: "LEI", numero: "9718", ano: "1998", publicada: "1998-11-27", apelido: "Lei 9.718/1998",
    ementa: "Altera a legislação tributária federal (PIS/Pasep e Cofins no regime cumulativo).",
    url: `${P}/leis/l9718compilada.htm`,
  },
  {
    grupo: "federal", arquivo: "l10637.htm",
    tipo: "LEI", numero: "10637", ano: "2002", publicada: "2002-12-30", apelido: "Lei 10.637/2002",
    ementa: "Dispõe sobre a não cumulatividade na cobrança da contribuição para o PIS/Pasep.",
    url: `${P}/leis/2002/l10637.htm`,
  },
  {
    grupo: "federal", arquivo: "l10.833.htm",
    tipo: "LEI", numero: "10833", ano: "2003", publicada: "2003-12-29", apelido: "Lei 10.833/2003",
    ementa: "Altera a legislação tributária federal (Cofins não cumulativa).",
    url: `${P}/leis/2003/l10.833.htm`,
  },
  {
    grupo: "federal", arquivo: "l10.865.htm",
    tipo: "LEI", numero: "10865", ano: "2004", publicada: "2004-04-30", apelido: "Lei 10.865/2004",
    ementa: "Dispõe sobre o PIS/Pasep-Importação e a Cofins-Importação.",
    url: `${P}/_ato2004-2006/2004/lei/l10.865.htm`,
  },

  // ── IPI ──
  {
    grupo: "federal", arquivo: "l4502.htm",
    tipo: "LEI", numero: "4502", ano: "1964", publicada: "1964-11-30", apelido: "Lei 4.502/1964 (IPI)",
    ementa: "Dispõe sobre o Imposto de Consumo, hoje Imposto sobre Produtos Industrializados.",
    url: `${P}/leis/l4502.htm`,
  },
  {
    grupo: "federal", arquivo: "d7212.htm",
    tipo: "DECRETO", numero: "7212", ano: "2010", publicada: "2010-06-15", apelido: "RIPI/2010",
    ementa: "Regulamento do Imposto sobre Produtos Industrializados.",
    url: `${P}/_ato2007-2010/2010/decreto/d7212.htm`,
  },

  // ── IRPJ/CSLL ──
  {
    grupo: "federal", arquivo: "l7689.htm",
    tipo: "LEI", numero: "7689", ano: "1988", publicada: "1988-12-15", apelido: "Lei 7.689/1988 (CSLL)",
    ementa: "Institui contribuição social sobre o lucro das pessoas jurídicas.",
    url: `${P}/leis/l7689.htm`,
  },
  {
    grupo: "federal", arquivo: "l9249.htm",
    tipo: "LEI", numero: "9249", ano: "1995", publicada: "1995-12-26", apelido: "Lei 9.249/1995",
    ementa: "Altera a legislação do imposto de renda das pessoas jurídicas e da CSLL.",
    url: `${P}/leis/l9249.htm`,
  },
  {
    grupo: "federal", arquivo: "l9430.htm",
    tipo: "LEI", numero: "9430", ano: "1996", publicada: "1996-12-27", apelido: "Lei 9.430/1996",
    ementa: "Dispõe sobre a legislação tributária federal, as contribuições para a seguridade social e o processo administrativo de consulta.",
    url: `${P}/leis/l9430.htm`,
  },
  {
    grupo: "federal", arquivo: "d9580.htm",
    tipo: "DECRETO", numero: "9580", ano: "2018", publicada: "2018-11-22", apelido: "RIR/2018",
    ementa: "Regulamento do Imposto sobre a Renda e Proventos de Qualquer Natureza.",
    url: `${P}/_ato2015-2018/2018/decreto/d9580.htm`,
  },

  // ── Simples Nacional, ICMS e ISS (normas gerais) ──
  {
    grupo: "federal", arquivo: "lcp123.htm",
    tipo: "LC", numero: "123", ano: "2006", publicada: "2006-12-14",
    ementa: "Estatuto Nacional da Microempresa e da Empresa de Pequeno Porte (Simples Nacional).",
    url: `${P}/leis/lcp/lcp123.htm`,
  },
  {
    grupo: "federal", arquivo: "lcp87.htm",
    tipo: "LC", numero: "87", ano: "1996", publicada: "1996-09-13", apelido: "LC 87/1996 (Lei Kandir)",
    ementa: "Dispõe sobre o ICMS (normas gerais).",
    url: `${P}/leis/lcp/lcp87.htm`,
  },
  {
    grupo: "federal", arquivo: "lcp116.htm",
    tipo: "LC", numero: "116", ano: "2003", publicada: "2003-07-31",
    ementa: "Dispõe sobre o ISS de competência dos Municípios e do Distrito Federal (normas gerais).",
    url: `${P}/leis/lcp/lcp116.htm`,
  },

  // ── Processo e cobrança: mandado de segurança, CADIN e parcelamentos, transação, crimes ──
  {
    grupo: "federal", arquivo: "l12016.htm",
    tipo: "LEI", numero: "12016", ano: "2009", publicada: "2009-08-10", apelido: "Lei 12.016/2009 (Mandado de Segurança)",
    ementa: "Disciplina o mandado de segurança individual e coletivo.",
    url: `${P}/_ato2007-2010/2009/lei/l12016.htm`,
  },
  {
    grupo: "federal", arquivo: "l10522.htm",
    tipo: "LEI", numero: "10522", ano: "2002", publicada: "2002-07-22", apelido: "Lei 10.522/2002 (CADIN e parcelamento)",
    ementa: "Dispõe sobre o Cadastro Informativo dos créditos não quitados de órgãos e entidades federais (CADIN) e o parcelamento de débitos.",
    url: `${P}/leis/2002/l10522.htm`,
  },
  {
    grupo: "federal", arquivo: "l13988.htm",
    tipo: "LEI", numero: "13988", ano: "2020", publicada: "2020-04-14", apelido: "Lei 13.988/2020 (Transação tributária)",
    ementa: "Dispõe sobre a transação nas hipóteses que especifica (cobrança da dívida ativa e contencioso tributário).",
    url: `${P}/_ato2019-2022/2020/lei/l13988.htm`,
  },
  {
    grupo: "federal", arquivo: "l8137.htm",
    tipo: "LEI", numero: "8137", ano: "1990", publicada: "1990-12-27", apelido: "Lei 8.137/1990 (Crimes contra a ordem tributária)",
    ementa: "Define crimes contra a ordem tributária, econômica e contra as relações de consumo.",
    url: `${P}/leis/l8137.htm`,
  },
  {
    grupo: "federal", arquivo: "l11457.htm",
    tipo: "LEI", numero: "11457", ano: "2007", publicada: "2007-03-16", apelido: "Lei 11.457/2007 (Receita Federal do Brasil)",
    ementa: "Dispõe sobre a Administração Tributária Federal e a Secretaria da Receita Federal do Brasil.",
    url: `${P}/_ato2007-2010/2007/lei/l11457.htm`,
  },
  {
    grupo: "federal", arquivo: "lcp105.htm",
    tipo: "LC", numero: "105", ano: "2001", publicada: "2001-01-10", apelido: "LC 105/2001 (Sigilo bancário)",
    ementa: "Dispõe sobre o sigilo das operações de instituições financeiras.",
    url: `${P}/leis/lcp/lcp105.htm`,
  },

  // ── Contribuições previdenciárias e IR das pessoas físicas ──
  {
    grupo: "federal", arquivo: "l8212cons.htm",
    tipo: "LEI", numero: "8212", ano: "1991", publicada: "1991-07-24", apelido: "Lei 8.212/1991 (Custeio da Seguridade Social)",
    ementa: "Dispõe sobre a organização da Seguridade Social e institui plano de custeio.",
    url: `${P}/leis/l8212cons.htm`,
  },
  {
    grupo: "federal", arquivo: "l7713.htm",
    tipo: "LEI", numero: "7713", ano: "1988", publicada: "1988-12-22", apelido: "Lei 7.713/1988 (IRPF)",
    ementa: "Altera a legislação do imposto de renda (pessoas físicas).",
    url: `${P}/leis/l7713.htm`,
  },
  {
    grupo: "federal", arquivo: "l9250.htm",
    tipo: "LEI", numero: "9250", ano: "1995", publicada: "1995-12-26", apelido: "Lei 9.250/1995 (IRPF)",
    ementa: "Altera a legislação do imposto de renda das pessoas físicas.",
    url: `${P}/leis/l9250.htm`,
  },
  {
    grupo: "federal", arquivo: "l12973.htm",
    tipo: "LEI", numero: "12973", ano: "2014", publicada: "2014-05-13", apelido: "Lei 12.973/2014",
    ementa: "Altera a legislação do IRPJ, da CSLL, do PIS/Pasep e da Cofins (convergência contábil e lucros no exterior).",
    url: `${P}/_ato2011-2014/2014/lei/l12973.htm`,
  },
  {
    grupo: "federal", arquivo: "l14596.htm",
    tipo: "LEI", numero: "14596", ano: "2023", publicada: "2023-06-14", apelido: "Lei 14.596/2023 (Preços de transferência)",
    ementa: "Dispõe sobre as regras de preços de transferência relativas ao IRPJ e à CSLL.",
    url: `${P}/_ato2023-2026/2023/lei/l14596.htm`,
  },

  // ── ICMS: convênios e benefícios; comércio exterior ──
  {
    grupo: "federal", arquivo: "lcp24.htm",
    tipo: "LC", numero: "24", ano: "1975", publicada: "1975-01-09", apelido: "LC 24/1975 (Convênios de ICMS)",
    ementa: "Dispõe sobre os convênios para a concessão de isenções do imposto sobre operações relativas à circulação de mercadorias.",
    url: `${P}/leis/lcp/lcp24.htm`,
  },
  {
    grupo: "federal", arquivo: "lcp160.htm",
    tipo: "LC", numero: "160", ano: "2017", publicada: "2017-08-08", apelido: "LC 160/2017 (Convalidação de benefícios de ICMS)",
    ementa: "Dispõe sobre convênio que permite aos Estados deliberar sobre a remissão e a reinstituição de benefícios fiscais de ICMS.",
    url: `${P}/leis/lcp/lcp160.htm`,
  },
  {
    grupo: "federal", arquivo: "d6759.htm",
    tipo: "DECRETO", numero: "6759", ano: "2009", publicada: "2009-02-06", apelido: "Regulamento Aduaneiro (Decreto 6.759/2009)",
    ementa: "Regulamenta a administração das atividades aduaneiras e a fiscalização, o controle e a tributação das operações de comércio exterior.",
    url: `${P}/_ato2007-2010/2009/decreto/d6759.htm`,
  },
  {
    grupo: "federal", arquivo: "l6404consol.htm",
    tipo: "LEI", numero: "6404", ano: "1976", publicada: "1976-12-17", apelido: "Lei 6.404/1976 (Sociedades por Ações)",
    ementa: "Dispõe sobre as sociedades por ações (base contábil do lucro real).",
    url: `${P}/leis/l6404consol.htm`,
  },

  // ── Federal: normas acrescentadas em 03/12/2026 (Câmara, texto atualizado) ──
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-225-8-janeiro-2026-798639-publicacaooriginal-177736-pl.html",
    tipo: "LC", numero: "225", ano: "2026", publicada: "2026-01-08", apelido: "LC 225/2026 (Código de Defesa do Contribuinte)",
    ementa: "Institui o Código de Defesa do Contribuinte (direitos, garantias e deveres do contribuinte; devedor contumaz).",
    url: `${CAMARA}/leicom/2026/leicomplementar-225-8-janeiro-2026-798639-publicacaooriginal-177736-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-15270-26-novembro-2025-798354-publicacaooriginal-177117-pl.html",
    tipo: "LEI", numero: "15270", ano: "2025", publicada: "2025-11-26", apelido: "Lei 15.270/2025 (IRPF: redução e tributação mínima de altas rendas)",
    ementa: "Altera as Leis 9.250/1995 e 9.249/1995 para instituir a redução do IRPF nas bases mensal e anual e a tributação mínima das pessoas físicas de altas rendas, inclusive sobre lucros e dividendos.",
    url: `${CAMARA}/lei/2025/lei-15270-26-novembro-2025-798354-publicacaooriginal-177117-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "decreto-7574-29-setembro-2011-611525-normaatualizada-pe.html",
    tipo: "DECRETO", numero: "7574", ano: "2011", publicada: "2011-09-29", apelido: "Decreto 7.574/2011 (Regulamento do PAF)",
    ementa: "Regulamenta o processo de determinação e de exigência de créditos tributários da União, o processo de consulta e outros processos administrativos fiscais.",
    url: `${CAMARA}/decret/2011/decreto-7574-29-setembro-2011-611525-normaatualizada-pe.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-14689-20-setembro-2023-794729-normaatualizada-pl.html",
    tipo: "LEI", numero: "14689", ano: "2023", publicada: "2023-09-20", apelido: "Lei 14.689/2023 (CARF: voto de qualidade)",
    ementa: "Disciplina a proclamação de resultados no CARF em caso de empate (voto de qualidade), a autorregularização e a conformidade tributária, e altera o Decreto 70.235/1972 e a Lei 9.430/1996.",
    url: `${CAMARA}/lei/2023/lei-14689-20-setembro-2023-794729-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-8397-6-janeiro-1992-363717-normaatualizada-pl.html",
    tipo: "LEI", numero: "8397", ano: "1992", publicada: "1992-01-06", apelido: "Lei 8.397/1992 (Medida cautelar fiscal)",
    ementa: "Institui medida cautelar fiscal.",
    url: `${CAMARA}/lei/1992/lei-8397-6-janeiro-1992-363717-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-7-7-setembro-1970-365193-normaatualizada-pl.html",
    tipo: "LC", numero: "7", ano: "1970", publicada: "1970-09-07", apelido: "LC 7/1970 (PIS)",
    ementa: "Institui o Programa de Integração Social (PIS).",
    url: `${CAMARA}/leicom/1970-1979/leicomplementar-7-7-setembro-1970-365193-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-70-30-dezembro-1991-354945-normaatualizada-pl.html",
    tipo: "LC", numero: "70", ano: "1991", publicada: "1991-12-30", apelido: "LC 70/1991 (Cofins)",
    ementa: "Institui contribuição para financiamento da Seguridade Social (Cofins).",
    url: `${CAMARA}/leicom/1991/leicomplementar-70-30-dezembro-1991-354945-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "medidaprovisoria-2158-35-24-agosto-2001-390566-normaatualizada-pe.html",
    tipo: "MP", numero: "2158-35", ano: "2001", publicada: "2001-08-24", apelido: "MP 2.158-35/2001",
    ementa: "Altera a legislação das contribuições para a Seguridade Social (Cofins, PIS/Pasep) e do Imposto sobre a Renda.",
    url: `${CAMARA}/medpro/2001/medidaprovisoria-2158-35-24-agosto-2001-390566-normaatualizada-pe.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "decreto-lei-1598-26-dezembro-1977-367436-normaatualizada-pe.html",
    tipo: "DECRETO_LEI", numero: "1598", ano: "1977", publicada: "1977-12-26", apelido: "Decreto-Lei 1.598/1977 (IRPJ)",
    ementa: "Altera a legislação do imposto sobre a renda (lucro real, lucro da exploração, ágio e avaliação de investimentos).",
    url: `${CAMARA}/declei/1970-1979/decreto-lei-1598-26-dezembro-1977-367436-normaatualizada-pe.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-8981-20-janeiro-1995-374786-normaatualizada-pl.html",
    tipo: "LEI", numero: "8981", ano: "1995", publicada: "1995-01-20", apelido: "Lei 8.981/1995",
    ementa: "Altera a legislação tributária federal (IRPJ, lucro presumido e arbitrado, operações financeiras).",
    url: `${CAMARA}/lei/1995/lei-8981-20-janeiro-1995-374786-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-9532-10-dezembro-1997-372088-normaatualizada-pl.html",
    tipo: "LEI", numero: "9532", ano: "1997", publicada: "1997-12-10", apelido: "Lei 9.532/1997",
    ementa: "Altera a legislação tributária federal (JCP, incorporação com ágio, imunidade e isenção de entidades).",
    url: `${CAMARA}/lei/1997/lei-9532-10-dezembro-1997-372088-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-10426-24-abril-2002-404256-normaatualizada-pl.html",
    tipo: "LEI", numero: "10426", ano: "2002", publicada: "2002-04-24", apelido: "Lei 10.426/2002 (multas por atraso de declarações)",
    ementa: "Altera a legislação tributária federal (multas por atraso ou incorreção de declarações e demonstrativos).",
    url: `${CAMARA}/lei/2002/lei-10426-24-abril-2002-404256-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-11941-27-maio-2009-588492-normaatualizada-pl.html",
    tipo: "LEI", numero: "11941", ano: "2009", publicada: "2009-05-27", apelido: "Lei 11.941/2009",
    ementa: "Altera a legislação tributária federal relativa ao parcelamento ordinário de débitos tributários e institui regime tributário de transição.",
    url: `${CAMARA}/lei/2009/lei-11941-27-maio-2009-588492-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-14754-12-dezembro-2023-795058-normaatualizada-pl.html",
    tipo: "LEI", numero: "14754", ano: "2023", publicada: "2023-12-12", apelido: "Lei 14.754/2023 (Fundos e aplicações no exterior)",
    ementa: "Dispõe sobre a tributação de aplicações em fundos de investimento no País e da renda de pessoas físicas residentes em aplicações financeiras, entidades controladas e trusts no exterior.",
    url: `${CAMARA}/lei/2023/lei-14754-12-dezembro-2023-795058-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-14789-29-dezembro-2023-795198-normaatualizada-pl.html",
    tipo: "LEI", numero: "14789", ano: "2023", publicada: "2023-12-29", apelido: "Lei 14.789/2023 (Subvenções para investimento)",
    ementa: "Dispõe sobre o crédito fiscal decorrente de subvenção para implantação ou expansão de empreendimento econômico.",
    url: `${CAMARA}/lei/2023/lei-14789-29-dezembro-2023-795198-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "lei-9393-19-dezembro-1996-372239-normaatualizada-pl.html",
    tipo: "LEI", numero: "9393", ano: "1996", publicada: "1996-12-19", apelido: "Lei 9.393/1996 (ITR)",
    ementa: "Dispõe sobre o Imposto sobre a Propriedade Territorial Rural (ITR).",
    url: `${CAMARA}/lei/1996/lei-9393-19-dezembro-1996-372239-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-190-4-janeiro-2022-792209-publicacaooriginal-164316-pl.html",
    tipo: "LC", numero: "190", ano: "2022", publicada: "2022-01-04", apelido: "LC 190/2022 (DIFAL do ICMS)",
    ementa: "Altera a LC 87/1996 para regulamentar a cobrança do ICMS nas operações e prestações interestaduais destinadas a consumidor final não contribuinte (DIFAL).",
    url: `${CAMARA}/leicom/2022/leicomplementar-190-4-janeiro-2022-792209-publicacaooriginal-164316-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-192-11-marco-2022-792369-normaatualizada-pl.html",
    tipo: "LC", numero: "192", ano: "2022", publicada: "2022-03-11", apelido: "LC 192/2022 (ICMS monofásico de combustíveis)",
    ementa: "Define os combustíveis sobre os quais incidirá uma única vez o ICMS.",
    url: `${CAMARA}/leicom/2022/leicomplementar-192-11-marco-2022-792369-normaatualizada-pl.html`,
  },
  {
    grupo: "federal", fonte: "camara", arquivo: "leicomplementar-194-23-junho-2022-792887-normaatualizada-pl.html",
    tipo: "LC", numero: "194", ano: "2022", publicada: "2022-06-23", apelido: "LC 194/2022 (Essencialidade: combustíveis, energia, comunicações)",
    ementa: "Altera o CTN e a LC 87/1996 para considerar essenciais os bens e serviços relativos a combustíveis, energia elétrica, comunicações e transporte coletivo.",
    url: `${CAMARA}/leicom/2022/leicomplementar-194-23-junho-2022-792887-normaatualizada-pl.html`,
  },

  // ── Apoio ao tributarista: Código Civil, CPC e processo administrativo ──
  {
    grupo: "apoio", arquivo: "l10406compilada.htm",
    tipo: "LEI", numero: "10406", ano: "2002", publicada: "2002-01-11", apelido: "Código Civil",
    ementa: "Institui o Código Civil.",
    url: `${P}/leis/2002/l10406compilada.htm`,
  },
  {
    grupo: "apoio", arquivo: "l13105.htm",
    tipo: "LEI", numero: "13105", ano: "2015", publicada: "2015-03-17", apelido: "CPC",
    ementa: "Código de Processo Civil.",
    url: `${P}/_ato2015-2018/2015/lei/l13105.htm`,
  },
  {
    grupo: "apoio", arquivo: "l9784.htm",
    tipo: "LEI", numero: "9784", ano: "1999", publicada: "1999-02-01", apelido: "Lei 9.784/1999 (Processo administrativo federal)",
    ementa: "Regula o processo administrativo no âmbito da Administração Pública Federal.",
    url: `${P}/leis/l9784.htm`,
  },

  // ── Receita Federal: instruções normativas (Sijut, sem URL estável por ato) ──
  {
    grupo: "receita", arquivo: "in-rfb-2121-2022.html",
    tipo: "INSTRUCAO_NORMATIVA", numero: "2121", ano: "2022", publicada: "2022-12-15", apelido: "IN RFB 2.121/2022",
    ementa: "Consolida as normas sobre a apuração, a cobrança, a fiscalização, a arrecadação e a administração da Contribuição para o PIS/Pasep e da Cofins.",
    portal: RECEITA,
  },
  {
    grupo: "receita", arquivo: "in-rfb-1700-2017.html",
    tipo: "INSTRUCAO_NORMATIVA", numero: "1700", ano: "2017", publicada: "2017-03-14", apelido: "IN RFB 1.700/2017",
    ementa: "Dispõe sobre a determinação e o pagamento do IRPJ e da CSLL.",
    portal: RECEITA,
  },
  {
    grupo: "receita", arquivo: "in-rfb-2055-2021.html",
    tipo: "INSTRUCAO_NORMATIVA", numero: "2055", ano: "2021", publicada: "2021-12-06", apelido: "IN RFB 2.055/2021",
    ementa: "Dispõe sobre restituição, compensação, ressarcimento e reembolso.",
    portal: RECEITA,
  },

  // ── São Paulo: ICMS (estado) e ISS (capital). Portais oficiais sem URL estável por ato ──
  {
    grupo: "sp", arquivo: "sp-lei-6374-1989.html",
    tipo: "LEI_ESTADUAL", numero: "6374", ano: "1989", publicada: "1989-03-01", esfera: "estadual", ente: "SP", apelido: "Lei SP 6.374/1989 (ICMS)",
    ementa: "Dispõe sobre a instituição do ICMS no Estado de São Paulo.",
    portal: SEFAZ_SP,
  },
  {
    grupo: "sp", arquivo: "sp-ricms-45490-2000.html",
    tipo: "DECRETO_ESTADUAL", numero: "45490", ano: "2000", publicada: "2000-11-30", esfera: "estadual", ente: "SP", apelido: "RICMS/SP 2000",
    ementa: "Regulamento do ICMS do Estado de São Paulo.",
    portal: SEFAZ_SP,
  },
  {
    grupo: "sp", arquivo: "spcapital-lei-13701-2003.html",
    tipo: "LEI_MUNICIPAL", numero: "13701", ano: "2003", publicada: "2003-12-24", esfera: "municipal", ente: "SP-capital", apelido: "Lei SP-capital 13.701/2003 (ISS)",
    ementa: "Altera a legislação do Imposto sobre Serviços de Qualquer Natureza no Município de São Paulo.",
    portal: PREFEITURA_SP,
  },
  {
    grupo: "sp", arquivo: "spcapital-riss-53151-2012.html",
    tipo: "DECRETO_MUNICIPAL", numero: "53151", ano: "2012", publicada: "2012-05-17", esfera: "municipal", ente: "SP-capital", apelido: "RISS/SP-capital 2012",
    ementa: "Regulamento do ISS do Município de São Paulo (conferir número e data no portal).",
    portal: PREFEITURA_SP,
  },
];

export const GRUPOS = {
  reforma: "EC 132/2023, LC 214/2025, ADCT da Reforma (arts. 124 a 138), LC 227/2026 (Comitê Gestor do IBS), Regulamento da CBS (Decreto 12.955/2026) e LC 235/2026",
  federal: "CF (arts. 145 a 162), CTN, PAF, LEF, PIS/Cofins, IPI, IRPJ/CSLL, RIR, RIPI, LC 123, LC 87, LC 116, LC 24, LC 160, LC 105, mandado de segurança, CADIN, transação, crimes tributários, custeio previdenciário, IRPF, preços de transferência, Regulamento Aduaneiro, Lei das S.A., Código de Defesa do Contribuinte (LC 225/2026), Lei 15.270/2025, Regulamento do PAF, CARF (Lei 14.689), medida cautelar fiscal, LC 7, LC 70, MP 2.158-35, DL 1.598, Leis 8.981, 9.532, 10.426, 11.941, 14.754, 14.789, ITR, LC 190, LC 192 e LC 194",
  apoio: "Código Civil, CPC e Lei 9.784/1999 (processo administrativo), usados pelo tributarista como apoio",
  receita: "instruções normativas da Receita (páginas salvas do Sijut)",
  sp: "ICMS do Estado de São Paulo e ISS da capital (páginas salvas dos portais)",
  solucoes: "soluções de consulta da Receita (pasta com uma página salva por solução)",
};
