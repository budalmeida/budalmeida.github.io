# BioInsight

Protótipo da plataforma de interpretação de dados agro-biotecnológicos descrita no plano de negócios da disciplina de Empreendedorismo (Curso Técnico em Biotecnologia, IFRS). Autor: Matheus D'Almeida.

O app recebe os dados de um ensaio (15 procedimentos, da fermentação alcoólica à micropropagação e à concentração inibitória mínima), valida o dado, interpreta o resultado e propõe decisões, com trilha de auditoria. Em três procedimentos (etanol, micropropagação e CIM) há ainda:

- a etapa **Meio e substrato**;
- a **Finalidade**, com objetivos mensuráveis;
- o **mapa causal**;
- o **juiz de fontes**, que confere cada interpretação e decisão contra artigos científicos, com o trecho citado verificado no texto;
- o **registro de projetos**, com login.

## Como abrir

Não há instalação: abra o `index.html` ou o link do GitHub Pages. A interpretação roda toda no navegador. O juiz de fontes e os projetos usam um banco Supabase (`js/config.js` traz só a chave pública).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `css/`, `img/` | Identidade visual e layout |
| `js/` | Lógica do app |
| `dados/` | Procedimentos, conceitos, meios, finalidades, decisões e fichas das fontes |
| `supabase/` | Esquema do banco e função do juiz de fontes |
| `programa-casa/` | Juiz de fontes no computador de casa (as chaves ficam num `.env` que não é publicado) |
| `ferramentas/`, `testes/` | Ferramentas de manutenção e testes (`node ferramentas/testar.js`) |
