# Especialistas por disciplina: foco-que-avisa (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica. Nascimento em 20/12/2026, correção de scaffold no mesmo
dia. Departamento sem superfície é N/A justificado por superfície
inexistente, nunca por improbabilidade.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | água parada esquecida vira foco; decisão: contar dias e avisar antes da janela do mosquito, com eliminação registrada |
| ESP-02 | Arquitetura | PASSA | núcleo puro JS e C++ espelhado, firmware sem biblioteca externa, web estática sem runtime |
| ESP-03 | UX e design system | PASSA | caderneta de vistoria, tokens versionados em web/styles.css, estados completos |
| ESP-04 | Front-end | PASSA | textContent apenas, innerHTML proibido por lint, CSP fechada, console zero |
| ESP-05 | Back-end e API | PASSA | interface LAN com token em tempo constante e webhook só privado, documentados e testados |
| ESP-06 | Dados e BI | PASSA | contexto epidemiológico datado com fonte e frescor executável, simulador declarado como simulador |
| ESP-07 | Mobile | PASSA | responsivo web, manifest e service worker provados; app de loja N/A por superfície inexistente |
| ESP-08 | Desktop | N/A | sem app desktop empacotado, superfície inexistente |
| ESP-09 | IoT e embarcado | PASSA | sensor capacitivo ou boia, debounce, watchdog, NVS conservadora, OTA desligado com ADR; bancada descrita |
| ESP-10 | Cloud, DevOps e SRE | PASSA | CI com PlatformIO e Unity, Pages, uptime horário, custo zero |
| ESP-11 | Segurança ofensiva | PASSA | leitura travada, oscilação, token errado, webhook público, CSV hostil e eliminação sem escovação atacados em teste |
| ESP-12 | Segurança defensiva | PASSA | sem credencial padrão, fail-closed, gitleaks, TruffleHog, ZAP, canário A49 |
| ESP-13 | Privacidade e LGPD | PASSA | dado fica no aparelho e no navegador; sem nuvem, sem telemetria de terceiros, sem IA |
| ESP-14 | QA todas as camadas | PASSA | matriz de testes com Unity, node:test, fuzz, mutação, axe e regressão visual |
| ESP-15 | Performance | PASSA | orçamento web medido com ratchet; firmware sem biblioteca externa |
| ESP-16 | Acessibilidade | PASSA | axe nos 3 viewports, contraste AA, teclado provado, aria-live no estado |
| ESP-17 | Código limpo | PASSA | lint e tipos reais, UI abaixo de 500 linhas, resíduo de modelo zero no grep |
| ESP-18 | Documentação e DX | PASSA | README com materiais, ligação, calibração e limites honestos |
| ESP-19 | Release e supply chain | PASSA | Actions por SHA com actions.lock, Dependabot com cooldown, SBOM, Socket, gitleaks e TruffleHog |
| ESP-20 | Observabilidade e incidente | PASSA | status LAN, serial sem segredo, plano de incidente, uptime com issue de alerta |
| ESP-21 | Dados, ML e IA | N/A | sem modelo, ML ou IA própria, superfície inexistente |

Canário A49 presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; URL nunca acessada.
