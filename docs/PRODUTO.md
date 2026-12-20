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
