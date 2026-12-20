#include "foco.h"

#include <cstring>

namespace foco {

Estado classificar(bool aguaPresente, bool leituraOk, uint32_t msComAgua) {
  if (!leituraOk) return Estado::SemLeitura;
  if (!aguaPresente) return Estado::Seco;
  if (msComAgua >= kCriticoMs) return Estado::Critico;
  if (msComAgua >= kUrgenteMs) return Estado::Urgente;
  if (msComAgua >= kAtencaoMs) return Estado::Atencao;
  return Estado::AguaNova;
}

const char* nomeEstado(Estado estado) {
  switch (estado) {
    case Estado::Seco: return "seco";
    case Estado::AguaNova: return "agua-nova";
    case Estado::Atencao: return "atencao";
    case Estado::Urgente: return "urgente";
    case Estado::Critico: return "critico";
    case Estado::SemLeitura: return "sem-leitura";
  }
  return "sem-leitura";
}

uint8_t severidade(Estado estado) {
  switch (estado) {
    case Estado::Seco: return 0;
    case Estado::AguaNova: return 1;
    case Estado::Atencao: return 2;
    case Estado::Urgente: return 3;
    case Estado::Critico: return 4;
    case Estado::SemLeitura: return 3;
  }
  return 3;
}

Debounce::Debounce(uint8_t amostras)
    : necessarias_(amostras == 0 ? 1 : (amostras > 20 ? 20 : amostras)) {}

bool Debounce::registrar(bool valor) {
  if (!inicializado_) {
    inicializado_ = true;
    confirmado_ = valor;
    candidato_ = valor;
    contagem_ = necessarias_;
    return confirmado_;
  }
  if (valor == confirmado_) {
    candidato_ = valor;
    contagem_ = necessarias_;
    return confirmado_;
  }
  if (valor == candidato_) {
    if (contagem_ < 255) contagem_++;
  } else {
    candidato_ = valor;
    contagem_ = 1;
  }
  if (contagem_ >= necessarias_) confirmado_ = candidato_;
  return confirmado_;
}

uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs) {
  // Aritmetica modular: correta mesmo com a volta dos 32 bits.
  return agoraMs - inicioMs;
}

bool tokenConfere(const char* esperado, const char* recebido) {
  if (esperado == nullptr || recebido == nullptr) return false;
  const size_t tamEsperado = std::strlen(esperado);
  const size_t tamRecebido = std::strlen(recebido);
  if (tamEsperado == 0 || tamEsperado < 16) return false;
  uint8_t diferenca = (tamEsperado == tamRecebido) ? 0 : 1;
  const size_t maior = tamEsperado > tamRecebido ? tamEsperado : tamRecebido;
  for (size_t i = 0; i < maior; i++) {
    const char a = i < tamEsperado ? esperado[i] : '\0';
    const char b = i < tamRecebido ? recebido[i] : '\0';
    diferenca |= static_cast<uint8_t>(a ^ b);
  }
  return diferenca == 0;
}

bool ipv4Privado(uint8_t a, uint8_t b, uint8_t /*c*/, uint8_t /*d*/) {
  if (a == 10) return true;
  if (a == 172 && b >= 16 && b <= 31) return true;
  if (a == 192 && b == 168) return true;
  if (a == 127) return true;
  return false;
}

bool urlLocalSegura(const char* url) {
  if (url == nullptr) return false;
  const char* prefixo = "http://";
  if (std::strncmp(url, prefixo, 7) != 0) return false;
  const char* host = url + 7;
  unsigned octetos[4] = {0, 0, 0, 0};
  int parte = 0;
  int digitos = 0;
  for (const char* p = host;; p++) {
    if (*p >= '0' && *p <= '9') {
      octetos[parte] = octetos[parte] * 10 + static_cast<unsigned>(*p - '0');
      if (octetos[parte] > 255) return false;
      digitos++;
    } else if (*p == '.' && digitos > 0 && parte < 3) {
      parte++;
      digitos = 0;
    } else if ((*p == ':' || *p == '/' || *p == '\0') && parte == 3 && digitos > 0) {
      break;
    } else {
      return false;
    }
  }
  return ipv4Privado(static_cast<uint8_t>(octetos[0]), static_cast<uint8_t>(octetos[1]),
                     static_cast<uint8_t>(octetos[2]), static_cast<uint8_t>(octetos[3]));
}

bool aguaPorAdc(int leitura, int limiar) {
  const int l = leitura < 0 ? 0 : (leitura > 4095 ? 4095 : leitura);
  const int t = limiar < 0 ? 0 : (limiar > 4095 ? 4095 : limiar);
  return l >= t;
}

}  // namespace foco
