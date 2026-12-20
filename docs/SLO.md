# SLO e operação

- Simulador: página estática; disponibilidade é a do GitHub Pages.
  Orçamento de tamanho servido cobrado no CI.
- Aparelho: leitura a cada 5 segundos, debounce de 3 amostras,
  watchdog de 30 segundos, alerta local sem depender de rede.
- Frescor: contexto epidemiológico com validade; vencido reprova o
  CI até atualizar a fonte ou retirar o texto.
- Falha segura: sem leitura alerta; sem Wi-Fi segue offline; sem
  token válido, eliminar e silenciar recusam.
