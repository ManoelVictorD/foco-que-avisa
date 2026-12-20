// Foco que Avisa - nucleo de regras (puro, testavel, sem DOM).
// Janela do ciclo do Aedes aegypti: do ovo ao adulto pode levar de
// 5 a 10 dias (Ministerio da Saude; Fiocruz cita 7 a 10 dias em
// condicoes favoraveis). O alerta nasce bem antes da janela: atencao
// com 1 dia, urgente com 3, critico ao entrar na janela (5 dias).
// Fontes e datas em dados.js. Nada aqui inventa dado em tempo real.

export const LIMIARES = Object.freeze({
  atencaoDias: 1,
  urgenteDias: 3,
  criticoDias: 5,
  janelaFimDias: 10,
});

export const TIPOS_PONTO = Object.freeze([
  "ralo",
  "calha",
  "caixa-dagua",
  "prato-de-planta",
  "laje",
  "recipiente",
  "outro",
]);

const ROTULOS_TIPO = Object.freeze({
  ralo: "Ralo",
  calha: "Calha",
  "caixa-dagua": "Caixa d'água",
  "prato-de-planta": "Prato de planta",
  laje: "Laje",
  recipiente: "Recipiente",
  outro: "Outro ponto",
});

export function rotuloTipo(tipo) {
  return ROTULOS_TIPO[tipo] ?? ROTULOS_TIPO.outro;
}

function numeroFinito(valor, padrao) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : padrao;
}

export function normalizarDias(dias) {
  const n = numeroFinito(dias, 0);
  if (n < 0) return 0;
  if (n > 3650) return 3650;
  return n;
}

/**
 * Classifica um ponto monitorado.
 * @param {{aguaPresente:boolean, diasComAgua:number, leituraOk?:boolean}} entrada
 * @returns {{estado:string, rotulo:string, acao:string, dias:number,
 *            diasAteJanela:number|null, severidade:number}}
 */
export function classificar(entrada) {
  const leituraOk = entrada?.leituraOk !== false;
  const dias = normalizarDias(entrada?.diasComAgua);
  if (!leituraOk) {
    return {
      estado: "sem-leitura",
      rotulo: "Sem leitura do sensor",
      acao: "Confira a ligação e a alimentação do sensor. Sem leitura não é sinal de segurança: vistorie o ponto agora.",
      dias,
      diasAteJanela: null,
      severidade: 3,
    };
  }
  if (!entrada?.aguaPresente) {
    return {
      estado: "seco",
      rotulo: "Seco",
      acao: "Sem água parada detectada. Mantenha a vistoria semanal e o ponto tampado ou drenado.",
      dias: 0,
      diasAteJanela: null,
      severidade: 0,
    };
  }
  const diasAteJanela = Math.max(0, LIMIARES.criticoDias - dias);
  if (dias >= LIMIARES.criticoDias) {
    return {
      estado: "critico",
      rotulo: "Crítico: dentro da janela do mosquito",
      acao: "Elimine agora: esvazie, escove as paredes com água e sabão e tampe ou drene o ponto. O ciclo do ovo ao adulto pode se completar entre 5 e 10 dias.",
      dias,
      diasAteJanela: 0,
      severidade: 4,
    };
  }
  if (dias >= LIMIARES.urgenteDias) {
    return {
      estado: "urgente",
      rotulo: "Urgente: eliminar hoje",
      acao: "Elimine hoje: esvazie, escove as paredes e impeça o acúmulo voltar. Faltam poucos dias para a janela do mosquito.",
      dias,
      diasAteJanela,
      severidade: 3,
    };
  }
  if (dias >= LIMIARES.atencaoDias) {
    return {
      estado: "atencao",
      rotulo: "Atenção: água parada há mais de um dia",
      acao: "Elimine a água e escove o recipiente. Água parada de hoje é o criadouro da semana que vem.",
      dias,
      diasAteJanela,
      severidade: 2,
    };
  }
  return {
    estado: "agua-nova",
    rotulo: "Água recém-detectada",
    acao: "Água detectada há menos de um dia. Elimine já e registre a eliminação para zerar a contagem.",
    dias,
    diasAteJanela,
    severidade: 1,
  };
}

export function formatarDias(dias) {
  const d = normalizarDias(dias);
  if (d === 0) return "0 dia";
  if (d < 1) {
    const horas = Math.round(d * 24);
    return horas <= 1 ? "cerca de 1 hora" : `cerca de ${horas} horas`;
  }
  const inteiro = Math.floor(d);
  const restoHoras = Math.round((d - inteiro) * 24);
  const base = inteiro === 1 ? "1 dia" : `${inteiro} dias`;
  return restoHoras > 0 ? `${base} e ${restoHoras} h` : base;
}

/** Debounce: so confirma mudanca apos N leituras iguais seguidas. */
export function criarDebounce(amostrasNecessarias = 3) {
  const n = Math.max(1, Math.min(20, Math.trunc(numeroFinito(amostrasNecessarias, 3))));
  let confirmado = null;
  let candidato = null;
  let contagem = 0;
  return {
    registrar(valor) {
      const v = Boolean(valor);
      if (confirmado === null) {
        confirmado = v;
        candidato = v;
        contagem = n;
        return confirmado;
      }
      if (v === confirmado) {
        candidato = v;
        contagem = n;
        return confirmado;
      }
      if (v === candidato) contagem += 1;
      else {
        candidato = v;
        contagem = 1;
      }
      if (contagem >= n) confirmado = candidato;
      return confirmado;
    },
    estado() {
      return confirmado;
    },
  };
}

