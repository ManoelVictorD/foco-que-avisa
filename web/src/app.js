import {
  aguaPorLeituraAnalogica, classificar, eliminacoesParaCsv, formatarDias,
  gerarRelatorioTexto, resumirPontos, rotuloTipo, validarEliminacao, validarPonto,
} from "./core.js";
import { CENARIOS, CICLO_MOSQUITO, CONTEXTO_GOIAS } from "./dados.js";

const $ = (id) => document.getElementById(id);
const CHAVE_PONTOS = "foco-que-avisa:pontos";
const CHAVE_ELIM = "foco-que-avisa:eliminacoes";

function lerLocal(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    const valor = bruto ? JSON.parse(bruto) : padrao;
    return Array.isArray(valor) ? valor : padrao;
  } catch {
    return padrao;
  }
}
function gravarLocal(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* navegador sem armazenamento: segue em memoria */ }
}

let pontos = lerLocal(CHAVE_PONTOS, [
  { nome: "Ralo do quintal", tipo: "ralo", aguaPresente: true, diasComAgua: 3, leituraOk: true },
  { nome: "Calha dos fundos", tipo: "calha", aguaPresente: true, diasComAgua: 6, leituraOk: true },
  { nome: "Caixa d'água", tipo: "caixa-dagua", aguaPresente: false, diasComAgua: 0, leituraOk: true },
]);
let eliminacoes = lerLocal(CHAVE_ELIM, []);

function pontoEmEdicao() {
  return {
    nome: $("nome").value.trim(),
    tipo: $("tipo").value,
    aguaPresente: $("agua").checked,
    diasComAgua: Number($("dias").value),
    leituraOk: $("leitura").checked,
  };
}

function mostrarErro(id, mensagens) {
  const el = $(id);
  if (!mensagens || mensagens.length === 0) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false;
  el.textContent = mensagens.join(" ");
}

function atualizarResultado() {
  const ponto = pontoEmEdicao();
  $("dias-saida").textContent = formatarDias(ponto.diasComAgua);
  const c = classificar(ponto);
  const estado = $("estado");
  estado.textContent = c.rotulo;
  estado.dataset.estado = c.estado;
  $("acao").textContent = c.acao;
  $("prazo").textContent = c.diasAteJanela === null
    ? (c.estado === "seco" ? "Sem contagem em andamento." : "Vistorie agora: sem leitura não há prazo seguro.")
    : (c.diasAteJanela === 0
      ? "A janela do mosquito já abriu. Eliminar agora."
      : `Faltam ${formatarDias(c.diasAteJanela)} para a janela do mosquito (5 dias).`);
  const barra = $("barra-preenchida");
  barra.style.width = `${Math.min(100, (c.dias / 10) * 100)}%`;
  barra.dataset.estado = c.estado;
  const carimbo = $("carimbo");
  carimbo.textContent = c.rotulo;
  carimbo.dataset.estado = c.estado;
  carimbo.setAttribute("aria-busy", "false");
}

function renderizarPontos() {
  const lista = $("lista-pontos");
  lista.replaceChildren();
  const resumo = resumirPontos(pontos);
  $("resumo").textContent = pontos.length === 0
    ? "Nenhum ponto ainda."
    : `${resumo.total} ponto(s): ${resumo.seco} seco(s), ${resumo.aguaNova + resumo.atencao} em atenção, ${resumo.urgente} urgente(s), ${resumo.critico} crítico(s), ${resumo.semLeitura} sem leitura.`;
  $("vazio-pontos").hidden = pontos.length > 0;
  pontos.forEach((ponto, indice) => {
    const c = classificar(ponto);
    const li = document.createElement("li");
    const nome = document.createElement("strong");
    nome.textContent = ponto.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${rotuloTipo(ponto.tipo)} - água há ${formatarDias(c.dias)}`;
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.dataset.estado = c.estado;
    etiqueta.textContent = c.rotulo;
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "secundario";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${ponto.nome}`);
    remover.addEventListener("click", () => {
      pontos = pontos.filter((_, i) => i !== indice);
      gravarLocal(CHAVE_PONTOS, pontos);
      renderizarPontos();
    });
    li.append(nome, detalhe, etiqueta, remover);
    lista.append(li);
  });
  const select = $("elim-ponto");
  select.replaceChildren();
  pontos.forEach((ponto, indice) => {
    const opcao = document.createElement("option");
    opcao.value = String(indice);
    opcao.textContent = ponto.nome;
    select.append(opcao);
  });
  $("form-eliminacao").querySelector("button[type=submit]").disabled = pontos.length === 0;
}

function renderizarEliminacoes() {
  const lista = $("lista-eliminacoes");
  lista.replaceChildren();
  $("vazio-elim").hidden = eliminacoes.length > 0;
  for (const registro of [...eliminacoes].reverse()) {
    const li = document.createElement("li");
    const quando = new Date(registro.quando);
    const texto = document.createElement("span");
    texto.textContent = `${quando.toLocaleString("pt-BR")} - ${registro.pontoNome} (${rotuloTipo(registro.tipo)}): ${(registro.metodos ?? []).join(", ")}; água há ${formatarDias(registro.diasComAguaAntes)}`;
    li.append(texto);
    lista.append(li);
  }
}

function baixar(nomeArquivo, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  URL.revokeObjectURL(url);
}

function atualizarCalibracao() {
  const leitura = Number($("leitura-adc").value);
  const limiar = Number($("limiar-adc").value);
  $("leitura-saida").textContent = String(leitura);
  $("limiar-saida").textContent = String(limiar);
  const agua = aguaPorLeituraAnalogica(leitura, limiar);
  $("resultado-calibracao").textContent = agua === null
    ? "Leitura inválida."
    : agua
      ? `Leitura ${leitura} acima do limiar ${limiar}: o sensor enxerga água.`
      : `Leitura ${leitura} abaixo do limiar ${limiar}: o sensor enxerga seco.`;
}

