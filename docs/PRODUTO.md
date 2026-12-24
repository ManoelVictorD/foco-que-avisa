# Produto

Dor: água parada em ralo, calha e caixa vira criadouro em poucos dias
e ninguém percebe entre uma vistoria e outra. Quem usa: morador,
síndico de condomínio pequeno e agente de endemias.

O aparelho vigia um ponto crítico por sensor, conta os dias com água
e avisa antes da janela do mosquito (5 a 10 dias do ovo ao adulto,
Ministério da Saúde; Fiocruz cita 7 a 10 em condições favoráveis).
Estados: seco, água nova (menos de 1 dia), atenção (1 dia), urgente
(3 dias), crítico (5 dias) e sem leitura. Registro de eliminação
exige escovar as paredes, porque ovos aderidos eclodem quando a água
volta.

Diferente de projetos vizinhos do mesmo autor: aqui o objeto vigiado
é o foco do mosquito e a contagem é em dias contra o ciclo do vetor,
não nível de água nem volume.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando um ponto acumula água entre vistorias, quero saber quantos dias faltam para a janela do mosquito, para eliminar o foco antes do ciclo fechar.

Métrica North Star: Pontos vigiados com eliminação registrada antes do estado crítico.

Métrica de guarda: Aviso nunca afirma medição que não houve: sem leitura é estado declarado, e eliminação exige escovação registrada.

Critério de aceite: fluxo principal funciona como documentado, com estados de erro claros, acessível por teclado com foco visível e movimento reduzido, e regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): pontos vigiados com eliminação registrada, com escovação, antes do estado crítico de 5 dias de água parada.

Oportunidades (dor real, antes de solução):
1. Água parada em ralo, calha e caixa vira criadouro em poucos dias e ninguém percebe entre uma vistoria e outra.
2. Morador e síndico não sabem quantos dias faltam para a janela do mosquito, de 5 a 10 dias do ovo ao adulto.
3. Eliminar só a água não basta: ovos aderidos às paredes eclodem quando a água volta, e o registro comum não exige escovar.
4. Sensor sem leitura e lido como seco, escondendo justamente o ponto que ninguém está vigiando.

Soluções comparadas para essas oportunidades:
- ESP32 com sensor de água contando dias por estado (seco, água nova, atenção em 1 dia, urgente em 3, crítico em 5, sem leitura), LED, buzzer e registro de eliminação com escovação, mais simulador no navegador sem hardware: adotada. Motivo: vigia o ponto crítico contra o ciclo do vetor e prova o conceito sem comprar peça.
- Aplicativo de lembrete genérico de vistoria semanal: descartada. Motivo: lembrete sem medição não sabe se há água; vira alarme ignorado.
- Câmera com visão computacional para detectar larva: descartada. Motivo: custo, privacidade e complexidade desproporcionais para ralo e calha; sensor de água resolve a pergunta certa.
- Rede de sensores com nuvem e conta de usuário: adiada. Motivo: o desenho e local e sem conta; nuvem só com demanda de condomínio provada e consentimento.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 usuários de teste do simulador disserem, num cenário dado, em quantos dias o ponto fica crítico e o que registrar ao eliminar, os estados estão claros; abaixo disso, reescrever rótulos antes de novo recurso. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Contagem de dias de água parada contra o ciclo do mosquito, com estados nomeados | Obrigatória | É a pergunta central: quantos dias faltam. |
| Sem leitura e estado declarado, nunca vira seco | Obrigatória | Falso seco é o pior erro possível do aparelho. |
| Registro de eliminação exige escovação das paredes | Obrigatória | Sem escovar, o ovo aderido volta com a água. |
| Funciona offline e sem credencial padrão | Obrigatória | Aparelho doméstico com senha padrão é risco conhecido. |
| LED por estado e buzzer em urgente e crítico | Unidimensional | Quanto mais claro o aviso no local, mais rápida a eliminação. |
| Caderneta de pontos no simulador com histórico e exportação | Unidimensional | Organiza vários pontos conforme o tamanho do imóvel. |
| Simulador completo no navegador sem hardware | Atrativa | Testar cenários antes de montar o aparelho surpreende e ensina. |
| Página na rede local com token e webhook só para endereço privado | Atrativa | Aviso dentro de casa sem nuvem encanta quem teme exposição. |
| Cores personalizáveis do LED por estado | Indiferente | Padrão verde, amarelo e vermelho já comunica; só com justificativa de daltonismo registrada. |
| Envio automático de dados do ponto para órgão público | Reversa | Morador rejeita vigilância sobre a própria casa; só com justificativa e consentimento, fora do desenho. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Detecção de leitura travada com aviso próprio no aparelho | 80 | 1 | 80,0 |
| 2 | Calibração guiada do sensor capacitivo por tipo de ponto (ralo, calha, caixa) | 70 | 2 | 35,0 |
| 3 | Kit de montagem documentado com lista de materiais sem preço | 30 | 1 | 30,0 |
| 4 | Cenário de chuva no simulador mostrando enchimento após eliminação | 50 | 2 | 25,0 |
| 5 | Histórico de eliminações por ponto com exportação para agente de endemias | 40 | 2 | 20,0 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: Sensor sujo marca água onde não há e o buzzer vira ruído ignorado. Resposta: Mitigação: debounce de 3 amostras, calibração e detecção de leitura travada; sinal precoce: estado crítico sem água visível; dono: mantenedor.
2. Causa: Usuário elimina a água sem escovar e o foco volta na semana seguinte. Resposta: Mitigação: registro exige escovação declarada e texto explica o ovo aderido; dono: mantenedor.
3. Causa: Aparelho reinicia e perde a contagem, voltando a água nova com 4 dias reais. Resposta: Mitigação: contagem persistida em NVS com comportamento conservador após reinício; dono: mantenedor.
4. Causa: Contexto de alerta de dengue envelhece e a página parece notícia atual. Resposta: Sinal precoce: mecanismo de frescor reprovando o CI; decisão: renovar contexto datado ou retirar; dono: mantenedor.
5. Causa: Webhook configurado para endereço público vaza rotina da casa. Resposta: Mitigação: webhook somente para endereço privado da rede local; dono: mantenedor.
