# Ligação e bancada

| Peça | Pino |
|---|---|
| Sensor capacitivo (sinal) | GPIO 34 |
| Boia opcional | GPIO 27 (INPUT_PULLUP) |
| Botão de eliminação | GPIO 26 (INPUT_PULLUP) |
| LED verde, amarelo, vermelho | GPIO 25, 33, 32 (resistor de 220 ohm) |
| Buzzer ativo | GPIO 14 |
| Alimentação | 5 V USB, caixa estanque fora da água |

Calibração: com o sensor seco, anote a leitura no monitor serial ou
na página local; molhe o sensor e anote de novo. Ajuste
`kLimiarAdcPadrao` entre as duas leituras. O simulador tem a mesma
calibração para treinar sem hardware.

Bancada (HIL) para quem montar: copo com água no sensor deve acender
o amarelo após o debounce; retirar e segurar o botão registra a
eliminação; desligar o sensor deve cair em sem leitura com LED
vermelho, nunca em seco; reiniciar com água ativa deve avisar no
serial. Sem bancada física no ambiente de construção: lógica provada
em Unity e build ESP32 provado local e no CI.