/** Leitura analogica do sensor capacitivo contra limiar calibrado. */
export function aguaPorLeituraAnalogica(leitura, limiar) {
  if (typeof leitura !== "number" || typeof limiar !== "number") return null;
  const l = numeroFinito(leitura, Number.NaN);
  const t = numeroFinito(limiar, Number.NaN);
  if (!Number.isFinite(l) || !Number.isFinite(t)) return null;
  const limitado = Math.max(0, Math.min(4095, l));
  const limiarLimitado = Math.max(0, Math.min(4095, t));
  return limitado >= limiarLimitado;
}

export function validarPonto(ponto) {
  const erros = [];
  const nome = typeof ponto?.nome === "string" ? ponto.nome.trim() : "";
  if (nome.length < 2) erros.push("Dê um nome ao ponto (pelo menos 2 letras).");
  if (nome.length > 60) erros.push("Nome do ponto com no máximo 60 caracteres.");
  if (!TIPOS_PONTO.includes(ponto?.tipo)) erros.push("Escolha um tipo de ponto válido.");
  const dias = numeroFinito(ponto?.diasComAgua, Number.NaN);
  if (!Number.isFinite(dias) || dias < 0 || dias > 365) {
    erros.push("Dias com água entre 0 e 365.");
  }
  return { ok: erros.length === 0, erros, nome };
}

export function resumirPontos(pontos) {
  const lista = Array.isArray(pontos) ? pontos : [];
  const resumo = { total: lista.length, seco: 0, aguaNova: 0, atencao: 0, urgente: 0, critico: 0, semLeitura: 0, piorSeveridade: 0 };
  for (const ponto of lista) {
    const c = classificar(ponto);
    if (c.estado === "seco") resumo.seco += 1;
    else if (c.estado === "agua-nova") resumo.aguaNova += 1;
    else if (c.estado === "atencao") resumo.atencao += 1;
    else if (c.estado === "urgente") resumo.urgente += 1;
    else if (c.estado === "critico") resumo.critico += 1;
    else resumo.semLeitura += 1;
    resumo.piorSeveridade = Math.max(resumo.piorSeveridade, c.severidade);
  }
  return resumo;
}

export const METODOS_ELIMINACAO = Object.freeze([
  "esvaziou",
  "escovou",
  "tampou-ou-drenou",
]);

export function validarEliminacao(registro) {
  const erros = [];
  const metodos = Array.isArray(registro?.metodos) ? registro.metodos : [];
  if (metodos.length === 0) erros.push("Marque pelo menos uma ação feita na eliminação.");
  for (const m of metodos) {
    if (!METODOS_ELIMINACAO.includes(m)) erros.push(`Método desconhecido: ${String(m)}`);
  }
  if (!metodos.includes("escovou")) {
    erros.push("Escovar as paredes é obrigatório: ovos ficam aderidos e podem eclodir quando a água volta.");
  }
  const quando = new Date(registro?.quando ?? "");
  if (Number.isNaN(quando.getTime())) erros.push("Data e hora da eliminação inválidas.");
  return { ok: erros.length === 0, erros };
}

function escaparCsv(valor) {
  const texto = String(valor ?? "");
  if (/[",\n;]/.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

export function eliminacoesParaCsv(registros) {
  const linhas = ["quando;ponto;tipo;metodos;dias_com_agua_antes"];
  for (const r of Array.isArray(registros) ? registros : []) {
    linhas.push([
      escaparCsv(r.quando),
      escaparCsv(r.pontoNome),
      escaparCsv(rotuloTipo(r.tipo)),
      escaparCsv((r.metodos ?? []).join("+")),
      escaparCsv(normalizarDias(r.diasComAguaAntes)),
    ].join(";"));
  }
  return linhas.join("\n") + "\n";
}

export function gerarRelatorioTexto(pontos, registros, geradoEmIso) {
  const resumo = resumirPontos(pontos);
  const linhas = [
    "Foco que Avisa - relatório de vistoria",
    `Gerado em: ${geradoEmIso}`,
    `Pontos monitorados: ${resumo.total} (secos ${resumo.seco}, atenção ${resumo.atencao}, urgente ${resumo.urgente}, crítico ${resumo.critico}, sem leitura ${resumo.semLeitura})`,
    "",
    "Pontos:",
  ];
  for (const ponto of Array.isArray(pontos) ? pontos : []) {
    const c = classificar(ponto);
    linhas.push(`- ${ponto.nome} (${rotuloTipo(ponto.tipo)}): ${c.rotulo}; água há ${formatarDias(c.dias)}. ${c.acao}`);
  }
  linhas.push("", `Eliminações registradas: ${(registros ?? []).length}`);
  for (const r of registros ?? []) {
    linhas.push(`- ${r.quando} ${r.pontoNome}: ${(r.metodos ?? []).join(", ")} (água há ${formatarDias(r.diasComAguaAntes)})`);
  }
  linhas.push("", "Simulador sem hardware: os valores acima são os informados na tela, não medição em tempo real.");
  return linhas.join("\n") + "\n";
}

/** Frescor: dado datado vence; vencido nao pode parecer atual. */
export function dadoVencido(validoAteIso, hojeIso) {
  const validade = Date.parse(`${validoAteIso}T23:59:59Z`);
  const hoje = Date.parse(hojeIso);
  if (!Number.isFinite(validade) || !Number.isFinite(hoje)) return true;
  return hoje > validade;
}
