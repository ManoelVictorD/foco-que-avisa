// Foco que Avisa - firmware ESP32.
// Sensor capacitivo de agua (ADC) ou boia (digital) vigia ralo, calha
// ou caixa. Conta os dias com agua parada e avisa antes da janela do
// mosquito (5 a 10 dias): LED por estado, buzzer em urgente/critico,
// botao registra eliminacao, pagina na rede local com token para
// eliminar/silenciar. Sem secrets.h: modo offline, sem credencial
// padrao. OTA desligado (docs/FIRMWARE.md). Watchdog ligado.
#include <Arduino.h>
#include "esp09_guard.h"
#include "esp09_ota.h"
#include <Preferences.h>
#include <esp_system.h>
#include <esp_task_wdt.h>

#include "foco.h"
#include "esp10_freio.h"

#if __has_include("secrets.h")
#include "secrets.h"
#define FOCO_TEM_REDE 1
#include <HTTPClient.h>
#include <WebServer.h>
#include <WiFi.h>
#else
#define FOCO_TEM_REDE 0
#endif

namespace {

constexpr int kPinoSensorAdc = 34;   // sensor capacitivo (somente entrada)
constexpr int kPinoBoia = 27;        // boia opcional, INPUT_PULLUP
constexpr int kPinoBotao = 26;       // botao de eliminacao, INPUT_PULLUP
constexpr int kPinoLedVerde = 25;
constexpr int kPinoLedAmarelo = 33;
constexpr int kPinoLedVermelho = 32;
constexpr int kPinoBuzzer = 14;
constexpr int kLimiarAdcPadrao = 1800;  // calibrar na bancada (docs/ligacao.md)
constexpr uint32_t kIntervaloLeituraMs = 5000;
constexpr uint32_t kSilencioMs = 12UL * 60UL * 60UL * 1000UL;

Preferences prefs;
foco::Debounce debounce(3);
foco::Persistido persistido;
foco::Estado estadoAtual = foco::Estado::SemLeitura;
uint32_t ultimaLeituraMs = 0;
uint32_t silencioAteMs = 0;
bool botaoAnterior = true;
uint32_t botaoDesdeMs = 0;

#if FOCO_TEM_REDE
WebServer servidor(80);
bool redeNoAr = false;
#endif

void salvar() {
  prefs.putUInt("inicio", persistido.inicioAguaMs);
  prefs.putBool("ativa", persistido.aguaAtiva);
  prefs.putUInt("elim", persistido.eliminacoes);
  prefs.putUInt("estado", persistido.ultimoEstado);
}

uint32_t msComAgua(uint32_t agora) {
  if (!persistido.aguaAtiva) return 0;
  return foco::decorridoMs(persistido.inicioAguaMs, agora);
}

void registrarEliminacao() {
  persistido.aguaAtiva = false;
  persistido.inicioAguaMs = 0;
  persistido.eliminacoes++;
  silencioAteMs = 0;
  salvar();
  Serial.println("eliminacao registrada: contagem zerada");
}

void aplicarSaidas(uint32_t agora) {
  const uint8_t sev = foco::severidade(estadoAtual);
  digitalWrite(kPinoLedVerde, sev == 0 ? HIGH : LOW);
  digitalWrite(kPinoLedAmarelo, (sev == 1 || sev == 2) ? HIGH : LOW);
  digitalWrite(kPinoLedVermelho, sev >= 3 ? HIGH : LOW);
  const bool silenciado = silencioAteMs != 0 &&
      static_cast<int32_t>(silencioAteMs - agora) > 0;
  if (sev >= 3 && !silenciado) {
    // Bip curto a cada leitura: avisa sem virar sirene continua.
    tone(kPinoBuzzer, estadoAtual == foco::Estado::Critico ? 2200 : 1600, 180);
  }
}

#if FOCO_TEM_REDE
bool autorizado() {
  const String token = servidor.header("X-Foco-Token");
  return foco::tokenConfere(FOCO_TOKEN, token.c_str());
}

String jsonStatus(uint32_t agora) {
  String json = "{";
  json += "\"estado\":\""; json += foco::nomeEstado(estadoAtual); json += "\",";
  json += "\"ms_com_agua\":"; json += String(msComAgua(agora)); json += ",";
  json += "\"dias_com_agua\":"; json += String(msComAgua(agora) / foco::kDiaMs); json += ",";
  json += "\"eliminacoes\":"; json += String(persistido.eliminacoes); json += ",";
  json += "\"agua_ativa\":"; json += persistido.aguaAtiva ? "true" : "false";
  json += ",\"uptime_ms\":"; json += String(agora);
  json += "}";
  return json;
}

void enviarWebhookSeConfigurado() {
#ifdef FOCO_WEBHOOK_URL
  if (!foco::urlLocalSegura(FOCO_WEBHOOK_URL)) {
    Serial.println("webhook recusado: endereco nao e privado/local");
    return;
  }
  // ESP-10 (A183): receptor recusando não vira martelada; a recusa
  // local acontece aqui, sem abrir conexão. LED e buzzer não freiam.
  static foco::FreioWebhook freio;
  const float sorteio = static_cast<float>(millis() % 1000) / 1000.0f;
  if (!freio.PodeEnviar(millis(), sorteio)) return;
  HTTPClient http;
  http.setTimeout(3000);
  if (http.begin(FOCO_WEBHOOK_URL)) {
    http.addHeader("Content-Type", "application/json");
    http.addHeader("X-Foco-Token", FOCO_TOKEN);
    const int codigo = http.POST(jsonStatus(millis()));
    if (codigo >= 200 && codigo < 300) freio.RegistrarAceito(millis());
    http.end();
  }
#endif
}

void iniciarRede() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(FOCO_WIFI_SSID, FOCO_WIFI_SENHA);
  const uint32_t limite = millis() + 20000;
  while (WiFi.status() != WL_CONNECTED &&
         static_cast<int32_t>(limite - millis()) > 0) {
    delay(250);
    esp_task_wdt_reset();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("sem Wi-Fi: seguindo offline (LED, buzzer, botao)");
    return;
  }
  redeNoAr = true;
  const char* cabecalhos[] = {"X-Foco-Token"};
  servidor.collectHeaders(cabecalhos, 1);
  servidor.on("/status", HTTP_GET, []() {
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/", HTTP_GET, []() {
    String html = "<!doctype html><html lang=\"pt-BR\"><meta charset=\"utf-8\">"
                  "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                  "<title>Foco que Avisa</title><h1>Foco que Avisa</h1><p>Estado: ";
    html += foco::nomeEstado(estadoAtual);
    html += "</p><p>Dias com agua: ";
    html += String(msComAgua(millis()) / foco::kDiaMs);
    html += "</p><p>Para registrar eliminacao ou silenciar, use POST com o cabecalho X-Foco-Token.</p></html>";
    servidor.send(200, "text/html; charset=utf-8", html);
  });
  servidor.on("/eliminar", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    registrarEliminacao();
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/silenciar", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    silencioAteMs = millis() + kSilencioMs;
    servidor.send(200, "application/json", "{\"silenciado_horas\":12}");
  });
  servidor.onNotFound([]() { servidor.send(404, "application/json", "{\"erro\":\"nao-encontrado\"}"); });
  servidor.begin();
  Serial.print("rede local no ar: http://");
  Serial.println(WiFi.localIP());
}
#endif  // FOCO_TEM_REDE

