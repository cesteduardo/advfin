# Base normativa do AdvFin

O AdvFin é a IA do tributarista. A base cobre o Direito Tributário e, como apoio, o Código
Civil e o CPC, que o tributarista usa todos os dias. Outras áreas (penal, trabalhista) ficam
fora do escopo.

## Regras de fidelidade

- Texto literal da página oficial. Nada é transcrito de memória nem parafraseado.
- Sai só o que a página mostra tachado (redação revogada) e as notas de alteração, que ficam
  guardadas à parte em `notas` para o curador datar a versão.
- Tudo entra como **não conferido pelo curador** (`em_revisao`). Na tela: "Aguardando o curador".
- Vigência provisória: a data de publicação da norma, até o curador datar cada dispositivo.

## Escopo e ordem de carga

| Módulo | Conteúdo | Situação |
| --- | --- | --- |
| Reforma | EC 132/2023, LC 214/2025, ADCT da Reforma (arts. 124 a 138) | no catálogo, Planalto |
| Reforma (regulamentação) | LC 227/2026 (Comitê Gestor do IBS, processo administrativo do IBS, ITCMD), Regulamento da CBS (Decreto 12.955/2026), LC 235/2026 | no catálogo, Câmara |
| Tributário federal (acréscimos de 03/12) | Código de Defesa do Contribuinte (LC 225/2026), Lei 15.270/2025 (IRPF e altas rendas), Regulamento do PAF (Decreto 7.574/2011), CARF (Lei 14.689/2023), medida cautelar fiscal, LC 7, LC 70, MP 2.158-35, DL 1.598, Leis 8.981, 9.532, 10.426, 11.941, 14.754, 14.789, ITR, LC 190, 192 e 194 | no catálogo, Câmara |
| Tributário federal | CF arts. 145 a 162, CTN, PAF, LEF, PIS/Cofins, IPI, IRPJ/CSLL, RIR, RIPI, LC 123, LC 87, LC 116, LC 24, LC 160, LC 105, mandado de segurança, CADIN, transação, crimes tributários, custeio previdenciário, IRPF, preços de transferência, Regulamento Aduaneiro, Lei das S.A. | no catálogo, Planalto |
| Apoio | Código Civil, CPC, Lei 9.784/1999 | no catálogo, Planalto |
| Receita | INs (PIS/Cofins, IRPJ/CSLL, compensação) e soluções de consulta | catálogo; páginas salvas do Sijut |
| CARF e PGFN | acórdãos e súmulas do CARF; portarias e pareceres da PGFN | a fazer: leitor próprio |
| São Paulo | Lei 6.374/1989, RICMS/2000, ISS da capital | catálogo; páginas salvas |
| Jurisprudência | STF e STJ em matéria tributária (dados abertos) | a fazer: leitor próprio |

O catálogo está em `scripts/catalogo-normas.mjs`. Cada grupo carrega com
`node scripts/carregar-base.mjs --grupo <grupo>` (banco) e
`npm run base-estatica -- --grupo <grupo>` (demonstração estática).

## Demonstração estática (GitHub Pages)

`npm run base-estatica` baixa as normas com URL oficial, separa por artigo e grava em
`public/base/`:

- `indice.json`: normas, partes e um índice invertido pequeno (radical → partes);
- `<norma>-<n>.json`: os artigos, em partes de até ~300 KB.

O navegador baixa o índice uma vez e, a cada pergunta, só as partes onde os termos aparecem
(`src/lib/pesquisa/base-ampliada.ts`). Sem `public/base`, a demonstração segue com a base
embutida de sempre.

## De onde dá para baixar

O Planalto e os demais portais oficiais recusam conexões do ambiente de nuvem padrão. Há
duas saídas:

1. o ambiente de nuvem **advfin** (Project settings, Cloud environment), que libera só os
   sites oficiais de legislação e jurisprudência;
2. o Mac do Eduardo, com `npm run base-estatica` ou `--pasta` apontando para páginas salvas.

Na nuvem, o `fetch` do Node só usa o proxy com `NODE_USE_ENV_PROXY=1`:
`NODE_USE_ENV_PROXY=1 npm run base-estatica`.

