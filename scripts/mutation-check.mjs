// Mutacao dirigida do nucleo: cada mutante precisa ser morto pelos
// testes. Restaura o arquivo original sempre, mesmo em falha.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const caminho = new URL("../web/src/core.js", import.meta.url);
const original = readFileSync(caminho, "utf8");
const mutantes = [
  ["atencao 1 vira 2 dias", "atencaoDias: 1", "atencaoDias: 2"],
  ["urgente 3 vira 4 dias", "urgenteDias: 3", "urgenteDias: 4"],
  ["critico 5 vira 6 dias", "criticoDias: 5", "criticoDias: 6"],
  ["critico estrito", "dias >= LIMIARES.criticoDias", "dias > LIMIARES.criticoDias"],
  ["sem leitura vira seco", 'estado: "sem-leitura"', 'estado: "seco"'],
  ["escovar deixa de ser obrigatorio", 'if (!metodos.includes("escovou"))', "if (false)"],
];

let mortos = 0;
try {
  for (const [nome, de, para] of mutantes) {
    if (!original.includes(de)) {
      console.error(`mutante nao aplicavel (trecho sumiu): ${nome}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(caminho, original.replace(de, para));
    try {
      execFileSync(process.execPath, ["--test", "tests/core.test.mjs"], { stdio: "pipe" });
      console.error(`MUTANTE SOBREVIVEU: ${nome}`);
      process.exitCode = 1;
    } catch {
      mortos += 1;
      console.log(`mutante morto: ${nome}`);
    } finally {
      writeFileSync(caminho, original);
    }
  }
} finally {
  writeFileSync(caminho, original);
}
console.log(`mutacao: ${mortos}/${mutantes.length} mortos (break: 100%)`);
if (mortos !== mutantes.length) process.exit(1);
