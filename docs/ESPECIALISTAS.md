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

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: firmware ESP32 com watchdog de 30 segundos, modo seguro sem rede (LED, buzzer e botão), segredo fora do firmware (`secrets.h` do dono, sem credencial padrão), OTA desligado por ADR até existir assinatura verificada, motivo do último reinício registrado no serial (inclui brownout) e uptime no status como heartbeat local; MQTT é N/A sem broker, logo LWT, QoS e ACL de tópico são N/A; TLS é N/A sem cliente TLS, o webhook só aceita endereço privado e o token vai só na rede local; relógio sincronizado antes de validar certificado é N/A sem validação de certificado; secure boot com raiz de confiança é elevação nomeada em `docs/FIRMWARE.md` (queima de eFuse é irreversível e decisão do dono do aparelho); SBOM do firmware coberto pelo SBOM da release.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta, IDOR é N/A; corrida entre botão, sensor e rede contida pelo debounce e pela escrita conservadora na NVS; exfiltração contida pelo webhook só privado e pelo token em tempo constante.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: dado fica no aparelho e no navegador, nenhum dado pessoal tratado, retenção local sob controle do dono, zero telemetria de terceiros, sem IA própria nem decisão automatizada sobre pessoa, Shadow AI N/A.
