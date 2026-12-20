import assert from "node:assert/strict";
import test from "node:test";
import {
  LIMIARES, aguaPorLeituraAnalogica, classificar, criarDebounce,
  dadoVencido, eliminacoesParaCsv, formatarDias, gerarRelatorioTexto,
  normalizarDias, resumirPontos, rotuloTipo, validarEliminacao, validarPonto,
} from "../web/src/core.js";
import { CENARIOS, CICLO_MOSQUITO, CONTEXTO_GOIAS } from "../web/src/dados.js";

test("limiares antes da janela de 5 a 10 dias", () => {
  assert.deepEqual({ ...LIMIARES }, { atencaoDias: 1, urgenteDias: 3, criticoDias: 5, janelaFimDias: 10 });
});

test("seco nao alerta e zera dias", () => {
  const c = classificar({ aguaPresente: false, diasComAgua: 9 });
  assert.equal(c.estado, "seco"); assert.equal(c.dias, 0); assert.equal(c.severidade, 0);
});

test("agua nova abaixo de 1 dia", () => {
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 0 }).estado, "agua-nova");
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 0.99 }).estado, "agua-nova");
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 0.5 }).diasAteJanela, 4.5);
});

test("atencao a partir de 1 dia exato", () => {
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 1 }).estado, "atencao");
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 2.99 }).estado, "atencao");
});

test("urgente a partir de 3 dias exatos", () => {
  assert.equal(classificar({ aguaPresente: true, diasComAgua: 3 }).estado, "urgente");
  assert.ok(Math.abs(classificar({ aguaPresente: true, diasComAgua: 4.99 }).diasAteJanela - 0.01) < 1e-9);
});

test("critico a partir de 5 dias exatos e nao volta", () => {
  for (const d of [5, 6, 10, 30, 365]) {
    const c = classificar({ aguaPresente: true, diasComAgua: d });
    assert.equal(c.estado, "critico"); assert.equal(c.diasAteJanela, 0); assert.equal(c.severidade, 4);
  }
});

test("sem leitura vence qualquer outro estado", () => {
  const c = classificar({ aguaPresente: false, diasComAgua: 0, leituraOk: false });
  assert.equal(c.estado, "sem-leitura"); assert.equal(c.diasAteJanela, null);
  assert.match(c.acao, /não é sinal de segurança/);
});

test("entradas hostis nao quebram nem inventam", () => {
  assert.equal(classificar(null).estado, "seco");
  assert.equal(classificar({ aguaPresente: true, diasComAgua: "abc" }).estado, "agua-nova");
  assert.equal(classificar({ aguaPresente: true, diasComAgua: -4 }).dias, 0);
  assert.equal(normalizarDias(Number.POSITIVE_INFINITY), 0);
  assert.equal(normalizarDias(99999), 3650);
});

test("formatar dias em pt-BR", () => {
  assert.equal(formatarDias(0), "0 dia");
  assert.equal(formatarDias(0.5), "cerca de 12 horas");
  assert.equal(formatarDias(1), "1 dia");
  assert.equal(formatarDias(2), "2 dias");
  assert.equal(formatarDias(2.5), "2 dias e 12 h");
});

test("debounce exige leituras seguidas", () => {
  const d = criarDebounce(3);
  assert.equal(d.registrar(false), false);
  assert.equal(d.registrar(true), false);
  assert.equal(d.registrar(true), false);
  assert.equal(d.registrar(false), false);
  assert.equal(d.registrar(true), false);
  assert.equal(d.registrar(true), false);
  assert.equal(d.registrar(true), true);
  assert.equal(d.estado(), true);
});

test("leitura analogica com limiar e limites do ADC", () => {
  assert.equal(aguaPorLeituraAnalogica(2000, 1800), true);
  assert.equal(aguaPorLeituraAnalogica(1799, 1800), false);
  assert.equal(aguaPorLeituraAnalogica(99999, 1800), true);
  assert.equal(aguaPorLeituraAnalogica("x", 1800), null);
  assert.equal(aguaPorLeituraAnalogica(100, null), null);
});

