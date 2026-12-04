/**
 * Respostas prontas da demonstração: perguntas frequentes do tributarista com resposta
 * redigida à mão, no tom de parecer, e cada afirmação presa a um trecho literal da base.
 *
 * Servem à versão de teste sem IA: a busca literal acerta o artigo em perguntas bem
 * formuladas, mas erra muitas perguntas naturais. Aqui a pergunta casa com um tema
 * (padrões sobre o texto sem acento) e a resposta passa pelo MESMO verificador de
 * citações do app: se o trecho não estiver no dispositivo, a resposta não sai.
 *
 * Fonte: `norma` é o id da norma no índice da base ampliada (public/base/indice.json)
 * e `rotulo` é o do dispositivo lá. O teste respostas-prontas.test.ts confere todas
 * contra os arquivos da base.
 */
import { carregarDispositivo } from "./base-ampliada";
import { MODELO_PRONTA, type DesfechoPesquisa, type RespostaModelo, type Trecho } from "./tipos";
import { verificarCitacoes } from "./verificador";

export interface FontePronta {
  norma: string;
  rotulo: string;
  /** Trechos literais do dispositivo que sustentam a resposta (o primeiro abre a fonte). */
  trechos: string[];
}

export interface RespostaPronta {
  id: string;
  /** Todos precisam casar com a pergunta (texto minúsculo, sem acento). */
  casa: RegExp[];
  /** Exemplos de redação: aparecem como sugestão e entram no teste. */
  exemplos: string[];
  /** Parágrafos com marcas [D1], [D2]… na ordem de `fontes`. */
  paragrafos: string[];
  fontes: FontePronta[];
}

const IBS_CBS = /\b(ibs|cbs|reforma|iva|novo(s)? tributo|imposto sobre bens|contribuicao social sobre bens)\b/;

