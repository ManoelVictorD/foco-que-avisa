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

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): pontos vigiados com eliminacao registrada, com escovacao, antes do estado critico de 5 dias de agua parada.

Oportunidades (dor real, antes de solucao):
1. Agua parada em ralo, calha e caixa vira criadouro em poucos dias e ninguem percebe entre uma vistoria e outra.
2. Morador e sindico nao sabem quantos dias faltam para a janela do mosquito, de 5 a 10 dias do ovo ao adulto.
3. Eliminar so a agua nao basta: ovos aderidos as paredes eclodem quando a agua volta, e o registro comum nao exige escovar.
4. Sensor sem leitura e lido como seco, escondendo justamente o ponto que ninguem esta vigiando.

Solucoes comparadas para essas oportunidades:
- ESP32 com sensor de agua contando dias por estado (seco, agua nova, atencao em 1 dia, urgente em 3, critico em 5, sem leitura), LED, buzzer e registro de eliminacao com escovacao, mais simulador no navegador sem hardware: adotada. Motivo: vigia o ponto critico contra o ciclo do vetor e prova o conceito sem comprar peca.
- Aplicativo de lembrete generico de vistoria semanal: descartada. Motivo: lembrete sem medicao nao sabe se ha agua; vira alarme ignorado.
- Camera com visao computacional para detectar larva: descartada. Motivo: custo, privacidade e complexidade desproporcionais para ralo e calha; sensor de agua resolve a pergunta certa.
- Rede de sensores com nuvem e conta de usuario: adiada. Motivo: o desenho e local e sem conta; nuvem so com demanda de condominio provada e consentimento.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 usuarios de teste do simulador disserem, num cenario dado, em quantos dias o ponto fica critico e o que registrar ao eliminar, os estados estao claros; abaixo disso, reescrever rotulos antes de novo recurso. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Contagem de dias de agua parada contra o ciclo do mosquito, com estados nomeados | Obrigatória | E a pergunta central: quantos dias faltam. |
| Sem leitura e estado declarado, nunca vira seco | Obrigatória | Falso seco e o pior erro possivel do aparelho. |
| Registro de eliminacao exige escovacao das paredes | Obrigatória | Sem escovar, o ovo aderido volta com a agua. |
| Funciona offline e sem credencial padrao | Obrigatória | Aparelho domestico com senha padrao e risco conhecido. |
| LED por estado e buzzer em urgente e critico | Unidimensional | Quanto mais claro o aviso no local, mais rapida a eliminacao. |
| Caderneta de pontos no simulador com historico e exportacao | Unidimensional | Organiza varios pontos conforme o tamanho do imovel. |
| Simulador completo no navegador sem hardware | Atrativa | Testar cenarios antes de montar o aparelho surpreende e ensina. |
| Pagina na rede local com token e webhook so para endereco privado | Atrativa | Aviso dentro de casa sem nuvem encanta quem teme exposicao. |
| Cores personalizaveis do LED por estado | Indiferente | Padrao verde, amarelo e vermelho ja comunica; so com justificativa de daltonismo registrada. |
| Envio automatico de dados do ponto para orgao publico | Reversa | Morador rejeita vigilancia sobre a propria casa; so com justificativa e consentimento, fora do desenho. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Deteccao de leitura travada com aviso proprio no aparelho | 80 | 1 | 80,0 |
| 2 | Calibracao guiada do sensor capacitivo por tipo de ponto (ralo, calha, caixa) | 70 | 2 | 35,0 |
| 3 | Kit de montagem documentado com lista de materiais sem preco | 30 | 1 | 30,0 |
| 4 | Cenario de chuva no simulador mostrando enchimento apos eliminacao | 50 | 2 | 25,0 |
| 5 | Historico de eliminacoes por ponto com exportacao para agente de endemias | 40 | 2 | 20,0 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: Sensor sujo marca agua onde nao ha e o buzzer vira ruido ignorado. Resposta: Mitigacao: debounce de 3 amostras, calibracao e deteccao de leitura travada; sinal precoce: estado critico sem agua visivel; dono: mantenedor.
2. Causa: Usuario elimina a agua sem escovar e o foco volta na semana seguinte. Resposta: Mitigacao: registro exige escovacao declarada e texto explica o ovo aderido; dono: mantenedor.
3. Causa: Aparelho reinicia e perde a contagem, voltando a agua nova com 4 dias reais. Resposta: Mitigacao: contagem persistida em NVS com comportamento conservador apos reinicio; dono: mantenedor.
4. Causa: Contexto de alerta de dengue envelhece e a pagina parece noticia atual. Resposta: Sinal precoce: mecanismo de frescor reprovando o CI; decisao: renovar contexto datado ou retirar; dono: mantenedor.
5. Causa: Webhook configurado para endereco publico vaza rotina da casa. Resposta: Mitigacao: webhook somente para endereco privado da rede local; dono: mantenedor.
