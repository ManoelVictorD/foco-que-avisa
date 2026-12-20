# Design: Foco que Avisa

Identidade própria: **caderneta de vistoria de campo**. Papel
pautado, tinta escura, verde mata e carimbo inclinado com o estado,
como o carimbo da ficha de vistoria do agente de endemias. Nada de
paleta de outro projeto do programa e nada de modelo genérico: o
elemento central é o carimbo que diz, em uma palavra, se o quintal
está seco ou virando foco.

## Tokens (web/styles.css)

| Token | Valor | Uso |
|---|---|---|
| papel | #f6f0dd | fundo pautado da caderneta |
| tinta | #22332a | texto principal |
| verde mata | #1d6b4f | primária, estado seco, foco |
| azul de água | #1668a0 | água e informação |
| laranja de alerta | #b34a12 | atenção e urgente |
| vermelho crítico | #a31621 | crítico e sem leitura |

Títulos em Georgia, texto em fonte do sistema, números tabulares.
Contraste WCAG AA conferido pelo axe nos 3 viewports. Cor nunca é
o único sinal: estado tem rótulo em texto no carimbo e na régua de
dias.

## Componentes e estados

- Carimbo inclinado com o estado, aria-live polite; estado
  carregando com aria-busy e data-estado carregando até o primeiro
  cálculo, com altura reservada de duas linhas para não deslocar o
  layout quando o estado real entra (provado no gate visual).
- Régua de dias com os limiares de 1, 3 e 5 dias marcados.
- Estados completos: carregando, vazio (caderneta e histórico),
  erro (formulários com role alert e recuperação), sucesso
  (eliminação registrada), desabilitado sem pontos, hover, focus
  visível e active, além de seco, atenção, urgente, crítico e sem
  leitura.
- Responsivo provado em desktop 1440x900, tablet 768x1024 e mobile
  390x844 sem overflow, com screenshot de cada tamanho olhado e
  baseline versionada em web/tests/visual-baselines/.

## Decisões

- Um foco por tela: o carimbo de estado domina o topo.
- Sem imagem externa e sem fonte externa: zero requisição fora.
- CSP fechada via meta, sem frame-ancestors na meta (A39).
