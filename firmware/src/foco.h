#pragma once
#include <cstdint>
#include <cstddef>

// Nucleo puro do Foco que Avisa (sem Arduino): testavel no host.
// Janela do ciclo do Aedes aegypti: 5 a 10 dias do ovo ao adulto
// (Ministerio da Saude). Alerta com 1 dia, urgente com 3, critico
// com 5. Sem leitura nunca vira "seco".
namespace foco {

enum class Estado : uint8_t {
  Seco = 0,
  AguaNova = 1,
  Atencao = 2,
  Urgente = 3,
  Critico = 4,
  SemLeitura = 5,
};

constexpr uint32_t kDiaMs = 24UL * 60UL * 60UL * 1000UL;
constexpr uint32_t kAtencaoMs = 1UL * kDiaMs;
constexpr uint32_t kUrgenteMs = 3UL * kDiaMs;
constexpr uint32_t kCriticoMs = 5UL * kDiaMs;

Estado classificar(bool aguaPresente, bool leituraOk, uint32_t msComAgua);
const char* nomeEstado(Estado estado);
uint8_t severidade(Estado estado);

// Debounce de amostras: so confirma apos N leituras iguais.
class Debounce {
 public:
  explicit Debounce(uint8_t amostras = 3);
  bool registrar(bool valor);
  bool confirmado() const { return confirmado_; }
  bool inicializado() const { return inicializado_; }

 private:
  uint8_t necessarias_;
  bool confirmado_ = false;
  bool candidato_ = false;
  uint8_t contagem_ = 0;
  bool inicializado_ = false;
};

// Relogio monotonico com volta de 32 bits (millis do ESP32).
uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs);

// Comparacao de token em tempo constante (sem vazamento por prefixo).
bool tokenConfere(const char* esperado, const char* recebido);

// Webhook so para endereco privado/local (anti-SSRF na rede de casa).
bool ipv4Privado(uint8_t a, uint8_t b, uint8_t c, uint8_t d);
bool urlLocalSegura(const char* url);

// Sensor capacitivo: leitura ADC contra limiar calibrado.
bool aguaPorAdc(int leitura, int limiar);

// Estado persistido minimo (NVS): inicio da agua e eliminacoes.
struct Persistido {
  uint32_t inicioAguaMs = 0;
  bool aguaAtiva = false;
  uint32_t eliminacoes = 0;
  uint32_t ultimoEstado = 0;
};

}  // namespace foco
