#include <unity.h>

#include "foco.h"

using foco::Estado;

void setUp() {}
void tearDown() {}

void test_seco() {
  TEST_ASSERT_EQUAL(Estado::Seco, foco::classificar(false, true, 9 * foco::kDiaMs));
}
void test_agua_nova() {
  TEST_ASSERT_EQUAL(Estado::AguaNova, foco::classificar(true, true, 0));
  TEST_ASSERT_EQUAL(Estado::AguaNova, foco::classificar(true, true, foco::kDiaMs - 1));
}
void test_atencao_um_dia() {
  TEST_ASSERT_EQUAL(Estado::Atencao, foco::classificar(true, true, foco::kAtencaoMs));
  TEST_ASSERT_EQUAL(Estado::Atencao, foco::classificar(true, true, foco::kUrgenteMs - 1));
}
void test_urgente_tres_dias() {
  TEST_ASSERT_EQUAL(Estado::Urgente, foco::classificar(true, true, foco::kUrgenteMs));
  TEST_ASSERT_EQUAL(Estado::Urgente, foco::classificar(true, true, foco::kCriticoMs - 1));
}
void test_critico_cinco_dias() {
  TEST_ASSERT_EQUAL(Estado::Critico, foco::classificar(true, true, foco::kCriticoMs));
  TEST_ASSERT_EQUAL(Estado::Critico, foco::classificar(true, true, 10 * foco::kDiaMs));
}
void test_sem_leitura_nunca_seco() {
  TEST_ASSERT_EQUAL(Estado::SemLeitura, foco::classificar(false, false, 0));
  TEST_ASSERT_EQUAL(3, foco::severidade(Estado::SemLeitura));
}
void test_nomes_e_severidade() {
  TEST_ASSERT_EQUAL_STRING("critico", foco::nomeEstado(Estado::Critico));
  TEST_ASSERT_EQUAL_STRING("sem-leitura", foco::nomeEstado(Estado::SemLeitura));
  TEST_ASSERT_EQUAL(0, foco::severidade(Estado::Seco));
  TEST_ASSERT_EQUAL(4, foco::severidade(Estado::Critico));
}
void test_debounce() {
  foco::Debounce d(3);
  TEST_ASSERT_FALSE(d.registrar(false));
  TEST_ASSERT_FALSE(d.registrar(true));
  TEST_ASSERT_FALSE(d.registrar(true));
  TEST_ASSERT_FALSE(d.registrar(false));
  TEST_ASSERT_FALSE(d.registrar(true));
  TEST_ASSERT_FALSE(d.registrar(true));
  TEST_ASSERT_TRUE(d.registrar(true));
}
void test_relogio_com_volta() {
  TEST_ASSERT_EQUAL_UINT32(20, foco::decorridoMs(0xFFFFFFF6u, 10u));
  TEST_ASSERT_EQUAL_UINT32(foco::kDiaMs, foco::decorridoMs(1000, 1000 + foco::kDiaMs));
}
void test_token() {
  TEST_ASSERT_TRUE(foco::tokenConfere("token-longo-de-teste-123", "token-longo-de-teste-123"));
  TEST_ASSERT_FALSE(foco::tokenConfere("token-longo-de-teste-123", "token-longo-de-teste-124"));
  TEST_ASSERT_FALSE(foco::tokenConfere("token-longo-de-teste-123", "curto"));
  TEST_ASSERT_FALSE(foco::tokenConfere("curto", "curto"));
  TEST_ASSERT_FALSE(foco::tokenConfere(nullptr, "token-longo-de-teste-123"));
  TEST_ASSERT_FALSE(foco::tokenConfere("token-longo-de-teste-123", nullptr));
}
void test_url_local() {
  TEST_ASSERT_TRUE(foco::urlLocalSegura("http://192.168.1.50:8080/foco"));
  TEST_ASSERT_TRUE(foco::urlLocalSegura("http://10.0.0.8/hook"));
  TEST_ASSERT_TRUE(foco::urlLocalSegura("http://172.16.0.9/hook"));
  TEST_ASSERT_FALSE(foco::urlLocalSegura("http://8.8.8.8/hook"));
  TEST_ASSERT_FALSE(foco::urlLocalSegura("https://192.168.1.50/hook"));
  TEST_ASSERT_FALSE(foco::urlLocalSegura("http://192.168.1.999/hook"));
  TEST_ASSERT_FALSE(foco::urlLocalSegura("http://evil.example.com/hook"));
  TEST_ASSERT_FALSE(foco::urlLocalSegura(nullptr));
  TEST_ASSERT_FALSE(foco::ipv4Privado(172, 32, 0, 1));
}
void test_adc() {
  TEST_ASSERT_TRUE(foco::aguaPorAdc(2000, 1800));
  TEST_ASSERT_FALSE(foco::aguaPorAdc(1799, 1800));
  TEST_ASSERT_TRUE(foco::aguaPorAdc(99999, 1800));
  TEST_ASSERT_FALSE(foco::aguaPorAdc(-5, 1800));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_seco);
  RUN_TEST(test_agua_nova);
  RUN_TEST(test_atencao_um_dia);
  RUN_TEST(test_urgente_tres_dias);
  RUN_TEST(test_critico_cinco_dias);
  RUN_TEST(test_sem_leitura_nunca_seco);
  RUN_TEST(test_nomes_e_severidade);
  RUN_TEST(test_debounce);
  RUN_TEST(test_relogio_com_volta);
  RUN_TEST(test_token);
  RUN_TEST(test_url_local);
  RUN_TEST(test_adc);
  return UNITY_END();
}
