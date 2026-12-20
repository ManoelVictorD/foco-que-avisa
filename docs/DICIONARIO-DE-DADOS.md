# Dicionário de dados

Ponto: nome (2 a 60 caracteres), tipo (ralo, calha, caixa-dagua,
prato-de-planta, laje, recipiente, outro), aguaPresente (booleano),
diasComAgua (0 a 365), leituraOk (booleano).

Eliminação: quando (ISO 8601), pontoNome, tipo, metodos (esvaziou,
escovou, tampou-ou-drenou; escovou é obrigatório), diasComAguaAntes.

Estado derivado, nunca gravado como verdade: seco, agua-nova,
atencao, urgente, critico, sem-leitura. Limiares em dias: atenção 1,
urgente 3, crítico 5, janela do mosquito de 5 a 10.

Contexto datado: fonte, data de publicação, validade e fatos em
`web/src/dados.js`. O que a fonte não publica não entra como número.
