// Gate visual e de qualidade: console silencioso, axe sem violacao
// critica/seria, zero overflow em 3 viewports, screenshots e
// regressao visual contra baselines versionadas (tolerancia de
// rasterizacao entre fontes local e do runner: 8% dos pixels).
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const raiz = new URL("../web/", import.meta.url).pathname;
const capturas = process.env.FOCO_CAPTURAS || mkdtempSync(join(tmpdir(), "foco-visual-"));
const atualizar = process.env.FOCO_ATUALIZAR_BASELINES === "1";
mkdirSync(capturas, { recursive: true });

const tipos = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
const servidor = createServer((req, res) => {
  const caminho = normalize(join(raiz, req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0])));
  if (!caminho.startsWith(raiz) || !existsSync(caminho)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": tipos[extname(caminho)] || "application/octet-stream" });
  res.end(readFileSync(caminho));
});
await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${servidor.address().port}/`;

const opcoes = { args: ["--no-sandbox"] };
if (process.env.CHROMIUM_PATH) opcoes.executablePath = process.env.CHROMIUM_PATH;
else opcoes.channel = "chrome";
const navegador = await chromium.launch(opcoes);

const viewports = [
  ["desktop", 1440, 900],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
];
let falhas = 0;
const axeFonte = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

for (const [nome, largura, altura] of viewports) {
  const pagina = await navegador.newPage({ viewport: { width: largura, height: altura } });
  const mensagens = [];
  pagina.on("console", (m) => mensagens.push(`${m.type()}: ${m.text()}`));
  pagina.on("pageerror", (e) => mensagens.push(`pageerror: ${e.message}`));
  await pagina.goto(url, { waitUntil: "networkidle" });
  // Interacao real: cenario critico, registrar eliminacao sem escovar
  // (erro esperado na tela, nao no console) e depois com escovar.
  await pagina.click('[data-cenario="seis-dias"]');
  const estado = await pagina.textContent("#estado");
  if (!estado.includes("Crítico")) { console.error(`FALHA ${nome}: cenario critico nao refletiu (${estado})`); falhas++; }
  await pagina.click('#form-eliminacao button[type="submit"]');
  const erroVisivel = await pagina.isVisible("#erro-elim");
  if (!erroVisivel) { console.error(`FALHA ${nome}: erro de escovar nao apareceu`); falhas++; }
  await pagina.check('input[name="metodo"][value="escovou"]');
  await pagina.click('#form-eliminacao button[type="submit"]');
  const sucesso = await pagina.isVisible("#sucesso-elim");
  if (!sucesso) { console.error(`FALHA ${nome}: sucesso de eliminacao nao apareceu`); falhas++; }

  const overflow = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 0) { console.error(`FALHA ${nome}: overflow horizontal de ${overflow}px`); falhas++; }

  await pagina.evaluate(axeFonte);
  const axe = await pagina.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ["violations"] });
    return r.violations.filter((v) => ["critical", "serious"].includes(v.impact)).map((v) => `${v.id} (${v.impact})`);
  });
  if (axe.length) { console.error(`FALHA ${nome}: axe ${axe.join(", ")}`); falhas++; }

  if (mensagens.length) { console.error(`FALHA ${nome}: console nao silencioso: ${mensagens.join(" | ")}`); falhas++; }

  await pagina.evaluate(() => window.scrollTo(0, 0));
  await pagina.waitForTimeout(150);
  const foto = await pagina.screenshot({ fullPage: false });
  writeFileSync(join(capturas, `${nome}.png`), foto);
  const baselineCaminho = new URL(`../web/tests/visual-baselines/${nome}.png`, import.meta.url).pathname;
  if (atualizar || !existsSync(baselineCaminho)) {
    mkdirSync(new URL("../web/tests/visual-baselines/", import.meta.url).pathname, { recursive: true });
    writeFileSync(baselineCaminho, foto);
    console.log(`${nome}: baseline ${atualizar ? "atualizada" : "criada"}`);
  } else {
    const atual = PNG.sync.read(foto);
    const base = PNG.sync.read(readFileSync(baselineCaminho));
    if (atual.width !== base.width || atual.height !== base.height) {
      console.error(`FALHA ${nome}: dimensao mudou ${base.width}x${base.height} para ${atual.width}x${atual.height}`);
      falhas++;
    } else {
      const diff = new PNG({ width: atual.width, height: atual.height });
      const diferentes = pixelmatch(base.data, atual.data, diff.data, atual.width, atual.height, { threshold: 0.2 });
      const razao = diferentes / (atual.width * atual.height);
      console.log(`${nome}: regressao visual ${(razao * 100).toFixed(2)}% de pixels diferentes (teto 8%)`);
      if (razao > 0.08) { console.error(`FALHA ${nome}: regressao visual acima do teto`); falhas++; }
    }
  }
  console.log(`${nome}: console ${mensagens.length} mensagens, axe critico/serio ${axe.length}, overflow ${overflow}px`);
  await pagina.close();
}

await navegador.close();
servidor.close();
if (falhas) { console.error(`gate visual: ${falhas} falha(s)`); process.exit(1); }
console.log("gate visual verde: console zero, axe, overflow, regressao visual");