## Primeira carga (28/11/2026)

Rodada no ambiente de nuvem **advfin**: 38 normas do Planalto, 8.287 dispositivos, 51 partes
(7,3 MB em `public/base/`). Todas "Aguardando o curador", com vigência provisória.

Conferência por amostragem: 64 artigos sorteados em 8 normas (CF, EC 132, LC 214, CTN, RIR,
Lei 9.430, Código Civil, CPC), comparados palavra por palavra, na ordem, com a página oficial.
Todos batem; o que falta em relação à página é só a redação tachada e as notas de alteração,
que o leitor tira de propósito.

Falhas do leitor achadas e corrigidas nesta carga (com testes em `planalto.test.ts`):

- páginas antigas sem charset declarado eram lidas como UTF-8 e viravam "�": agora caem em
  Windows-1252 quando os bytes não são UTF-8 válido (afetava todas as normas);
- `&#150;` virava caractere de controle em vez de travessão;
- o último artigo engolia o fecho, as assinaturas e o índice da página (CC, art. 2.046), e
  títulos como "CAPÍTULO V ..." colavam no fim do artigo anterior;
- redação revogada marcada por estilo (`text-decoration:line-through` ou a classe `msoDel`)
  entrava no texto como se estivesse em vigor;
- nota de alteração quebrada em duas linhas ficava no texto, e artigos só com a nota
  "(Revogado...)" ou "Vigência" entravam vazios.

Restam três notas com erro de digitação na própria página do Planalto ("Redação da pela",
parêntese sem fechar), que ficam no texto como estão: CTN art. 70, Lei 6.404 art. 124 e
Lei 8.212 art. 80.

Ficam para a próxima rodada: atos da Receita (INs, soluções de consulta), CARF, PGFN, ICMS e
ISS de São Paulo, e a jurisprudência do STF e do STJ.

## Correções de 28/11/2026 (avaliação de citações)

O banco de avaliação revelou duas falhas do leitor, corrigidas em `scripts/planalto.mjs` (com
testes) e aplicadas à base já gravada por `node scripts/reparticionar-base.mjs`, que só divide o
texto existente nos cabeçalhos, sem baixar nada:

- "Art . 2º" no meio da linha (com espaço antes do ponto) não abria artigo novo: os arts. 1º a 4º
  da LC 214 viraram um só, e a Lei 4.502 tinha 14 dispositivos para mais de 100 artigos. Foram
  recuperados 106 artigos (8.393 dispositivos no total).
- "Art. 8º -A." era lido como art. 8º e apagava a redação do próprio art. 8º. Agora é o art. 8º-A.
  A redação original de quatro artigos se perdeu na primeira carga e volta na próxima, no
  ambiente **advfin**: LC 116, art. 8º (alíquota máxima do ISS); Lei 9.718, art. 8º; Lei 11.457,
  art. 7º; Lei 6.404, art. 4º.

Outra pendência vista na avaliação: na EC 132, alguns artigos inseridos na Constituição saem como
"art. 156-A" ou "alteração, art. 195" em vez de "CF, art. ...". O gabarito aceita as duas formas
até o leitor reconhecer o destino.

## Segunda carga (03/12/2026): regulamentação da Reforma e legislação federal

O Planalto recusa a conexão do ambiente de nuvem padrão ("other side closed"). A Câmara dos
Deputados abre: a **Legislação Informatizada** (`www2.camara.leg.br/legin`) publica o "texto
atualizado" de cada norma, com as alterações já incorporadas, a redação antiga retirada e uma nota
de alteração ao lado de cada dispositivo. É fonte oficial e entra no catálogo com `fonte: "camara"`.

Entraram 22 normas (60 no total, 9.933 dispositivos):

- **Reforma**: LC 227/2026 (182 artigos próprios; o que ela insere na LC 214, no CTN, na LC 123 e
  na Lei 9.430 já está nessas normas), Regulamento da CBS (Decreto 12.955/2026, 620 artigos,
  já com as alterações dos Decretos 13.075, 13.133 e 13.194/2026) e LC 235/2026;
