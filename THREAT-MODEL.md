# Modelo de ameaças: Foco que Avisa

Superfícies: página estática do simulador (GitHub Pages), firmware
ESP32 na rede local do dono e o próprio repositório. Sem conta, sem
nuvem, sem dado pessoal coletado.

## Ativos

- A confiança no alerta: um "seco" falso é o pior resultado possível.
- O token local do aparelho (eliminar e silenciar).
- A rede de casa do dono, que o aparelho não pode virar ponte para
  atacar.
- A integridade do código que outras pessoas vão gravar no ESP32.

## Ameaças e controles

| Ameaça | Controle | Evidência |
|---|---|---|
| Sensor com fio solto ou curto lido como seco | Leitura ADC travada em 0 ou 4095 vira estado sem leitura, com severidade alta e buzzer; nunca seco | `firmware/src/main.cpp`, teste `test_sem_leitura_nunca_seco` |
| Respingo ou oscilação gera alerta falso e o dono desliga tudo | Debounce de 3 amostras nos dois núcleos (JS e C++) | testes de debounce |
| Vizinho na mesma rede registra eliminação falsa ou silencia o buzzer | Eliminar e silenciar exigem token longo, comparação em tempo constante, sem credencial padrão | `tokenConfere`, teste `test_token` |
| Webhook configurado apontando para a internet ou serviço interno alheio (SSRF) | Só endereço IPv4 privado ou loopback, validação no núcleo antes de enviar | `urlLocalSegura`, teste `test_url_local` |
| Segredo do dono vazado no Git | `secrets.h` no `.gitignore`, modelo sem segredo real, gitleaks e secret scanning com push protection | CI, `.gitleaks.toml` com `[extend] useDefault = true` |
| XSS no simulador por nome de ponto ou histórico importado | Zero `innerHTML` (lint reprova), tudo via `textContent` e `createElement`; CSV com escape de separador e aspas | `eslint.config.js`, teste de CSV |
| Dependência comprometida | Lockfile versionado, `npm ci --ignore-scripts`, audit e dependency review no CI, Dependabot com cooldown | workflows |
| Workflow adulterado ou permissão excessiva | Actions fixadas por SHA, `permissions: contents: read` no topo, zizmor no CI, branch protection | workflows |
| Dado epidemiológico velho parecendo atual | Fonte, data e validade em `web/src/dados.js`; script de frescor reprova o CI ao vencer | `scripts/frescor-dados.py` |
| Reinício do aparelho apaga a contagem e o foco passa despercebido | Estado persistido em NVS; com água ativa no boot, contagem recomeça do boot com aviso no serial, nunca precisão fingida | `docs/FIRMWARE.md` |
| Cópia do repositório sem leitura (raspagem) | Canário A49 plantado abaixo e no README, nunca acessado pelo projeto | workflow canário |

## Fora de escopo, com motivo

- OTA: desligado. Atualização remota sem assinatura verificada com
  chave do dono seria superfície maior que o benefício para um
  aparelho de quintal; atualização é por cabo, decisão em
  `docs/adr/0001-sem-ota.md`.
- Nuvem e aplicativo: o alerta é local por desenho. Quem quer aviso
  no celular usa o webhook para um serviço da própria rede.
- HIL (hardware in the loop): sem bancada física neste ambiente; a
  lógica é provada em testes nativos e o build ESP32 é provado no CI.
  Roteiro de bancada em `docs/ligacao.md` para quem montar.

## Canário A49

Endereço de detecção plantado de propósito. Não acesse: o acesso
dispara o alerta de cópia sem leitura.
https://6waj8yafj12k85nvkg11nrms4.canarytokens.com/
