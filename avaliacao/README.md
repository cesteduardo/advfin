# Avaliação da pesquisa fundamentada

`perguntas.json` tem 189 perguntas tributárias com gabarito (Reforma, CTN, PIS/Cofins, ICMS, ISS, processo, federais, apoio, vigência e fontes ainda fora da base); `npm run avaliar` roda todas pelo mesmo caminho do app (busca na base ampliada de `public/base` → seleção → IA → verificador) e mede a **precisão de citação**: citações corretas ÷ citações entregues. Meta do plano: **≥ 98%**.

Uma citação é correta quando o dispositivo estava vigente na data da pergunta e o par norma + rótulo está em `gabarito.dispositivos` (parágrafos e incisos contam pelo artigo: "art. 174, § 1º" vale por "art. 174"). Pergunta fora do escopo que recebe resposta conta todas as citações como erradas.

Como rodar: ver [docs/TESTE-PUBLICO.md](../docs/TESTE-PUBLICO.md#3-avaliação-precisão-de-citação--98). Os relatórios saem em `resultados/` (só a linha de base é versionada).

Para o curador: conferir cada gabarito e marcar `gabarito_conferido: true` (todos estão em rascunho, montados a partir do texto oficial). Gabarito que aponta para dispositivo inexistente faz a rodada falhar. Pergunta nova: copie uma existente, mantenha o `id` sequencial.