void lerSensor(uint32_t agora) {
  const int leitura = analogRead(kPinoSensorAdc);
  const bool boiaMolhada = digitalRead(kPinoBoia) == LOW;
  const bool bruto = foco::aguaPorAdc(leitura, kLimiarAdcPadrao) || boiaMolhada;
  const bool agua = debounce.registrar(bruto);
  // Leitura ADC travada em 0 ou 4095 por muitas amostras indica fio
  // solto ou curto: trata como sem leitura, nunca como seco.
  static int leiturasExtremas = 0;
  if (leitura == 0 || leitura == 4095) {
    if (leiturasExtremas < 1000) leiturasExtremas++;
  } else {
    leiturasExtremas = 0;
  }
  const bool leituraOk = leiturasExtremas < 12;

  if (agua && leituraOk && !persistido.aguaAtiva) {
    persistido.aguaAtiva = true;
    persistido.inicioAguaMs = agora;
    salvar();
  }
  if (!agua && leituraOk && persistido.aguaAtiva) {
    // Secou sozinho: zera, mas nao conta como eliminacao registrada.
    persistido.aguaAtiva = false;
    persistido.inicioAguaMs = 0;
    salvar();
  }
  const foco::Estado novo = foco::classificar(agua, leituraOk, msComAgua(agora));
  if (novo != estadoAtual) {
    estadoAtual = novo;
    persistido.ultimoEstado = static_cast<uint32_t>(novo);
    salvar();
    Serial.print("estado: ");
    Serial.println(foco::nomeEstado(novo));
#if FOCO_TEM_REDE
    if (redeNoAr && foco::severidade(novo) >= 2) enviarWebhookSeConfigurado();
#endif
  }
  aplicarSaidas(agora);
}

}  // namespace

