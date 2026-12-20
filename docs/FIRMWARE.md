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
