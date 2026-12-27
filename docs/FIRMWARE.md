# Firmware

ESP32 com PlatformIO e framework Arduino, sem biblioteca externa.
Núcleo puro em `firmware/src/foco.h/.cpp` (classificação, debounce,
relógio com volta de 32 bits, token em tempo constante, validação de
endereço privado, leitura ADC), testado com Unity no ambiente native.
`main.cpp` liga sensor, LEDs, buzzer, botão, NVS, watchdog e, quando
o dono configura `secrets.h`, página na rede local e webhook privado.

Decisões:
- Sem `secrets.h`, modo offline. Nenhuma credencial padrão.
- OTA desligado: sem assinatura com chave do dono, atualizar por cabo
  é mais seguro para aparelho de quintal (ADR 0001).
- Reinício com água ativa: `millis` recomeça, então a contagem
  recomeça do boot com aviso no serial. Precisão fingida seria pior:
  o estado continua alertando e a vistoria decide.
- Leitura ADC travada em 0 ou 4095 por 12 leituras vira sem leitura.
- Botão exige segurar quase um segundo para registrar eliminação.
- Silenciar pela rede vale 12 horas e exige token.

## Práticas ESP-09 itemizadas (2026-12-20)

- Watchdog de tarefa de 30 segundos com pânico, alimentado no loop e
  durante a espera do Wi-Fi.
- Modo seguro sem rede: sem `secrets.h` ou sem Wi-Fi, LED, buzzer e
  botão seguem funcionando; sem leitura nunca vira seco.
- Brownout e demais reinícios: motivo registrado no serial no boot
  (`esp_reset_reason`), estado conservador na NVS e contagem
  recomeçada do boot com aviso, sem precisão fingida.
- Heartbeat local: leitura a cada 5 segundos e `uptime_ms` no
  `/status` da rede local.
- Segredo fora do firmware: credenciais só no `secrets.h` do dono,
  sem credencial padrão; token comparado em tempo constante.
- MQTT, LWT, QoS e ACL de tópico: N/A sem broker. TLS e relógio
  sincronizado antes de validar certificado: N/A sem cliente TLS; o
  webhook só aceita endereço privado e recusa o resto.
- OTA: desligado por ADR até existir assinatura verificada com chave
  do dono, com A/B e rollback; atualizar por cabo até lá.
- Secure boot com raiz de confiança: elevação nomeada, decisão do
  dono do aparelho porque a queima de eFuse é irreversível; cada
  estágio verificando a assinatura do próximo é o desenho alvo.
- SBOM do firmware: coberto pelo SBOM SPDX da release do repositório,
  sem biblioteca externa no firmware.

## Telemetria examinada em busca de anomalia (ETSI EN 303 645, 5.10-1), 2026-12-27

Inventário do que o aparelho emite: no servidor local e no webhook, estado do ponto, milissegundos e dias com água, contagem de eliminações, água ativa e tempo ligado. Não há nome, endereço, localização nem leitura bruta de ADC no payload. Exame de desvio do comportamento normal, feito sobre esse inventário: eliminação ou silêncio sem token válido é anomalia e já recusa; leitura ADC travada em 0 ou 4095 por 12 amostras vira sem leitura, nunca seco; webhook para endereço não privado é recusado antes de qualquer envio; estado crítico repetido sem eliminação registrada indica ponto esquecido ou sensor preso. Mitigações registradas: token no cabeçalho para eliminar e silenciar, webhook só local com freio adaptativo de 15 minutos, alerta local independente de rede e watchdog de 30 segundos. Revisão deste inventário entra na rotação ESP-09; campo novo no payload exige exame novo antes de subir.
