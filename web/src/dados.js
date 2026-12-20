// Dados datados com fonte. Sem fingir tempo real: cada fato carrega
// fonte, data e validade. scripts/frescor-dados.py reprova o CI
// quando a validade vence, para o texto ser atualizado ou retirado.
export const CONTEXTO_GOIAS = Object.freeze({
  titulo: "Goiás entrou em fase de alerta para dengue",
  fonte: "Agência Goiás / Secretaria de Estado da Saúde de Goiás (SES-GO)",
  dataPublicacao: "2026-12-17",
  validoAte: "2027-01-31",
  url: "https://agencia.go.gov.br/saude-reforca-combate-a-dengue-apos-estado-entrar-em-fase-de-alerta/",
  fatos: Object.freeze([
    "Quatro semanas seguidas com registros acima do esperado (semanas epidemiológicas 45 a 48 de 2026).",
    "18.792 registros nessas quatro semanas, contra 6.466 no mesmo período de 2025: alta de 190,6%.",
    "Sorotipo 3 em mais de 59% das amostras positivas analisadas pela vigilância laboratorial.",
    "Mobilização reforçada dos 246 municípios goianos; o estado não estava em situação de emergência.",
  ]),
});

export const CICLO_MOSQUITO = Object.freeze({
  fonte: "Ministério da Saúde (ciclo de 5 a 10 dias) e Fiocruz (7 a 10 dias em condições favoráveis)",
  dataConferencia: "2026-12-20",
  validoAte: "2027-06-30",
  urlMinisterio: "https://www.gov.br/saude/pt-br/assuntos/noticias/2016/fevereiro/ministerio-da-saude-orienta-folioes-a-realizarem-vistorias-em-suas-casas-neste-carnaval",
  urlFiocruz: "https://fiocruz.br/en/taxonomia-geral-05-doencas/dengue",
  texto:
    "Do ovo ao mosquito adulto pode levar de 5 a 10 dias. Por isso este projeto avisa com 1 dia de água parada, cobra com 3 e trata 5 dias como crítico, antes de a janela se fechar. Ovos aderidos às paredes podem sobreviver sem água e eclodir quando ela volta: esvaziar sem escovar não resolve.",
});

export const CENARIOS = Object.freeze([
  { id: "seco", nome: "Quintal seco", aguaPresente: false, diasComAgua: 0, leituraOk: true },
  { id: "chuva-ontem", nome: "Choveu ontem", aguaPresente: true, diasComAgua: 1, leituraOk: true },
  { id: "tres-dias", nome: "Três dias esquecido", aguaPresente: true, diasComAgua: 3, leituraOk: true },
  { id: "seis-dias", nome: "Seis dias: janela aberta", aguaPresente: true, diasComAgua: 6, leituraOk: true },
  { id: "sem-leitura", nome: "Sensor sem leitura", aguaPresente: true, diasComAgua: 2, leituraOk: false },
]);
