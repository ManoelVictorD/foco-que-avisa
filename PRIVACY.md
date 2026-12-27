# Privacidade

O simulador não coleta nada: pontos e eliminações ficam no
armazenamento local do seu navegador e só saem se você exportar. A
página não faz requisição externa e não usa rastreador. O aparelho
fala somente na rede local do dono e, se configurado, com o webhook
privado que o próprio dono apontou. Nenhum dado pessoal é tratado
pelo projeto.

## Programa de governança em privacidade (LGPD, art. 50), 2026-12-27

O fluxo real é curto e local: a caderneta de pontos (ralo, calha, caixa, prato de planta, laje, recipiente), as eliminações com escovação e a calibração ficam no armazenamento do navegador de quem vistoria, e o ESP32 guarda estado e contagem no próprio aparelho. Regras de boas práticas: nenhum nome de morador é pedido, exportação só por ação expressa de quem usa, webhook somente para endereço privado que o dono configurou e com token. A avaliação de risco olha para o endereço do ponto, que pode revelar rotina da casa; a salvaguarda é não coletar endereço, não sincronizar e tratar eliminação registrada como dado do dono, apagável limpando o navegador e reiniciando o aparelho. Plano de incidente: se um arquivo exportado vazar, o conteúdo é a lista de pontos daquele quintal, sem credencial; a resposta é trocar o token do webhook, apagar o arquivo da origem e registrar o ocorrido no canal do `SECURITY.md`. Efetividade demonstrável: a página não faz requisição externa, o CI cobra frescor e orçamento, e esta seção é revista a cada rotação de especialistas.