// ESP-09 (2026-12-21): sequencia monotonica de versao persistida em
// NVS (anti-rollback). Downgrade detectado na partida fica registrado
// e sinalizado; a recusa na instalacao exige OTA assinado A/B e
// secure boot em hardware, aberto nomeado em docs/ESPECIALISTAS.md.
// O alerta local nunca e desligado por isto: aparelho de seguranca
// mudo e pior que aparelho em versao antiga sinalizada.
static constexpr uint32_t kFirmwareSeqEsp09 = 2;
static bool g_downgrade_detectado_esp09 = false;
static void VerificarAntiRollbackEsp09() {
  Preferences prefs_esp09;
  prefs_esp09.begin("esp09", false);
  const uint32_t persistida = prefs_esp09.getUInt("fw_seq", 0);
  if (foco::DecidirVersao(kFirmwareSeqEsp09, persistida) ==
      foco::DecisaoVersao::kDowngradeRecusado) {
    g_downgrade_detectado_esp09 = true;
    Serial.println("ESP-09: downgrade recusado, sequencia persistida maior");
  }
  // A sequencia persistida so avanca na confirmacao de saude da
  // imagem (Esp09OtaSaudeTick no loop): imagem nova que nao
  // confirma retorna a anterior sem virar downgrade.
  prefs_esp09.end();
  Serial.printf("ESP-09: sequencia %u, downgrade detectado: %s\n",
                static_cast<unsigned>(kFirmwareSeqEsp09),
                g_downgrade_detectado_esp09 ? "sim" : "nao");
}

void setup() {
  VerificarAntiRollbackEsp09();
  Serial.begin(115200);
  // Motivo do ultimo reinicio (ESP-09): brownout, watchdog e panico
  // ficam visiveis no serial, nunca reinicio silencioso sem causa.
  Serial.print("motivo do reinicio (esp_reset_reason): ");
  Serial.println(static_cast<int>(esp_reset_reason()));
  pinMode(kPinoBoia, INPUT_PULLUP);
  pinMode(kPinoBotao, INPUT_PULLUP);
  pinMode(kPinoLedVerde, OUTPUT);
  pinMode(kPinoLedAmarelo, OUTPUT);
  pinMode(kPinoLedVermelho, OUTPUT);
  pinMode(kPinoBuzzer, OUTPUT);
  analogReadResolution(12);

  prefs.begin("foco", false);
  persistido.inicioAguaMs = prefs.getUInt("inicio", 0);
  persistido.aguaAtiva = prefs.getBool("ativa", false);
  persistido.eliminacoes = prefs.getUInt("elim", 0);
  persistido.ultimoEstado = prefs.getUInt("estado", 5);
  // Apos reiniciar, millis recomeca: o inicio gravado perde referencia.
  // Conservador: se havia agua, recomeca a contagem do boot e avisa no
  // serial. Nunca finge precisao que o relogio nao tem (docs/FIRMWARE.md).
  if (persistido.aguaAtiva) {
    persistido.inicioAguaMs = millis();
    Serial.println("reinicio com agua ativa: contagem recomecada do boot");
    salvar();
  }

  esp_task_wdt_config_t wdt = {};
  wdt.timeout_ms = 30000;
  wdt.trigger_panic = true;
  esp_task_wdt_init(&wdt);
  esp_task_wdt_add(nullptr);

#if FOCO_TEM_REDE
  iniciarRede();
#else
  Serial.println("modo offline (sem secrets.h): LED, buzzer e botao");
#endif
  lerSensor(millis());
}

void loop() {
  foco::ota_aparelho::Esp09OtaSaudeTick(kFirmwareSeqEsp09);
  esp_task_wdt_reset();
  const uint32_t agora = millis();
  if (foco::decorridoMs(ultimaLeituraMs, agora) >= kIntervaloLeituraMs) {
    ultimaLeituraMs = agora;
    lerSensor(agora);
  }
  const bool botao = digitalRead(kPinoBotao) == LOW;
  if (botao && !botaoAnterior) botaoDesdeMs = agora;
  if (!botao && botaoAnterior && foco::decorridoMs(botaoDesdeMs, agora) >= 800) {
    registrarEliminacao();  // segurar 0,8 s: evita toque acidental
  }
  botaoAnterior = botao;
#if FOCO_TEM_REDE
  if (redeNoAr) servidor.handleClient();
#endif
  delay(20);
}