export const RESPOSTAS_PRONTAS: RespostaPronta[] = [
  {
    id: "aliquota-2026",
    casa: [/2026|ano de teste|fase de teste/, /(aliquota|percent|quanto|cobra|recolh|taxa|pag|ibs|cbs|funciona)/],
    exemplos: ["Qual a alíquota da CBS e do IBS em 2026?", "Quanto se paga de IBS e CBS no ano de teste?", "Como funciona a cobrança em 2026?"],
    paragrafos: [
      "Em 2026, ano de teste, a CBS é cobrada à alíquota de 0,9% e o IBS à alíquota estadual de 0,1% [D1].",
      "O valor recolhido não é custo adicional: compensa-se com o PIS e a Cofins devidos; sem débitos suficientes, pode ser compensado com outro tributo federal ou ressarcido em até 60 dias, mediante requerimento [D1]. Quem cumprir as obrigações acessórias pode ser dispensado do recolhimento, nos termos de lei complementar [D1].",
    ],
    fontes: [
      {
        norma: "ec-132-2023",
        rotulo: "ADCT, art. 125",
        trechos: [
          "Em 2026, o imposto previsto no art. 156-A será cobrado à alíquota estadual de 0,1% (um décimo por cento), e a contribuição prevista no art. 195, V, ambos da Constituição Federal, será cobrada à alíquota de 0,9% (nove décimos por cento)",
          "o valor recolhido poderá ser compensado com qualquer outro tributo federal ou ser ressarcido em até 60 (sessenta) dias, mediante requerimento",
          "os sujeitos passivos que cumprirem as obrigações acessórias relativas aos tributos referidos no caput poderão ser dispensados do seu recolhimento",
        ],
      },
    ],
  },
  {
    id: "transicao-2027",
    casa: [/2027|2028/],
    exemplos: ["O que muda em 2027?", "Qual a alíquota da CBS em 2027?", "Como fica o IBS em 2027 e 2028?"],
    paragrafos: [
      "A partir de 2027 a CBS passa a ser cobrada de forma efetiva, ao lado do Imposto Seletivo, e o PIS e a Cofins são extintos [D1]. O IPI tem as alíquotas reduzidas a zero, salvo para produtos com industrialização incentivada na Zona Franca de Manaus [D1].",
      "Em 2027 e 2028 o IBS segue simbólico: 0,05% estadual e 0,05% municipal, e a alíquota da CBS é reduzida em 0,1 ponto percentual no período [D2]. A alíquota cheia da CBS não está na Constituição: é fixada por lei da União, a partir da alíquota de referência que o Senado fixa por resolução [D3].",
    ],
    fontes: [
      {
        norma: "ec-132-2023",
        rotulo: "ADCT, art. 126",
        trechos: [
          "A partir de 2027: I - serão cobrados: a) a contribuição prevista no art. 195, V, da Constituição Federal; b) o imposto previsto no art. 153, VIII, da Constituição Federal",
          "terá suas alíquotas reduzidas a zero, exceto em relação aos produtos que tenham industrialização incentivada na Zona Franca de Manaus",
        ],
      },
      {
        norma: "ec-132-2023",
        rotulo: "ADCT, art. 127",
        trechos: [
          "Em 2027 e 2028, o imposto previsto no art. 156-A da Constituição Federal será cobrado à alíquota estadual de 0,05% (cinco centésimos por cento) e à alíquota municipal de 0,05% (cinco centésimos por cento)",
          "será reduzida em 0,1 (um décimo) ponto percentual",
        ],
      },
      { norma: "lc-214-2025", rotulo: "art. 18", trechos: ["As alíquotas de referência serão fixadas por resolução do Senado Federal: I - para a CBS, de 2027 a 2035"] },
    ],
  },
  {
    id: "pis-cofins-extincao",
    casa: [/\b(pis|cofins)\b/, /(acab|extin|deix|fim|termin|sumir|substitu|quando|revog)/],
    exemplos: ["Quando o PIS e a Cofins são extintos?", "O PIS e a Cofins acabam?"],
    paragrafos: [
      "O PIS e a Cofins são extintos a partir de 2027, desde que instituída a CBS, que passa a ser cobrada no mesmo ano [D1]. A Emenda revoga em 2027 os dispositivos constitucionais que sustentam a Cofins sobre a receita e a importação [D2].",
      "Em 2026, o que se recolhe de CBS e IBS é compensado com o próprio PIS e a Cofins devidos [D3].",
    ],
    fontes: [
      {
        norma: "ec-132-2023",
        rotulo: "ADCT, art. 126",
        trechos: [
          "II - serão extintas as contribuições previstas no art. 195, I, \"b\", e IV, e a contribuição para o Programa de Integração Social de que trata o art. 239, todos da Constituição Federal, desde que instituída a contribuição referida na alínea \"a\" do inciso I",
        ],
      },
      { norma: "ec-132-2023", rotulo: "art. 22", trechos: ["em 2027, o art. 195, I, \"b\" , e IV, e § 12, da Constituição Federal"] },
      { norma: "ec-132-2023", rotulo: "ADCT, art. 125", trechos: ["O montante recolhido na forma do caput será compensado com o valor devido das contribuições previstas no art. 195, I, \"b\", e IV"] },
    ],
  },
  {
    id: "iss-aliquota-minima",
    casa: [/\b(iss|issqn)\b|imposto sobre servicos/, /(minim|maxim|piso|2%|dois por cento)/],
    exemplos: ["Qual a alíquota mínima do ISS?"],
    paragrafos: [
      "A alíquota mínima do ISS é de 2%, e o Município não pode conceder benefício que leve a carga abaixo desse piso, salvo para os subitens 7.02, 7.05 e 16.01 da lista; a lei que desrespeitar a regra é nula [D1].",
      "Na transição, a alíquota do ISS é reduzida em 10% em 2029, 20% em 2030, 30% em 2031 e 40% em 2032, sobre a vigente em 31 de dezembro de 2028, e o imposto se extingue em 2033 [D2][D3].",
    ],
    fontes: [
      { norma: "lc-116-2003", rotulo: "art. 8º-A", trechos: ["A alíquota mínima do Imposto sobre Serviços de Qualquer Natureza é de 2% (dois por cento)", "É nula a lei ou o ato do Município ou do Distrito Federal que não respeite as disposições relativas à alíquota mínima"] },
      { norma: "lc-116-2003", rotulo: "art. 8º-B", trechos: ["Em relação aos fatos geradores ocorridos de 1º de janeiro de 2029 a 31 de dezembro de 2032, as alíquotas do imposto serão reduzidas"] },
      { norma: "ec-132-2023", rotulo: "ADCT, art. 129", trechos: ["Ficam extintos, a partir de 2033, os impostos previstos nos arts. 155, II, e 156, III, da Constituição Federal."] },
    ],
  },
  {
    id: "icms-iss-2029-2032",
    casa: [/\b(icms|iss|issqn)\b|imposto sobre servicos|circulacao de mercadorias/, /(2029|2030|2031|2032|reduc|reduz|transic|cai|diminu|proporc|aliquota)/],
    exemplos: ["Como fica a alíquota do ICMS de 2029 a 2032?", "Como o ISS é reduzido na transição?"],
    paragrafos: [
      "De 2029 a 2032 o ICMS e o ISS convivem com o IBS, mas encolhem ano a ano: as alíquotas passam a 9/10 das fixadas nas legislações em 2029, 8/10 em 2030, 7/10 em 2031 e 6/10 em 2032 [D1]. Os benefícios e incentivos fiscais desses impostos são reduzidos na mesma proporção [D1].",
      "A Lei Kandir repete a regra para o ICMS, com reduções de 10%, 20%, 30% e 40% sobre as alíquotas vigentes em 31 de dezembro de 2028 [D2], e a LC 116 faz o mesmo para o ISS, tomando as alíquotas municipais da mesma data [D3].",
    ],
    fontes: [
      {
        norma: "ec-132-2023",
        rotulo: "ADCT, art. 128",
        trechos: [
          "De 2029 a 2032, as alíquotas dos impostos previstos nos arts. 155, II, e 156, III, da Constituição Federal, serão fixadas nas seguintes proporções das alíquotas fixadas nas respectivas legislações",
          "não alcançados pelo disposto no caput deste artigo serão reduzidos na mesma proporção",
        ],
      },
      { norma: "lc-87-1996", rotulo: "art. 31-A", trechos: ["Em relação aos fatos geradores ocorridos de 1º de janeiro de 2029 a 31 de dezembro de 2032, as alíquotas do imposto serão reduzidas nas seguintes proporções"] },
      { norma: "lc-116-2003", rotulo: "art. 8º-B", trechos: ["as alíquotas do imposto serão reduzidas nas seguintes proporções das alíquotas previstas nas legislações dos Municípios ou do Distrito Federal, vigentes em 31 de dezembro de 2028"] },
    ],
  },
  {
    id: "icms-iss-extincao",
    casa: [/\b(icms|iss|issqn)\b|imposto sobre servicos|circulacao de mercadorias/, /(acab|extin|deix|fim|termin|exist|sumir|revog|2033|quando)/],
    exemplos: ["Quando o ICMS e o ISS deixam de existir?", "O ISS acaba em 2033?"],
    paragrafos: [
      "O ICMS e o ISS são extintos a partir de 2033 [D1], quando a Emenda também revoga os dispositivos constitucionais que os instituem [D2]. Daí em diante, a tributação do consumo fica com o IBS, a CBS e o Imposto Seletivo.",
      "Até lá há uma escada de 2029 a 2032, em que as alíquotas dos dois impostos caem para 9/10, 8/10, 7/10 e 6/10 das fixadas nas legislações [D3].",
    ],
    fontes: [
      { norma: "ec-132-2023", rotulo: "ADCT, art. 129", trechos: ["Ficam extintos, a partir de 2033, os impostos previstos nos arts. 155, II, e 156, III, da Constituição Federal."] },
      { norma: "ec-132-2023", rotulo: "art. 22", trechos: ["II - em 2033: a) os arts. 155, II , e §§ 2º a 5º, 156, III , e § 3º"] },
      { norma: "ec-132-2023", rotulo: "ADCT, art. 128", trechos: ["De 2029 a 2032, as alíquotas dos impostos previstos nos arts. 155, II, e 156, III, da Constituição Federal, serão fixadas nas seguintes proporções"] },
    ],
  },
  {
    id: "o-que-sao-ibs-cbs",
    casa: [/(o que (e|sao)|quem cobra|competencia|instituid|significa|diferenca entre)/, /\b(ibs|cbs)\b/],
    exemplos: ["O que são o IBS e a CBS?", "Qual a diferença entre IBS e CBS?"],
    paragrafos: [
      "São os dois tributos do IVA dual brasileiro. O IBS é o imposto de competência compartilhada entre Estados, Municípios e Distrito Federal; a CBS é a contribuição de competência da União [D1].",
      "Ambos se orientam pela neutralidade: não devem distorcer as decisões de consumo nem a organização da atividade econômica, salvo as exceções previstas na Constituição e na lei [D2]. Cada ente fixa a própria alíquota por lei específica, a União a da CBS e Estados e Municípios as suas do IBS [D3].",
    ],
    fontes: [
      {
        norma: "lc-214-2025",
        rotulo: "art. 1º",
        trechos: [
          "o Imposto sobre Bens e Serviços (IBS), de competência compartilhada entre Estados, Municípios e Distrito Federal",
          "a Contribuição Social sobre Bens e Serviços (CBS), de competência da União",
        ],
      },
      { norma: "lc-214-2025", rotulo: "art. 2º", trechos: ["devem evitar distorcer as decisões de consumo e de organização da atividade econômica"] },
      { norma: "lc-214-2025", rotulo: "art. 14", trechos: ["I - a União fixará a alíquota da CBS; II - cada Estado fixará sua alíquota do IBS; III - cada Município fixará sua alíquota do IBS"] },
    ],
  },
  {
    id: "incidencia",
    casa: [IBS_CBS, /(incide|incidencia|sobre o que|o que e tributad|fato gerador|quando ocorre)/],
    exemplos: ["Sobre o que incidem o IBS e a CBS?", "Qual o fato gerador do IBS e da CBS?"],
    paragrafos: [
      "O IBS e a CBS incidem sobre operações onerosas com bens ou com serviços, entendidas como qualquer fornecimento com contraprestação, o que abrange compra e venda, locação, licenciamento, cessão, mútuo oneroso e prestação de serviços [D1]. Operações não onerosas só são tributadas quando a lei expressamente prevê [D1].",
      "O fato gerador ocorre no momento do fornecimento, ainda que a execução seja continuada ou fracionada [D2].",
    ],
    fontes: [
      {
        norma: "lc-214-2025",
        rotulo: "art. 4º",
        trechos: [
          "O IBS e a CBS incidem sobre operações onerosas com bens ou com serviços.",
          "As operações não onerosas com bens ou com serviços serão tributadas nas hipóteses expressamente previstas nesta Lei Complementar",
        ],
      },
      { norma: "lc-214-2025", rotulo: "art. 10", trechos: ["Considera-se ocorrido o fato gerador do IBS e da CBS no momento do fornecimento nas operações com bens ou com serviços, ainda que de execução continuada ou fracionada"] },
    ],
  },
  {
    id: "contribuinte",
    casa: [IBS_CBS, /(contribuinte|quem paga|quem recolhe|sujeito passivo|obrigado a)/],
    exemplos: ["Quem é contribuinte do IBS e da CBS?", "Quem paga a CBS?"],
    paragrafos: [
      "É contribuinte o fornecedor que realiza operações no desenvolvimento de atividade econômica, de modo habitual ou em volume que caracterize atividade econômica, ou de forma profissional, ainda que a profissão não seja regulamentada [D1]. Também são contribuintes o importador e o adquirente de bem em licitação pública ou leilão judicial [D1].",
      "A lei exclui expressamente, entre outros, o condomínio edilício, a sociedade em conta de participação e o nanoempreendedor [D2], além do produtor rural com receita anual inferior a R$ 3,6 milhões [D3].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 21", trechos: ["a) no desenvolvimento de atividade econômica; b) de modo habitual ou em volume que caracterize atividade econômica; ou c) de forma profissional, ainda que a profissão não seja regulamentada", "III - o importador; IV - aquele previsto expressamente em outras hipóteses"] },
      { norma: "lc-214-2025", rotulo: "art. 26", trechos: ["Não são contribuintes do IBS e da CBS", "I - condomínio edilício", "III - sociedade em conta de participação; IV - nanoempreendedor"] },
      { norma: "lc-214-2025", rotulo: "art. 164", trechos: ["O produtor rural pessoa física ou jurídica que auferir receita inferior a R$ 3.600.000,00 (três milhões e seiscentos mil reais) no ano-calendário e o produtor rural integrado não serão considerados contribuintes do IBS e da CBS"] },
    ],
  },
  {
    id: "base-de-calculo",
    casa: [IBS_CBS, /base de calculo|(integra|inclui|entra).*(base|valor)/],
    exemplos: ["Qual a base de cálculo do IBS e da CBS?", "Juros e multas entram na base da CBS?"],
    paragrafos: [
      "A base de cálculo é o valor da operação, salvo disposição em contrário [D1]. Esse valor compreende tudo o que o fornecedor cobra a qualquer título, inclusive juros, multas e encargos, descontos condicionais, o frete cobrado como parte da operação e outros tributos incidentes [D1].",
      "Por desenho constitucional, o IBS e a CBS não integram a própria base nem a do outro tributo: o cálculo é “por fora” [D2].",
    ],
    fontes: [
      {
        norma: "lc-214-2025",
        rotulo: "art. 12",
        trechos: ["A base de cálculo do IBS e da CBS é o valor da operação, salvo disposição em contrário prevista nesta Lei Complementar", "O valor da operação compreende o valor integral cobrado pelo fornecedor a qualquer título"],
      },
      { norma: "ec-132-2023", rotulo: "CF, art. 195", trechos: ["A contribuição prevista no inciso V do caput não integrará sua própria base de cálculo nem a dos impostos previstos nos arts. 153, VIII, e 156-A"] },
    ],
  },
  {
    id: "creditos",
    casa: [/(tomar credito|credito(s)? (de|do|da) (ibs|cbs)|creditar|nao cumulativ|aproveitamento de credito|apropria|(da|gera|dao) credito|credito(s)? (sobre|nas) (as )?compras)/],
    exemplos: ["Como funciona o crédito de IBS e CBS?", "Posso tomar crédito de CBS sobre as compras?", "O que não dá crédito de IBS?"],
    paragrafos: [
      "No regime regular, o contribuinte apropria créditos de IBS e CBS sobre as operações em que é adquirente, desde que os débitos dessas operações tenham sido extintos (pagos, compensados ou recolhidos no split payment) [D1]. A exceção são os bens e serviços de uso ou consumo pessoal [D1].",
      "Os créditos são segregados: crédito de IBS não paga CBS, nem o contrário, e dependem de documento fiscal eletrônico idôneo [D1]. São de uso ou consumo pessoal, por exemplo, joias, obras de arte, bebidas alcoólicas, tabaco, armas e bens recreativos ou estéticos [D2].",
    ],
    fontes: [
      {
        norma: "lc-214-2025",
        rotulo: "art. 47",
        trechos: [
          "O contribuinte sujeito ao regime regular poderá apropriar créditos do IBS e da CBS quando ocorrer a extinção por qualquer das modalidades previstas no art. 27 dos débitos relativos às operações em que seja adquirente",
          "vedadas, em qualquer hipótese, a compensação de créditos de IBS com valores devidos de CBS e a compensação de créditos de CBS com valores devidos de IBS",
          "está condicionada à comprovação da operação por meio de documento fiscal eletrônico idôneo",
        ],
      },
      { norma: "lc-214-2025", rotulo: "art. 57", trechos: ["Consideram-se de uso ou consumo pessoal: I - os seguintes bens e serviços: a) joias, pedras e metais preciosos"] },
    ],
  },
  {
    id: "split-payment",
    casa: [/(split|pagamento dividido|liquidacao financeira|segregar|recolhimento na liquidacao)/],
    exemplos: ["O que é o split payment?", "Como funciona o split payment na Reforma?"],
    paragrafos: [
      "No split payment, os prestadores de serviços de pagamento eletrônico e as operadoras de sistemas de pagamento separam o IBS e a CBS no momento da liquidação financeira da transação e recolhem esses valores diretamente ao Comitê Gestor e à Receita Federal [D1]. Há um procedimento padrão e um simplificado, este opcional [D1].",
      "É uma das formas de extinção do débito, ao lado da compensação com créditos e do pagamento pelo contribuinte [D2]. Quem usa meio de pagamento que não permite a segregação pode, no regime regular, recolher ele próprio o tributo da operação como adquirente [D3].",
    ],
    fontes: [
      {
        norma: "lc-214-2025",
        rotulo: "art. 31",
        trechos: [
          "os prestadores de serviços de pagamento eletrônico e as instituições operadoras de sistemas de pagamentos deverão segregar e recolher ao Comitê Gestor do IBS e à RFB, no momento da liquidação financeira da transação ( split payment ), os valores do IBS e da CBS",
          "I - o procedimento padrão, de que trata o art. 32 desta Lei Complementar; e II - o procedimento simplificado",
        ],
      },
      { norma: "lc-214-2025", rotulo: "art. 27", trechos: ["III - recolhimento na liquidação financeira da operação ( split payment )"] },
      { norma: "lc-214-2025", rotulo: "art. 36", trechos: ["poderá pagar o IBS e a CBS incidentes sobre a operação caso o pagamento ao fornecedor seja efetuado mediante a utilização de instrumento de pagamento que não permita a segregação"] },
    ],
  },
  {
    id: "cashback",
    casa: [/(cashback|devolucao|devolvid|baixa renda|cadunico)/],
    exemplos: ["Como funciona o cashback do IBS e da CBS?", "Quem tem direito à devolução da CBS?"],
    paragrafos: [
      "A lei prevê a devolução (cashback) da CBS, pela União, e do IBS, por Estados, Distrito Federal e Municípios, a pessoas físicas de famílias de baixa renda [D1]. O destinatário é o responsável pela família inscrita no CadÚnico, com renda mensal per capita de até meio salário-mínimo, residente no país e com CPF regular [D2].",
      "O percentual geral é de 20% para a CBS e para o IBS; no botijão de gás de até 13 kg, na energia elétrica, na água, no esgoto, no gás canalizado e nas telecomunicações, sobe a 100% da CBS e 20% do IBS [D3].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 112", trechos: ["Serão devolvidos, nos termos e limites previstos neste Capítulo, para pessoas físicas que forem integrantes de famílias de baixa renda: I - a CBS, pela União; e II - o IBS, pelos Estados, pelo Distrito Federal e pelos Municípios."] },
      { norma: "lc-214-2025", rotulo: "art. 113", trechos: ["I - possuir renda familiar mensal per capita de até meio salário-mínimo nacional; II - ser residente no território nacional; e III - possuir inscrição em situação regular no CPF"] },
      { norma: "lc-214-2025", rotulo: "art. 118", trechos: ["I - 100% (cem por cento) para a CBS e 20% (vinte por cento) para o IBS na aquisição de botijão de até 13 kg", "II - 20% (vinte por cento) para a CBS e para o IBS, nos demais casos"] },
    ],
  },
  {
    id: "cesta-basica",
    casa: [/(cesta basica|alimento|arroz|feijao|comida|anexo i\b)/],
    exemplos: ["Quais alimentos têm alíquota zero?", "O que é a Cesta Básica Nacional de Alimentos?", "Arroz e feijão pagam IBS?"],
    paragrafos: [
      "Os produtos da Cesta Básica Nacional de Alimentos têm alíquota zero de IBS e CBS. A lista está no Anexo I da LC 214/2025, com a classificação NCM/SH de cada item [D1]. A cesta foi criada pela EC 132/2023, que mandou a lei complementar definir os produtos com alíquota reduzida a zero [D2].",
      "Alimentos destinados ao consumo humano que não estejam no Anexo I podem cair na redução de 60%, que é outro regime diferenciado [D3]. Para um item concreto, confira o código na Classificação NCM/NBS.",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 125", trechos: ["Ficam reduzidas a zero as alíquotas do IBS e da CBS incidentes sobre as vendas de produtos destinados à alimentação humana relacionados no Anexo I desta Lei Complementar"] },
      { norma: "ec-132-2023", rotulo: "art. 8º", trechos: ["Fica criada a Cesta Básica Nacional de Alimentos", "sobre os quais as alíquotas dos tributos previstos nos arts. 156-A e 195, V, da Constituição Federal serão reduzidas a zero"] },
      { norma: "lc-214-2025", rotulo: "art. 128", trechos: ["VI - alimentos destinados ao consumo humano"] },
    ],
  },
  {
    id: "reducao-60",
    casa: [/(60|sessenta)|regime(s)? diferenciado|reducao de aliquota|aliquota reduzida/],
    exemplos: ["Quais setores têm redução de 60%?", "Quais são os regimes diferenciados da Reforma?"],
    paragrafos: [
      "A LC 214/2025 reduz em 60% as alíquotas do IBS e da CBS para treze grupos, entre eles serviços de educação e de saúde, dispositivos médicos, medicamentos, alimentos destinados ao consumo humano, produtos de higiene e limpeza consumidos por famílias de baixa renda, produtos agropecuários in natura, insumos agropecuários e produções artísticas e culturais [D1].",
      "Cada grupo tem definição própria: na educação e na saúde, por exemplo, a redução vale para os serviços listados nos Anexos II e III, pela NBS [D2][D3]. Os regimes diferenciados são uniformes em todo o país e compensados por ajuste nas alíquotas de referência [D4].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 128", trechos: ["ficam reduzidas em 60% (sessenta por cento) as alíquotas do IBS e da CBS incidentes sobre operações com: I - serviços de educação; II - serviços de saúde"] },
      { norma: "lc-214-2025", rotulo: "art. 129", trechos: ["sobre o fornecimento dos serviços de educação relacionados no Anexo II desta Lei Complementar"] },
      { norma: "lc-214-2025", rotulo: "art. 130", trechos: ["sobre o fornecimento dos serviços de saúde relacionados no Anexo III desta Lei Complementar"] },
      { norma: "lc-214-2025", rotulo: "art. 126", trechos: ["de maneira uniforme em todo o território nacional", "assegurados os respectivos ajustes nas alíquotas de referência do IBS e da CBS, com vistas a reequilibrar a arrecadação"] },
    ],
  },
  {
    id: "saude",
    casa: [/(saude|medico|medica\b|medicament|hospita|clinica|plano de saude)/],
    exemplos: ["Serviços de saúde têm redução no IBS e na CBS?", "Como fica a clínica médica na Reforma?"],
    paragrafos: [
      "Os serviços de saúde relacionados no Anexo III da LC 214/2025 têm redução de 60% nas alíquotas do IBS e da CBS, identificados pela NBS [D1]. Os valores glosados pela auditoria médica dos planos de saúde e não pagos não entram na base de cálculo [D1].",
      "A mesma redução de 60% alcança dispositivos médicos e medicamentos [D2]. Para a clínica, o primeiro passo é conferir se cada serviço prestado está no Anexo III.",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 130", trechos: ["Ficam reduzidas em 60% (sessenta por cento) as alíquotas do IBS e da CBS incidentes sobre o fornecimento dos serviços de saúde relacionados no Anexo III", "os valores glosados pela auditoria médica dos planos de assistência à saúde e não pagos"] },
      { norma: "lc-214-2025", rotulo: "art. 128", trechos: ["III - dispositivos médicos; IV - dispositivos de acessibilidade próprios para pessoas com deficiência; V - medicamentos"] },
    ],
  },
  {
    id: "educacao",
    casa: [/(educacao|escola|ensino|faculdade|\bcursos?\b)/],
    exemplos: ["Escolas pagam IBS e CBS?", "Como fica a educação na Reforma?"],
    paragrafos: [
      "Os serviços de educação do Anexo II da LC 214/2025 têm redução de 60% nas alíquotas do IBS e da CBS [D1]. A redução vale só sobre a contraprestação desses serviços, não sobre outras operações da escola, como venda de material ou cantina [D1].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 129", trechos: ["Ficam reduzidas em 60% (sessenta por cento) as alíquotas do IBS e da CBS incidentes sobre o fornecimento dos serviços de educação relacionados no Anexo II", "não se aplica a outras operações eventualmente ocorridas no âmbito das escolas"] },
    ],
  },
  {
    id: "profissionais-liberais",
    casa: [/(advoga|advocacia|profissiona(l|is) libera|contador|contabilista|engenheir|arquitet|economista|reducao de 30|30%|trinta por cento)/],
    exemplos: ["Advogados têm redução no IBS e na CBS?", "Qual a alíquota para escritórios de advocacia?", "Profissionais liberais pagam menos na Reforma?"],
    paragrafos: [
      "Os serviços de dezoito profissões intelectuais regulamentadas, entre elas advogados, contabilistas, administradores, economistas, engenheiros e arquitetos, têm redução de 30% nas alíquotas do IBS e da CBS, desde que sujeitos à fiscalização por conselho profissional [D1].",
      "A redução vale para o profissional pessoa física e para a pessoa jurídica que preencha os requisitos do § 1º do mesmo artigo [D1]. Para o escritório no Simples Nacional, continuam valendo as regras do Simples, salvo opção pelo regime regular do IBS e da CBS [D2].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 127", trechos: ["Ficam reduzidas em 30% (trinta por cento) as alíquotas do IBS e da CBS incidentes sobre a prestação de serviços pelos seguintes profissionais", "I - administradores; II - advogados; III - arquitetos e urbanistas", "submetidas à fiscalização por conselho profissional"] },
      { norma: "lc-214-2025", rotulo: "art. 41", trechos: ["Os contribuintes optantes pelo Simples Nacional ou pelo MEI ficam sujeitos às regras desses regimes", "Os optantes pelo Simples Nacional poderão exercer a opção de apurar e recolher o IBS e a CBS pelo regime regular"] },
    ],
  },
  {
    id: "simples-nacional",
    casa: [/(simples nacional|\bsimples\b|\bmei\b|microempre|pequena empresa)/],
    exemplos: ["Como fica o Simples Nacional na Reforma?", "Empresa do Simples pode recolher IBS e CBS por fora?"],
    paragrafos: [
      "Quem é optante pelo Simples Nacional ou pelo MEI continua sujeito às regras desses regimes [D1]. Mas o optante pode escolher apurar e recolher o IBS e a CBS pelo regime regular, nos termos da LC 123/2006 [D1].",
      "A escolha pesa na cadeia: no regime regular, o cliente que também é contribuinte apropria o crédito integral de IBS e CBS da operação [D2]. Vale simular os dois cenários na Calculadora antes de decidir.",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 41", trechos: ["Os contribuintes optantes pelo Simples Nacional ou pelo MEI ficam sujeitos às regras desses regimes", "Os optantes pelo Simples Nacional poderão exercer a opção de apurar e recolher o IBS e a CBS pelo regime regular"] },
      { norma: "lc-214-2025", rotulo: "art. 47", trechos: ["O contribuinte sujeito ao regime regular poderá apropriar créditos do IBS e da CBS"] },
    ],
  },
  {
    id: "exportacao",
    casa: [/(export|exterior)/],
    exemplos: ["Exportação paga IBS e CBS?", "O exportador mantém os créditos?"],
    paragrafos: [
      "As exportações de bens e de serviços são imunes ao IBS e à CBS [D1]. O exportador mantém a apropriação e o uso dos créditos das operações em que foi adquirente, observadas as vedações gerais de crédito [D2].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 8º", trechos: ["São imunes ao IBS e à CBS as exportações de bens e de serviços"] },
      { norma: "lc-214-2025", rotulo: "art. 79", trechos: ["asseguradas ao exportador a apropriação e a utilização dos créditos relativos às operações nas quais seja adquirente de bem ou de serviço"] },
    ],
  },
  {
    id: "destino-aliquota",
    casa: [/(destino|origem|qual aliquota|aliquota (do|de cada) (estado|municipio)|quem fixa|onde (e|se) paga|local da operacao)/],
    exemplos: ["O IBS é cobrado no destino?", "Quem fixa a alíquota do IBS?"],
    paragrafos: [
      "O IBS segue o princípio do destino: a alíquota de cada operação é a soma da alíquota do Estado com a do Município de destino, ou a do Distrito Federal quando ele for o destino [D1]. O destino é o local da operação definido na lei; no bem móvel material, por exemplo, o local da entrega ao destinatário [D2].",
      "Cada ente fixa a sua alíquota por lei específica: a União a da CBS, e cada Estado e Município a sua parcela do IBS [D3].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 15", trechos: ["a) da alíquota do Estado de destino da operação; e b) da alíquota do Município de destino da operação"] },
      { norma: "lc-214-2025", rotulo: "art. 11", trechos: ["I - bem móvel material, o local da entrega ou disponibilização do bem ao destinatário"] },
      { norma: "lc-214-2025", rotulo: "art. 14", trechos: ["As alíquotas da CBS e do IBS serão fixadas por lei específica do respectivo ente federativo"] },
    ],
  },
  {
    id: "aliquota-referencia",
    casa: [/aliquota (de )?referencia|aliquota cheia|aliquota padrao|aliquota geral|qual (sera|e) a aliquota (do|da) (ibs|cbs)|28%|26,5/],
    exemplos: ["Qual será a alíquota padrão do IBS e da CBS?", "Quem define a alíquota de referência?"],
    paragrafos: [
      "A alíquota padrão não está fixada na lei complementar. As alíquotas de referência são fixadas por resolução do Senado: para a CBS, de 2027 a 2035, e para o IBS, de 2029 a 2035; depois disso, valem as do ano anterior [D1].",
      "Sobre a referência, cada ente fixa a sua alíquota por lei específica [D2]. Números como 26,5% ou 28% que circulam são estimativas, não normas.",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 18", trechos: ["As alíquotas de referência serão fixadas por resolução do Senado Federal: I - para a CBS, de 2027 a 2035", "II - para o IBS, de 2029 a 2035"] },
      { norma: "lc-214-2025", rotulo: "art. 14", trechos: ["As alíquotas da CBS e do IBS serão fixadas por lei específica do respectivo ente federativo"] },
    ],
  },
  {
    id: "imposto-seletivo",
    casa: [/(seletivo|imposto do pecado|\bis\b|bebida|cigarro|tabaco|fumo)/],
    exemplos: ["O que é o Imposto Seletivo?", "Bebidas alcoólicas pagam Imposto Seletivo?"],
    paragrafos: [
      "O Imposto Seletivo incide sobre a produção, extração, comercialização ou importação de bens e serviços prejudiciais à saúde ou ao meio ambiente: veículos, embarcações e aeronaves, produtos fumígenos, bebidas alcoólicas e açucaradas, bens minerais e concursos de prognósticos e fantasy sport [D1].",
      "Incide uma única vez sobre o bem ou serviço, sem crédito de operações anteriores nem geração de crédito para as seguintes [D2]. Começa a ser cobrado em 2027 [D3].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 409", trechos: ["incidente sobre a produção, extração, comercialização ou importação de bens e serviços prejudiciais à saúde ou ao meio ambiente", "I - veículos; II - embarcações e aeronaves; III - produtos fumígenos; IV - bebidas alcoólicas; V - bebidas açucaradas; VI - bens minerais"] },
      { norma: "lc-214-2025", rotulo: "art. 410", trechos: ["O Imposto Seletivo incidirá uma única vez sobre o bem ou serviço, sendo vedado qualquer tipo de aproveitamento de crédito"] },
      { norma: "ec-132-2023", rotulo: "ADCT, art. 126", trechos: ["b) o imposto previsto no art. 153, VIII, da Constituição Federal"] },
    ],
  },
  {
    id: "combustiveis",
    casa: [/(combustive|gasolina|diesel|etanol|monofasic)/],
    exemplos: ["Como os combustíveis são tributados no IBS e na CBS?"],
    paragrafos: [
      "Os combustíveis têm regime específico: o IBS e a CBS incidem uma única vez (monofasia), qualquer que seja a finalidade, sobre gasolina, etanol, diesel, biodiesel, GLP, querosene de aviação, gás natural e outros listados [D1]. A base de cálculo é a quantidade de combustível da operação, não o preço [D2].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 172", trechos: ["O IBS e a CBS incidirão uma única vez sobre as operações, ainda que iniciadas no exterior, com os seguintes combustíveis, qualquer que seja a sua finalidade"] },
      { norma: "lc-214-2025", rotulo: "art. 173", trechos: ["A base de cálculo do IBS e da CBS será a quantidade de combustível objeto da operação"] },
    ],
  },
  {
    id: "produtor-rural",
    casa: [/(produtor rural|agro|rural|agropecuari)/],
    exemplos: ["Produtor rural é contribuinte do IBS e da CBS?"],
    paragrafos: [
      "O produtor rural, pessoa física ou jurídica, com receita inferior a R$ 3,6 milhões no ano-calendário, e o produtor rural integrado não são contribuintes do IBS e da CBS [D1]. Se exceder o limite durante o ano, passa a ser contribuinte a partir do segundo mês seguinte ao excesso [D1].",
      "Mesmo fora da incidência, ele pode optar por se inscrever como contribuinte no regime regular [D2]. E os produtos agropecuários in natura têm redução de 60% quando tributados [D3].",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 164", trechos: ["O produtor rural pessoa física ou jurídica que auferir receita inferior a R$ 3.600.000,00 (três milhões e seiscentos mil reais) no ano-calendário e o produtor rural integrado não serão considerados contribuintes do IBS e da CBS", "passará a ser contribuinte a partir do segundo mês subsequente à ocorrência do excesso"] },
      { norma: "lc-214-2025", rotulo: "art. 165", trechos: ["O produtor rural ou o produtor rural integrado poderão optar, a qualquer tempo, por se ins"] },
      { norma: "lc-214-2025", rotulo: "art. 128", trechos: ["VIII - produtos agropecuários, aquícolas, pesqueiros, florestais e extrativistas vegetais in natura"] },
    ],
  },
  {
    id: "imoveis",
    casa: [/(imove|aluguel|locacao|incorporac|loteament)/],
    exemplos: ["Venda de imóvel paga IBS e CBS?", "Como fica a locação de imóveis?"],
    paragrafos: [
      "As operações com bens imóveis têm regime específico no IBS e na CBS, que alcança, entre outras, a alienação, a locação, a cessão onerosa e a administração e intermediação de imóveis [D1]. Na alienação, o fato gerador ocorre no momento do ato de alienação [D2].",
      "A base de cálculo é o valor da operação, e as administrações tributárias podem apurar um valor de referência do imóvel [D3]. O regime prevê reduções próprias de alíquota; confira o capítulo antes de projetar a carga de um empreendimento.",
    ],
    fontes: [
      { norma: "lc-214-2025", rotulo: "art. 252", trechos: ["O IBS e a CBS incidem, nos termos deste Capítulo, sobre as seguintes operações com bens imóveis"] },
      { norma: "lc-214-2025", rotulo: "art. 254", trechos: ["Considera-se ocorrido o fato gerador do IBS e da CBS: I - na alienação de bem imóvel"] },
      { norma: "lc-214-2025", rotulo: "art. 256", trechos: ["As administrações tributárias poderão apurar o valor de referência do imóvel"] },
    ],
  },
  {
    id: "decadencia",
    casa: [/(decad|prazo para (o fisco )?lancar|constituir o credito|lancamento)/],
    exemplos: ["Qual o prazo de decadência do tributo?", "Em quanto tempo o fisco pode lançar?"],
    paragrafos: [
      "O direito de a Fazenda constituir o crédito tributário extingue-se em cinco anos, contados do primeiro dia do exercício seguinte àquele em que o lançamento poderia ter sido efetuado [D1].",
      "Nos tributos sujeitos a lançamento por homologação, sem prazo próprio em lei, o prazo é de cinco anos a contar do fato gerador; passado esse prazo sem manifestação da Fazenda, considera-se homologado o lançamento, salvo dolo, fraude ou simulação [D2].",
    ],
    fontes: [
      { norma: "lei-5172-1966", rotulo: "art. 173", trechos: ["O direito de a Fazenda Pública constituir o crédito tributário extingue-se após 5 (cinco) anos, contados: I - do primeiro dia do exercício seguinte àquele em que o lançamento poderia ter sido efetuado"] },
      { norma: "lei-5172-1966", rotulo: "art. 150", trechos: ["Se a lei não fixar prazo a homologação, será êle de cinco anos, a contar da ocorrência do fato gerador"] },
    ],
  },
  {
    id: "prescricao",
    casa: [/(prescri|prazo para (a )?cobranca|cobrar o credito)/],
    exemplos: ["Qual o prazo de prescrição do crédito tributário?", "O que interrompe a prescrição tributária?"],
    paragrafos: [
      "A ação de cobrança do crédito tributário prescreve em cinco anos, contados da constituição definitiva [D1]. A prescrição se interrompe, entre outras hipóteses, pelo despacho do juiz que ordena a citação na execução fiscal, pelo protesto e por ato inequívoco do devedor que reconheça o débito [D1].",
    ],
    fontes: [
      { norma: "lei-5172-1966", rotulo: "art. 174", trechos: ["A ação para a cobrança do crédito tributário prescreve em cinco anos, contados da data da sua constituição definitiva", "pelo despacho do juiz que ordenar a citação em execução fiscal", "por qualquer ato inequívoco ainda que extrajudicial, que importe em reconhecimento do débito pelo devedor"] },
    ],
  },
  {
    id: "restituicao",
    casa: [/(restitui|repeticao|indebito|pago a maior|pagamento indevido|recuperar tributo)/],
    exemplos: ["Qual o prazo para pedir restituição de tributo pago a maior?"],
    paragrafos: [
      "O direito de pleitear a restituição de tributo pago indevidamente extingue-se em cinco anos, contados da data da extinção do crédito tributário, nos casos de pagamento indevido ou a maior [D1]. Se a restituição decorre de decisão que reformou a condenação, o prazo conta do trânsito em julgado ou da decisão administrativa definitiva [D1].",
    ],
    fontes: [
      { norma: "lei-5172-1966", rotulo: "art. 168", trechos: ["O direito de pleitear a restituição extingue-se com o decurso do prazo de 5 (cinco) anos", "da data da extinção do crédito tributário"] },
    ],
  },
  {
    id: "suspensao-exigibilidade",
    casa: [/(suspen|exigibilidade|certidao positiva com efeito|liminar)/],
    exemplos: ["O que suspende a exigibilidade do crédito tributário?"],
    paragrafos: [
      "Suspendem a exigibilidade do crédito tributário a moratória, o depósito do montante integral, as impugnações e recursos administrativos, a liminar em mandado de segurança, a liminar ou tutela provisória em outras ações, o parcelamento e, entre as hipóteses mais recentes, a proposta de transação aceita pela administração [D1].",
    ],
    fontes: [
      { norma: "lei-5172-1966", rotulo: "art. 151", trechos: ["Suspendem a exigibilidade do crédito tributário: I - moratória; II - o depósito do seu montante integral", "IV - a concessão de medida liminar em mandado de segurança", "V – a concessão de medida liminar ou de tutela provisória, em outras espécies de ação judicial; VI – o parcelamento", "VIII – a proposta de transação aceita pela administração"] },
    ],
  },
  {
    id: "denuncia-espontanea",
    casa: [/(denuncia espontanea|autodenuncia|multa de mora|regularizar antes)/],
    exemplos: ["A denúncia espontânea afasta a multa?"],
    paragrafos: [
      "A denúncia espontânea da infração, acompanhada do pagamento do tributo e dos juros de mora, exclui a responsabilidade, inclusive quanto à multa de mora [D1]. Não é espontânea a denúncia feita depois de iniciado qualquer procedimento administrativo ou medida de fiscalização relacionados com a infração [D1].",
    ],
    fontes: [
      { norma: "lei-5172-1966", rotulo: "art. 138", trechos: ["A responsabilidade é excluída, inclusive em relação à multa de mora, pela denúncia espontânea da infração", "Não se considera espontânea a denúncia apresentada após o início de qualquer procedimento administrativo ou medida de fiscalização"] },
    ],
  },
  {
    id: "mandado-seguranca",
    casa: [/(mandado de seguranca|\bms\b|impetra)/],
    exemplos: ["Qual o prazo para impetrar mandado de segurança?"],
    paragrafos: [
      "O direito de requerer mandado de segurança extingue-se em 120 dias, contados da ciência do ato impugnado pelo interessado [D1]. O writ protege direito líquido e certo contra ilegalidade ou abuso de poder de autoridade, inclusive diante de justo receio de violação, o que sustenta o mandado de segurança preventivo em matéria tributária [D2].",
      "A liminar concedida no mandado de segurança suspende a exigibilidade do crédito tributário [D3].",
    ],
    fontes: [
      { norma: "lei-12016-2009", rotulo: "art. 23", trechos: ["O direito de requerer mandado de segurança extinguir-se-á decorridos 120 (cento e vinte) dias, contados da ciência, pelo interessado, do ato impugnado."] },
      { norma: "lei-12016-2009", rotulo: "art. 1º", trechos: ["Conceder-se-á mandado de segurança para proteger direito líquido e certo", "sofrer violação ou houver justo receio de sofrê-la"] },
      { norma: "lei-5172-1966", rotulo: "art. 151", trechos: ["IV - a concessão de medida liminar em mandado de segurança"] },
    ],
  },
  {
    id: "impugnacao-carf",
    casa: [/(impugna|auto de infracao|recurso voluntario|carf|processo administrativo|defesa administrativa)/],
    exemplos: ["Qual o prazo para impugnar auto de infração federal?", "Qual o prazo do recurso voluntário ao CARF?"],
    paragrafos: [
      "No processo administrativo fiscal federal, a impugnação é apresentada por escrito, com os documentos em que se funda, no prazo de 20 dias úteis contados da intimação da exigência [D1]. Da decisão de primeira instância cabe recurso voluntário, com efeito suspensivo, em 20 dias úteis da ciência [D2].",
      "Enquanto pendentes, a impugnação e o recurso suspendem a exigibilidade do crédito [D3].",
    ],
    fontes: [
      { norma: "decreto-70235-1972", rotulo: "art. 15", trechos: ["será apresentada ao órgão preparador no prazo de 20 (vinte) dias úteis, contado da data em que for feita a intimação da exigência"] },
      { norma: "decreto-70235-1972", rotulo: "art. 33", trechos: ["Da decisão caberá recurso voluntário, total ou parcial, com efeito suspensivo, dentro dos 20 (vinte) dias úteis seguintes à ciência da decisão"] },
      { norma: "lei-5172-1966", rotulo: "art. 151", trechos: ["III – as impugnações, os recursos e a manifestação de inconformidade"] },
    ],
  },
  {
    id: "embargos-execucao",
    casa: [/(embargos|execucao fiscal|penhora|garantia do juizo)/],
    exemplos: ["Qual o prazo para embargos à execução fiscal?"],
    paragrafos: [
      "O executado oferece embargos à execução fiscal em 30 dias, contados do depósito, da juntada da fiança bancária ou do seguro garantia, ou da intimação da penhora [D1]. Os embargos só são admitidos depois de garantida a execução, e neles se alega toda a matéria útil à defesa [D1].",
    ],
    fontes: [
      { norma: "lei-6830-1980", rotulo: "art. 16", trechos: ["O executado oferecerá embargos, no prazo de 30 (trinta) dias, contados", "Não são admissíveis embargos do executado antes de garantida a execução"] },
    ],
  },
  {
    id: "transacao",
    casa: [/(transac|acordo com (a )?(pgfn|fazenda|uniao)|negociar divida)/],
    exemplos: ["Como funciona a transação tributária federal?"],
    paragrafos: [
      "A Lei 13.988/2020 permite que a União e o devedor celebrem transação resolutiva de litígio sobre créditos da Fazenda, tributários ou não, a juízo de oportunidade e conveniência motivado pelo interesse público [D1].",
      "As modalidades são a proposta individual ou por adesão na dívida ativa e no contencioso administrativo, a adesão nos demais litígios e a adesão no contencioso de pequeno valor; a adesão implica aceitar todas as condições do edital [D2]. A proposta aceita suspende a exigibilidade do crédito [D3].",
    ],
    fontes: [
      { norma: "lei-13988-2020", rotulo: "art. 1º", trechos: ["realizem transação resolutiva de litígio relativo à cobrança de créditos da Fazenda Pública, de natureza tributária ou não tributária"] },
      { norma: "lei-13988-2020", rotulo: "art. 2º", trechos: ["A transação por adesão implica aceitação pelo devedor de todas as condições fixadas no edital que a propõe"] },
      { norma: "lei-5172-1966", rotulo: "art. 151", trechos: ["VIII – a proposta de transação aceita pela administração"] },
    ],
  },
];