- **federal**: LC 225/2026, Lei 15.270/2025, Decreto 7.574/2011, Lei 14.689/2023, Lei 8.397/1992,
  LC 7/1970, LC 70/1991, MP 2.158-35/2001, DL 1.598/1977, Leis 8.981/1995, 9.532/1997,
  10.426/2002, 11.941/2009, 14.754/2023, 14.789/2023 e 9.393/1996, LC 190, 192 e 194/2022.

Três vieram da publicação original, porque a Câmara não tem texto atualizado delas (não foram
alteradas até hoje): LC 225/2026, Lei 15.270/2025 e LC 190/2022.

Rodar de novo só essas: `NODE_USE_ENV_PROXY=1 npm run base-estatica -- --fonte camara`
(ou `--normas lc-227-2026,decreto-12955-2026`).

O leitor ganhou, com testes em `planalto.test.ts`:

- notas da Câmara ("Parágrafo acrescido pela...", "Inciso com redação dada pelo...", "Artigo vetado
  ... mantido pelo Congresso", "declarado inconstitucional", "retificado", "republicado"), guardadas
  em `notas` como as do Planalto;
- quebras de linha do código-fonte (LibreOffice) no meio da frase, como "Art.\n127.";
- páginas em UTF-8 que declaram windows-1252: UTF-8 válido vence a declaração;
- citação aberta antes de um título ('..." "CAPÍTULO II-A ... Art. 323-G'): os artigos seguintes
  continuam sendo texto inserido na outra norma até o fecho ("(NR)");
- artigo que começa na mesma linha em que a citação anterior fecha; fecho "Senado Federal, ...".

**Conferência.** A LC 214 e a Lei 9.430 estão nas duas fontes; comparei artigo por artigo o texto
da Câmara com o do Planalto já gravado. LC 214: 579 artigos em comum, 460 idênticos e 54 com 99%
ou mais das palavras iguais; o resto difere em tipografia ("R$1.000" × "R$ 1.000") e em restos de
link do Planalto que o leitor antigo deixava ("Produção de efeitos", "Vigência"). Lei 9.430: a Câmara
corrige erros de digitação da página do Planalto ("pela encerramento") e já não traz incisos
revogados que o Planalto mostra sem tachado. Nenhuma diferença de conteúdo normativo.

Seguem fora: atos da Receita (o Sijut virou aplicação de página única e não tem endereço por ato),
o Regulamento do IBS (Resolução CGIBS 6/2026, no portal do Comitê Gestor, bloqueado aqui), o
Ato Conjunto RFB/CGIBS 1/2025, ICMS e ISS de São Paulo e a jurisprudência. Os portais da Sefaz-SP,
da Prefeitura de SP e do CGIBS recusam o ambiente de nuvem; dá para salvar as páginas no Mac e
rodar com `--pasta`.

**Busca.** Com mais normas, a disputa no ranking muda. Para que a norma própria do assunto ganhe,
`TEMAS` (`src/lib/pesquisa/base-ampliada.ts`) passou a apontar Comitê Gestor/ITCMD → LC 227,
devedor contumaz → LC 225, altas rendas e dividendos → Lei 15.270, cautelar fiscal, voto de
qualidade, ITR, subvenções, fundos e trusts, DIFAL e ICMS de combustíveis; e os anos da transição
(2026 a 2033), "ano-teste", "regimes diferenciados" e "alíquota de referência" levam à Reforma.
O texto que a norma da Câmara insere em outra já presente na base não é gravado de novo (a LC 214,
o CTN e a Lei 9.430 da base já trazem esse texto atualizado), para não citar "LC 227, LC 214 art.
517" no lugar de "LC 214, art. 517".

Avaliação sem IA (189 perguntas): precisão de citação 46,1% → 47,0%, fonte certa entre as
enviadas à IA 75,4% → 76,6%, abstenção fora do escopo 31,8% → 36,4%. Perguntas de controle: a
precisão ficou igual (6 de 12); a fonte certa entre as enviadas caiu de 9 para 8 de 12.
Relatórios: `avaliacao/resultados/linha-de-base-2026-12-03-*.md`.
