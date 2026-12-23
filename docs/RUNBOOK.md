# Foco que Avisa: operação do aparelho e do simulador

Duas metades com operações bem diferentes. O aparelho é um ESP32 com
sensor de água que conta os dias de água parada em ralo, calha ou caixa
destampada e avisa antes de o mosquito completar o ciclo. O simulador
em `web/` é página estática que mostra o comportamento sem hardware.
Confundir as duas metades é a fonte clássica de diagnóstico errado:
simulador no ar não prova aparelho vivo, e aparelho apitando não é
falha da página.

## Números que definem o comportamento

Leitura do sensor a cada 5 segundos, debounce de 3 amostras para não
alarmar com respingo, watchdog de 30 segundos e alerta local sem
depender de rede. Sem leitura, o aparelho alerta em vez de calar; sem
Wi-Fi, segue offline contando os dias; sem token válido, os comandos
de eliminar e silenciar são recusados. Esses parâmetros são o SLO do
aparelho, registrados em `docs/SLO.md`, e mudá-los exige teste em
`firmware/test/` antes de gravar em placa de verdade.

## Gravar firmware e publicar o simulador

1. Compile e rode os testes do núcleo com `npm test`, que cobre a
   lógica compartilhada em `tests/core.test.mjs`.
2. Provisionamento de placa nova segue `docs/PROVISIONAMENTO-ESP09.md`
   com `tools/provisionar_hardware.sh`, que recusa rodar sem hardware
   conectado em `/dev/ttyUSB*` ou `/dev/ttyACM*`. Recusa aqui é o
   comportamento certo, não defeito.
3. Atualização remota usa as partições A/B de
   `firmware/partitions_ota_ab.csv`: grava na partição inativa, sobe
   nela e só confirma depois do autoteste. Nunca grave por cima da
   partição que está rodando.
4. O simulador sobe pelo `pages.yml` a partir de `web/`; confira no
   celular, rolando até o fim, antes de anunciar.

## Saúde observável

`uptime.yml` vigia o simulador publicado. O contexto epidemiológico
exibido tem validade e `scripts/frescor-dados.py` reprova o CI quando
vence: texto de campanha velho em página no ar é falha de saúde, não
detalhe. No aparelho, saúde é o LED e o alerta local respondendo ao
teste de molhar e secar o sensor; não há telemetria enviada para
servidor nosso.

## Sintomas e o que fazer

- Alerta sem água parada: suspeite de sensor sujo ou condensação.
  Limpe, seque e observe três leituras seguidas antes de trocar a
  placa; debounce de 3 amostras existe exatamente para esse ruído.
- Água parada há dias e nenhum aviso: confira alimentação, se o
  watchdog está reiniciando em ciclo e se o contador de dias zerou
  por queda de energia. Falha segura manda alertar sem leitura; se
  calou, é defeito grave do firmware.
- Simulador mostra ciclo diferente do aparelho: a lógica compartilhada
  divergiu. Rode `npm test`, compare com `firmware/src/` e corrija a
  fonte única, nunca o texto da página para combinar.
- OTA não confirma e volta sozinho: é o desenho A/B funcionando.
  Investigue o autoteste na bancada, não force a confirmação.

## Reversão

No aparelho, rollback é a partição anterior assumindo de novo, sem
apagar o contador de dias guardado. No simulador, republicar a versão
anterior pelo caminho de `docs/ROLLBACK.md`. Firmware com defeito de
alerta ganha release nova com nota clara; nunca reescreva binário já
distribuído com o mesmo nome de versão.

## Quem acionar

O mantenedor responde pelas duas metades. Escala imediata por issue
de alerta: aparelho que cala com água parada, atualização que prende
placa em ciclo de reinício, ou contexto epidemiológico vencido no ar.
Segurança, como token de comando vazado, segue o canal privado de
`SECURITY.md` e a troca do token vem antes da explicação pública.
