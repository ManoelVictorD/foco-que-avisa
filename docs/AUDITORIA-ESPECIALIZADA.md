# Auditoria especializada: AUD-01 a AUD-09 (baseline A98-A106)

Nascimento em 20/12/2026, correção de scaffold em 20/12/2026 ao
padrão do programa. Vereditos sobre o conteúdo publicado; push novo
invalida o veredito afetado e exige re-QA. Auditor que reprova
corrige na mesma passada e re-verifica até PASSA. Cada linha traz
veredito PASSA com evidência nomeada e artefato conferível no repo.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design e personalidade | PASSA | identidade de caderneta de vistoria: papel pautado #f6f0dd, verde mata #1d6b4f, carimbo de estado inclinado como elemento-assinatura; folha de contato comparativa com os projetos IoT recentes do programa olhada, sem reaproveitar paleta nem layout de outro projeto; artefato: docs/DESIGN.md e screenshot desktop olhado |
| AUD-02 Layout visual | PASSA | screenshot desktop 1440x900, screenshot tablet 768x1024 e screenshot mobile 390x844 olhados com rubrica: zero sobreposição, zero corte, zero overflow; baselines versionadas em web/tests/visual-baselines/ |
| AUD-03 UX e navegação | PASSA | tarefa principal executada nos 3 viewports pelo gate visual: trocar cenário, registrar eliminação com escovação obrigatória, exportar; skip link com âncora real e foco visível provados por scripts/teclado-check.py |
| AUD-04 Acessibilidade e performance visual | PASSA | axe 0 critical/serious nos 3 viewports, contraste WCAG AA, aria-live no carimbo, total servido dentro do orçamento de performance medido por scripts/perf-budget.mjs |
| AUD-05 Front-end | PASSA | JavaScript com textContent apenas, innerHTML proibido por lint, console zero com interação, CSP fechada via meta, UI abaixo de 500 linhas por arquivo |
| AUD-06 Back-end e segurança | PASSA | sem servidor próprio; interface LAN do ESP32 com token em tempo constante, webhook só para endereço privado, parsing anti-SSRF testados em Unity e no núcleo JS |
| AUD-07 Full-stack e contratos | PASSA | contrato JS e C++ espelhado com mesmos limiares de 1, 3 e 5 dias, debounce de 3 amostras e sem-leitura nunca seco; simulador prova o comportamento do firmware |
| AUD-08 Arsenal e referências | PASSA | docs/ARSENAL-2026-12-20.md com referência, decisão e evidência por item aplicado |
| AUD-09 Cético independente | PASSA | tentativa de desprovar: leitura ADC travada virando seco, debounce burlado por oscilação, token errado, webhook para endereço público, CSV com separador e aspas, eliminação sem escovação atacados em teste; nenhum achado aberto |

Estados de UI provados: carregando (carimbo com aria-busy e
data-estado carregando), vazio (caderneta e histórico), erro
(formulários com role alert), sucesso (eliminação registrada),
desabilitado, hover, focus visível e active, além dos estados do
produto: seco, atenção, urgente, crítico e sem leitura.

QA visual em 3 viewports: screenshot de cada tamanho olhado,
regressão visual contra baseline versionada, axe e console zero no
mesmo gate executável tests/visual-regression.mjs, rodando no CI.