/** Texto minúsculo, sem acento e com espaços simples, para casar os padrões. */
export function normalizarPergunta(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\w%,\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SISTEMA_ATUAL = /\b(icms|iss|issqn|pis|cofins|ipi|irpj|irpf|csll|imposto de renda|substituicao tributaria|difal|itcmd|ipva|iptu|itbi)\b/;
const REFORMA = /\b(ibs|cbs|reforma|iva|seletivo|split|cashback|lc 214|2027|2028|2029|2030|2031|2032|2033)\b/;
/** Respostas que só tratam do IBS, da CBS e do Imposto Seletivo. */
const SO_REFORMA = new Set(["incidencia", "contribuinte", "base-de-calculo", "creditos", "split-payment", "cashback", "cesta-basica", "reducao-60", "saude", "educacao", "profissionais-liberais", "simples-nacional", "exportacao", "destino-aliquota", "aliquota-referencia", "imposto-seletivo", "combustiveis", "produtor-rural", "imoveis"]);

/**
 * A resposta pronta da pergunta, se houver. Vence a que casa com mais padrões; no empate,
 * a que vem antes na lista (as mais específicas estão primeiro em cada tema).
 */
export function acharRespostaPronta(pergunta: string): RespostaPronta | null {
  const q = normalizarPergunta(pergunta);
  let melhor: RespostaPronta | null = null;
  // Pergunta sobre tributo do sistema atual, sem falar da Reforma, não recebe resposta de IBS/CBS:
  // "substituição tributária do ICMS para bebidas" não é pergunta sobre o Imposto Seletivo.
  const sobreSistemaAtual = SISTEMA_ATUAL.test(q) && !REFORMA.test(q);
  for (const r of RESPOSTAS_PRONTAS) {
    if (sobreSistemaAtual && SO_REFORMA.has(r.id)) continue;
    if (!r.casa.every((re) => re.test(q))) continue;
    if (!melhor || r.casa.length > melhor.casa.length) melhor = r;
  }
  // Exemplo idêntico (sugestão clicada) sempre vence.
  return RESPOSTAS_PRONTAS.find((r) => r.exemplos.some((e) => normalizarPergunta(e) === q)) ?? melhor;
}

/**
 * Monta o desfecho da resposta pronta com os dispositivos da base e passa pelo verificador.
 * Devolve null se faltar algum dispositivo (base fora do ar) ou se a verificação falhar:
 * nesse caso a pesquisa segue pelo caminho normal.
 */
export async function responderPronta(r: RespostaPronta, data: string, buscar: typeof fetch = fetch): Promise<DesfechoPesquisa | null> {
  const achados = await Promise.all(r.fontes.map((f) => carregarDispositivo(f.norma, f.rotulo, buscar)));
  if (achados.some((a) => !a || a.vigenciaInicio > data)) return null;
  const fontes: Trecho[] = achados.map((a, i) => ({ ...a!, ref: `D${i + 1}` }));
  const resposta: RespostaModelo = {
    paragrafos: r.paragrafos,
    citacoes: r.fontes.flatMap((f, i) => f.trechos.map((trecho) => ({ ref: `D${i + 1}`, trecho }))),
  };
  const v = verificarCitacoes(resposta, fontes);
  if (!v.ok) {
    console.warn(`[respostas-prontas] ${r.id} bloqueada:`, v.motivos);
    return null;
  }
  return { status: "respondida", id: `pronta-${r.id}-${Date.now()}`, paragrafos: r.paragrafos, citacoes: v.citacoes, fontes, redigida: true, modelo: MODELO_PRONTA };
}
