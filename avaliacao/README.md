# Avaliação da pesquisa fundamentada

`perguntas.json` tem 189 perguntas tributárias com gabarito (Reforma, CTN, PIS/Cofins, ICMS, ISS, processo, federais, apoio, vigência e fontes ainda fora da base); `npm run avaliar` roda todas pelo mesmo caminho do app (busca na base ampliada de `public/base` → seleção → IA → verificador) e mede a **precisão de citação**: citações corretas ÷ citações entregues. Meta do plano: **≥ 98%**.

Uma citação é correta quando o dispositivo estava vigente na data da pergunta e o par norma + rótulo está em `gabarito.dispositivos` (parágrafos e incisos contam pelo artigo: "art. 174, § 1º" vale por "art. 174"). Pergunta fora do escopo que recebe resposta conta todas as citações como erradas.

Como rodar: ver [docs/TESTE-PUBLICO.md](../docs/TESTE-PUBLICO.md#3-avaliação-precisão-de-citação--98). Os relatórios saem em `resultados/` (só a linha de base é versionada).

Para o curador: conferir cada gabarito e marcar `gabarito_conferido: true` (todos estão em rascunho, montados a partir do texto oficial). Gabarito que aponta para dispositivo inexistente faz a rodada falhar. Pergunta nova: copie uma existente, mantenha o `id` sequencial.

`controle.json` tem 12 perguntas de controle, escritas depois do ajuste da busca e nunca usadas para calibrá-la (`AVALIAR_BANCO=controle npm run avaliar`). Elas mostram se uma melhora vale para perguntas novas. Não ajuste a busca olhando para elas; troque-as por novas a cada rodada de ajuste.

O relatório traz também a **fonte certa entre as enviadas à IA**: em quantas perguntas do escopo o dispositivo do gabarito está entre as seis fontes da busca. É o teto do modo com IA, que só pode citar o que recebe.
