# Matriz de testes

| Camada | O que prova | Onde |
|---|---|---|
| Unidade JS | limiares 1, 3 e 5 dias, sem leitura, debounce, ADC, validação, CSV, relatório, frescor | `tests/core.test.mjs` |
| Fuzz | 10 mil entradas hostis, monotonicidade da severidade, soma do resumo | `tests/fuzz.test.mjs` |
| Cobertura | núcleo com piso ratchet medido (linhas, branches, funções) | `scripts/coverage-check.mjs` |
| Mutação | 6 mutantes dirigidos, break de 100% | `scripts/mutation-check.mjs` |
| Unidade C++ | mesmos limiares, token, endereço privado, relógio com volta | Unity native |
| Build embarcado | firmware ESP32 compila e cabe | PlatformIO local e CI |
| Interface | console zero, axe crítico e sério zero, overflow zero, regressão visual em 3 tamanhos, interação real de cenário e eliminação | `scripts/quality-check.mjs` |
| Performance | total servido dentro do orçamento | `scripts/perf-budget.mjs` |
| Frescor | dado datado vencido reprova | `scripts/frescor-dados.py` |
| Segurança | gitleaks, CodeQL, semgrep, trivy, audit, zizmor, scorecard | CI |
| HIL | N/A sem bancada física; roteiro em `docs/ligacao.md` | manual |
| Acessibilidade manual | teclado e leitor de tela: foco visível, rótulos, aria-live no estado | revisão |
