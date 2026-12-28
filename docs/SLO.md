# SLO e operação

- Simulador: página estática; disponibilidade é a do GitHub Pages.
  Orçamento de tamanho servido cobrado no CI.
- Aparelho: leitura a cada 5 segundos, debounce de 3 amostras,
  watchdog de 30 segundos, alerta local sem depender de rede.
- Frescor: contexto epidemiológico com validade; vencido reprova o
  CI até atualizar a fonte ou retirar o texto.
- Falha segura: sem leitura alerta; sem Wi-Fi segue offline; sem
  token válido, eliminar e silenciar recusam.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Limitação adaptativa no cliente (ESP-10, A183), 2026-12-27

Cliente com cota potencial: o ESP32 chamando o webhook privado do dono quando a severidade sobe. Janela declarada de 15 minutos, fator 2 sobre os aceitos: tentados e aceitos são contados no aparelho e o excedente é recusado localmente, sem chegar à rede, conforme `firmware/src/esp10_freio.h` e o espelho testado `web/src/freio-webhook.js`. Números próprios: leitura a cada 5 segundos e alerta local imediato seguem fora do freio; só o aviso remoto desacelera quando o receptor recusa. Recusa local não apaga o alerta: LED, buzzer e estado no servidor local continuam.

## Alerta que chama uma pessoa (ESP-20), 2026-12-28

Chamar o dono do quintal so quando tres coisas forem verdade ao mesmo
tempo: a agua parada ja passou do prazo em que o mosquito completa o
ciclo, o aparelho continua enxergando o ponto sem eliminacao registrada
e existe acao possivel agora, virar o recipiente ou registrar a
eliminacao no painel local. Leitura isolada, oscilacao de sensor e
webhook recusado pelo freio nao chamam ninguem: viram registro no
historico e esperam a proxima janela. O chamado diz qual ponto, ha
quantos dias e o que fazer, porque alerta sem acao possivel ensina a
ignorar o proximo.