function renderizarContexto() {
  const caixa = $("contexto-goias");
  const titulo = document.createElement("h3");
  titulo.textContent = CONTEXTO_GOIAS.titulo;
  const ul = document.createElement("ul");
  for (const fato of CONTEXTO_GOIAS.fatos) {
    const li = document.createElement("li");
    li.textContent = fato;
    ul.append(li);
  }
  const fonte = document.createElement("p");
  fonte.className = "fonte";
  const link = document.createElement("a");
  link.href = CONTEXTO_GOIAS.url;
  link.textContent = "Fonte oficial";
  fonte.append(
    document.createTextNode(`Fonte: ${CONTEXTO_GOIAS.fonte}, publicado em 17/12/2026. Contexto datado, válido até 31/01/2027, não é dado em tempo real. `),
    link,
  );
  caixa.append(titulo, ul, fonte);

  const ciclo = $("contexto-ciclo");
  const tituloCiclo = document.createElement("h3");
  tituloCiclo.textContent = "A janela do mosquito";
  const texto = document.createElement("p");
  texto.textContent = CICLO_MOSQUITO.texto;
  const fonteCiclo = document.createElement("p");
  fonteCiclo.className = "fonte";
  const linkMs = document.createElement("a");
  linkMs.href = CICLO_MOSQUITO.urlMinisterio;
  linkMs.textContent = "Ministério da Saúde";
  const linkFiocruz = document.createElement("a");
  linkFiocruz.href = CICLO_MOSQUITO.urlFiocruz;
  linkFiocruz.textContent = "Fiocruz";
  fonteCiclo.append(document.createTextNode("Fontes conferidas em 20/12/2026: "), linkMs, document.createTextNode(" e "), linkFiocruz, document.createTextNode("."));
  ciclo.append(tituloCiclo, texto, fonteCiclo);
}

for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = CENARIOS.find((c) => c.id === botao.dataset.cenario);
    if (!cenario) return;
    for (const b of document.querySelectorAll("[data-cenario]")) b.setAttribute("aria-pressed", String(b === botao));
    $("agua").checked = cenario.aguaPresente;
    $("dias").value = String(cenario.diasComAgua);
    $("leitura").checked = cenario.leituraOk;
    atualizarResultado();
  });
}
for (const id of ["nome", "tipo", "dias", "agua", "leitura"]) {
  $(id).addEventListener("input", atualizarResultado);
  $(id).addEventListener("change", atualizarResultado);
}

$("form-ponto").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const ponto = pontoEmEdicao();
  const validacao = validarPonto(ponto);
  mostrarErro("erro-form", validacao.erros);
  if (!validacao.ok) return;
  pontos = [...pontos, { ...ponto, nome: validacao.nome }];
  gravarLocal(CHAVE_PONTOS, pontos);
  renderizarPontos();
});

$("limpar-pontos").addEventListener("click", () => {
  pontos = [];
  gravarLocal(CHAVE_PONTOS, pontos);
  renderizarPontos();
});

$("form-eliminacao").addEventListener("submit", (evento) => {
  evento.preventDefault();
  $("sucesso-elim").hidden = true;
  const indice = Number($("elim-ponto").value);
  const ponto = pontos[indice];
  if (!ponto) { mostrarErro("erro-elim", ["Adicione um ponto antes de registrar a eliminação."]); return; }
  const metodos = [...document.querySelectorAll("input[name=metodo]:checked")].map((i) => i.value);
  const registro = {
    quando: new Date().toISOString(),
    pontoNome: ponto.nome,
    tipo: ponto.tipo,
    metodos,
    diasComAguaAntes: ponto.diasComAgua,
  };
  const validacao = validarEliminacao(registro);
  mostrarErro("erro-elim", validacao.erros);
  if (!validacao.ok) return;
  eliminacoes = [...eliminacoes, registro];
  gravarLocal(CHAVE_ELIM, eliminacoes);
  pontos = pontos.map((p, i) => (i === indice ? { ...p, aguaPresente: false, diasComAgua: 0, leituraOk: true } : p));
  gravarLocal(CHAVE_PONTOS, pontos);
  renderizarPontos();
  renderizarEliminacoes();
  const sucesso = $("sucesso-elim");
  sucesso.hidden = false;
  sucesso.textContent = `Eliminação de ${ponto.nome} registrada. Contagem zerada: o ponto entrou como seco na caderneta.`;
});

$("exportar-csv").addEventListener("click", () => baixar("foco-que-avisa-eliminacoes.csv", eliminacoesParaCsv(eliminacoes), "text/csv;charset=utf-8"));
$("exportar-json").addEventListener("click", () => baixar("foco-que-avisa.json", JSON.stringify({ pontos, eliminacoes }, null, 2) + "\n", "application/json"));
$("exportar-txt").addEventListener("click", () => baixar("foco-que-avisa-relatorio.txt", gerarRelatorioTexto(pontos, eliminacoes, new Date().toISOString()), "text/plain;charset=utf-8"));
$("limpar-historico").addEventListener("click", () => {
  eliminacoes = [];
  gravarLocal(CHAVE_ELIM, eliminacoes);
  renderizarEliminacoes();
});
for (const id of ["leitura-adc", "limiar-adc"]) $(id).addEventListener("input", atualizarCalibracao);

atualizarResultado();
renderizarPontos();
renderizarEliminacoes();
atualizarCalibracao();
renderizarContexto();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline e opcional */ });
}
