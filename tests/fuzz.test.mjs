import assert from "node:assert/strict";
import test from "node:test";
import { classificar, resumirPontos, validarPonto } from "../web/src/core.js";

// Fuzz deterministico (semente fixa): 10000 entradas hostis.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

test("fuzz: classificar nunca quebra e severidade e coerente", () => {
  const rand = rng(20261220);
  const estados = new Set(["seco", "agua-nova", "atencao", "urgente", "critico", "sem-leitura"]);
  let anteriorSeveridadePorDia = -1;
  for (let i = 0; i < 10000; i += 1) {
    const dias = (rand() - 0.1) * 40;
    const c = classificar({ aguaPresente: rand() > 0.2, diasComAgua: dias, leituraOk: rand() > 0.1 });
    assert.ok(estados.has(c.estado));
    assert.ok(c.severidade >= 0 && c.severidade <= 4);
    assert.ok(Number.isFinite(c.dias) && c.dias >= 0);
  }
  // Monotonicidade: mais dias com agua nunca reduz a severidade.
  for (let d = 0; d <= 12; d += 0.25) {
    const c = classificar({ aguaPresente: true, diasComAgua: d });
    assert.ok(c.severidade >= anteriorSeveridadePorDia, `dia ${d}`);
    anteriorSeveridadePorDia = c.severidade;
  }
});

test("fuzz: resumo soma o total e validar nao quebra", () => {
  const rand = rng(42);
  const pontos = Array.from({ length: 500 }, (_, i) => ({
    nome: `Ponto ${i}`, tipo: "ralo", aguaPresente: rand() > 0.5,
    diasComAgua: rand() * 9, leituraOk: rand() > 0.2,
  }));
  const r = resumirPontos(pontos);
  assert.equal(r.seco + r.aguaNova + r.atencao + r.urgente + r.critico + r.semLeitura, 500);
  for (const p of pontos) assert.equal(typeof validarPonto(p).ok, "boolean");
});