test("validar ponto", () => {
  assert.equal(validarPonto({ nome: "Ralo do quintal", tipo: "ralo", diasComAgua: 2 }).ok, true);
  assert.equal(validarPonto({ nome: "x", tipo: "ralo", diasComAgua: 2 }).ok, false);
  assert.equal(validarPonto({ nome: "Ralo", tipo: "piscina", diasComAgua: 2 }).ok, false);
  assert.equal(validarPonto({ nome: "Ralo", tipo: "ralo", diasComAgua: 400 }).ok, false);
  assert.equal(rotuloTipo("caixa-dagua"), "Caixa d'água");
  assert.equal(rotuloTipo("desconhecido"), "Outro ponto");
});

test("resumo conta estados e pior severidade", () => {
  const r = resumirPontos([
    { aguaPresente: false, diasComAgua: 0 },
    { aguaPresente: true, diasComAgua: 1 },
    { aguaPresente: true, diasComAgua: 6 },
    { aguaPresente: true, diasComAgua: 2, leituraOk: false },
  ]);
  assert.deepEqual(r, { total: 4, seco: 1, aguaNova: 0, atencao: 1, urgente: 0, critico: 1, semLeitura: 1, piorSeveridade: 4 });
  assert.equal(resumirPontos(null).total, 0);
});

test("eliminacao exige escovar", () => {
  const base = { quando: "2026-12-20T10:00:00-03:00" };
  assert.equal(validarEliminacao({ ...base, metodos: ["esvaziou", "escovou"] }).ok, true);
  const semEscovar = validarEliminacao({ ...base, metodos: ["esvaziou"] });
  assert.equal(semEscovar.ok, false); assert.match(semEscovar.erros.join(" "), /Escovar/);
  assert.equal(validarEliminacao({ ...base, metodos: [] }).ok, false);
  assert.equal(validarEliminacao({ quando: "nunca", metodos: ["escovou"] }).ok, false);
  assert.equal(validarEliminacao({ ...base, metodos: ["veneno"] }).ok, false);
});

test("csv escapa separador e aspas", () => {
  const csv = eliminacoesParaCsv([{ quando: "2026-12-20", pontoNome: 'Ralo; "fundo"', tipo: "ralo", metodos: ["esvaziou", "escovou"], diasComAguaAntes: 3 }]);
  assert.match(csv, /"Ralo; ""fundo"""/);
  assert.match(csv, /esvaziou\+escovou/);
  assert.equal(eliminacoesParaCsv(null).trim().split("\n").length, 1);
});

test("relatorio declara simulador, sem fingir tempo real", () => {
  const txt = gerarRelatorioTexto(
    [{ nome: "Calha dos fundos", tipo: "calha", aguaPresente: true, diasComAgua: 6 }],
    [{ quando: "2026-12-20T09:00:00-03:00", pontoNome: "Ralo", metodos: ["escovou"], diasComAguaAntes: 2 }],
    "2026-12-20T12:00:00-03:00");
  assert.match(txt, /Crítico/); assert.match(txt, /não medição em tempo real/);
});

test("frescor vence depois da validade", () => {
  assert.equal(dadoVencido("2027-01-31", "2027-01-31T12:00:00Z"), false);
  assert.equal(dadoVencido("2027-01-31", "2027-02-01T00:00:00Z"), true);
  assert.equal(dadoVencido("lixo", "2027-01-01"), true);
});

test("dados datados com fonte e cenario completo", () => {
  assert.equal(CONTEXTO_GOIAS.dataPublicacao, "2026-12-17");
  assert.match(CONTEXTO_GOIAS.fatos.join(" "), /190,6%/);
  assert.match(CICLO_MOSQUITO.texto, /5 a 10 dias/);
  assert.equal(CENARIOS.length, 5);
  for (const c of CENARIOS) assert.ok(classificar(c).rotulo.length > 3);
});
