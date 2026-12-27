// Limitação adaptativa do webhook do aparelho (ESP-10, A183): o ESP32
// e cliente do webhook privado do dono. Contando tentados e aceitos
// numa janela de 15 minutos, ele recusa localmente a fração excedente
// sem abrir conexão, para não martelar um receptor sobrecarregado.
// O alerta local (LED e buzzer) nunca passa por este freio.
export const JANELA_WEBHOOK_MS = 15 * 60 * 1000;
export const FATOR_WEBHOOK = 2;

export function criarFreioWebhook(inicioMs) {
  let início = inicioMs;
  let tentados = 0;
  let aceitos = 0;
  function rolar(agoraMs) {
    if (agoraMs - início >= JANELA_WEBHOOK_MS) {
      início = agoraMs; tentados = 0; aceitos = 0;
    }
  }
  return {
    probabilidadeRecusa(agoraMs) {
      rolar(agoraMs);
      const excedente = tentados - FATOR_WEBHOOK * aceitos;
      return excedente <= 0 ? 0 : Math.min(1, excedente / (tentados + 1));
    },
    podeEnviar(agoraMs, sorteio = Math.random()) {
      const p = this.probabilidadeRecusa(agoraMs);
      if (p > 0 && sorteio < p) return false;
      tentados += 1;
      return true;
    },
    registrarAceito(agoraMs) { rolar(agoraMs); aceitos += 1; },
    contadores() { return { início, tentados, aceitos }; },
  };
}
