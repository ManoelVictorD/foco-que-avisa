# Foco que Avisa

![Simulador do Foco que Avisa no computador](web/tests/visual-baselines/desktop.png)

Água parada em ralo, calha e caixa destampada vira criadouro em poucos
dias, e ninguém percebe até o mosquito aparecer. O **Foco que Avisa**
é um ESP32 com sensor de água que conta os dias de água parada no
ponto crítico e avisa antes de o mosquito completar o ciclo: atenção
com 1 dia, urgente com 3, crítico com 5, quando abre a janela de 5 a
10 dias do ovo ao adulto (Ministério da Saúde; a Fiocruz cita 7 a 10
dias em condições favoráveis).

**Simulador sem hardware:** https://manoelvictord.github.io/foco-que-avisa/

O simulador roda inteiro no navegador: cenários prontos, caderneta de
pontos (ralo, calha, caixa, prato de planta, laje, recipiente),
registro de eliminação com escovação obrigatória, histórico local,
exportação em CSV, JSON e texto, e calibração do sensor. Nenhum valor
da página é medição em tempo real: é o que você informa na tela.

## Por que agora

Em 17/12/2026, a Secretaria de Estado da Saúde de Goiás colocou o
estado em fase de alerta para dengue: quatro semanas seguidas acima
do esperado, 18.792 registros contra 6.466 no mesmo período de 2025
(alta de 190,6%) e sorotipo 3 em mais de 59% das amostras (Agência
Goiás/SES-GO, 17/12/2026). Contexto datado, com validade declarada no
código e mecanismo de frescor que reprova o CI quando vence. Não é
dado em tempo real.

Fonte: https://agencia.go.gov.br/saude-reforca-combate-a-dengue-apos-estado-entrar-em-fase-de-alerta/

## O aparelho

- Sensor capacitivo de água (GPIO 34) ou boia (GPIO 27), com debounce
  de 3 amostras e detecção de leitura travada: sem leitura nunca vira
  "seco".
- LED verde, amarelo e vermelho por estado; buzzer em urgente e
  crítico; botão segurado por quase um segundo registra a eliminação
  e zera a contagem.
- Com Wi-Fi configurado pelo dono: página na rede local com o estado,
  eliminar e silenciar protegidos por token em tempo constante, e
  webhook opcional somente para endereço privado da rede de casa.
- Sem configuração: funciona offline. Nenhuma credencial padrão
  existe neste projeto. Segredos ficam em `firmware/src/secrets.h`,
  fora do Git (modelo em `secrets.h.example`).
- Watchdog ligado, OTA desligado por decisão documentada, contagem
  persistida em NVS com comportamento conservador após reinício.

## Como usar

Simulador: abra o link acima. Para o aparelho:

```bash
cd firmware
pio test -e native     # testes Unity do núcleo
pio run -e esp32dev    # build do firmware ESP32
pio run -e esp32dev -t upload
```

Ligação, calibração e bancada em [docs/ligacao.md](docs/ligacao.md) e
[docs/FIRMWARE.md](docs/FIRMWARE.md). Materiais sem preço de propósito:
preço muda por loja e cidade; confira antes de comprar.

## Desenvolvimento

```bash
npm ci --ignore-scripts
npm test          # núcleo + fuzz determinístico
npm run coverage  # cobertura com piso ratchet medido
npm run mutation  # mutação dirigida, break de 100%
npm run lint
npm run typecheck
npm run quality   # console zero, axe, overflow, regressão visual
npm run perf      # orçamento de tamanho servido
npm run frescor   # validade dos dados datados
```

## Segurança e privacidade

Sem conta, sem nuvem, sem coleta: o simulador guarda pontos e
eliminações só no navegador; o aparelho fala só na rede local do dono.
Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md), política de
divulgação em [SECURITY.md](SECURITY.md) e privacidade em
[PRIVACY.md](PRIVACY.md).

Canário de detecção (A49): se este endereço for acessado, alguém
copiou o repositório sem ler. Não acesse:
https://6waj8yafj12k85nvkg11nrms4.canarytokens.com/

## Licença

MIT. Veja [LICENSE](LICENSE).

Projeto de Manoel Victor Duarte. Não substitui a vistoria semanal nem
a orientação da vigilância em saúde do seu município: eliminar água
parada e escovar os recipientes continua sendo o que resolve.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
