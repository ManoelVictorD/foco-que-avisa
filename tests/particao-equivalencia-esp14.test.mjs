import assert from "node:assert/strict";
import test from "node:test";
import { classificar } from "../web/src/core.js";
import { criarFreioWebhook, JANELA_WEBHOOK_MS } from "../web/src/freio-webhook.js";

// ESP-14 (A183, ISTQB 4.2.1): partição de equivalência sobre
// classificar, a regra central do ponto monitorado. Modelo: sete
// particoes sem sobreposição sobre (leituraOk, aguaPresente, dias),
// incluindo as inválidas. Cobertura declarada: 7 de 7 particoes.
const PARTICOES = [
  ["sem leitura do sensor", { aguaPresente: true, diasComAgua: 9, leituraOk: false }, "sem-leitura"],
  ["seco, mesmo com dias altos no registro", { aguaPresente: false, diasComAgua: 9 }, "seco"],
  ["água nova, menos de 1 dia", { aguaPresente: true, diasComAgua: 0.5 }, "agua-nova"],
  ["atenção, de 1 a menos de 3 dias", { aguaPresente: true, diasComAgua: 2 }, "atencao"],
  ["urgente, de 3 a menos de 5 dias", { aguaPresente: true, diasComAgua: 4 }, "urgente"],
  ["crítico, 5 dias ou mais", { aguaPresente: true, diasComAgua: 7 }, "critico"],
  ["inválida: dias negativos ou NaN normalizam para zero", { aguaPresente: true, diasComAgua: Number.NaN }, "agua-nova"],
];
for (const [nome, entrada, esperado] of PARTICOES) {
  test(`partição: ${nome}`, () => {
    assert.equal(classificar(entrada).estado, esperado);
  });
}
test("partição inválida: dias negativos não viram crítico", () => {
  const r = classificar({ aguaPresente: true, diasComAgua: -30 });
  assert.equal(r.estado, "agua-nova");
  assert.equal(r.dias, 0);
});

// ESP-10 (A183): o freio do webhook recusa sem rede sob recusa total.
test("freio do webhook: receptor recusando tudo gera recusa local", () => {
  const freio = criarFreioWebhook(0);
  for (let i = 0; i < 20; i += 1) freio.podeEnviar(i * 1000, 0.999);
  assert.ok(freio.probabilidadeRecusa(21000) > 0.9);
  assert.equal(freio.podeEnviar(22000, 0), false);
  assert.equal(freio.probabilidadeRecusa(JANELA_WEBHOOK_MS + 1), 0);
});
test("freio do webhook: receptor aceitando não gera recusa", () => {
  const freio = criarFreioWebhook(0);
  for (let i = 0; i < 6; i += 1) {
    assert.equal(freio.podeEnviar(i * 1000, 0), true);
    freio.registrarAceito(i * 1000);
  }
  assert.equal(freio.probabilidadeRecusa(7000), 0);
});
