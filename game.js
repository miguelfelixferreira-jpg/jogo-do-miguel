
"use strict";

/* MISSÃO TETRIS: SISTEMA SOLAR
   Miguel Felix - 8º A
*/

const PLANETAS = [
  { nome: "Mercúrio", cor: "#a9a9a9", coluna: 0 },
  { nome: "Vênus", cor: "#e8b45c", coluna: 1 },
  { nome: "Terra", cor: "#3298db", coluna: 2 },
  { nome: "Marte", cor: "#d95b43", coluna: 3 },
  { nome: "Júpiter", cor: "#d9a06b", coluna: 4 },
  { nome: "Saturno", cor: "#e8d18a", coluna: 5 },
  { nome: "Urano", cor: "#75d3d1", coluna: 6 },
  { nome: "Netuno", cor: "#4169e1", coluna: 7 }
];

const LINHAS = 8;
const COLUNAS = 8;
const PONTOS_POR_PLANETA = 100;

const el = (id) => document.getElementById(id);

const tabuleiroHTML = el("tabuleiro");
const pontosHTML = el("pontos");
const faseHTML = el("fase");
const planetaHTML = el("planeta-atual");
const pecaHTML = el("peca-atual");
const statusHTML = el("status");
const mensagemHTML = el("mensagem");
const telaFinal = el("tela-final");
const tituloFinal = el("titulo-final");
const textoFinal = el("texto-final");

let tabuleiro = [];
let fase = 0;
let pontos = 0;
let corretos = 0;
let planetaAtual = null;
let linha = 0;
let coluna = 3;
let ativo = false;
let finalizado = false;
let intervalo = null;
let inicio = 0;
let tempoMs = 0;

function criarTabuleiro() {
  tabuleiro = Array.from(
    { length: LINHAS },
    () => Array(COLUNAS).fill(null)
  );
}

function atualizarPainel() {
  pontosHTML.textContent = pontos;
  faseHTML.textContent = `${Math.min(fase + 1, 8)} / 8`;

  planetaHTML.textContent = planetaAtual
    ? planetaAtual.nome
    : "Concluído";

  pecaHTML.textContent = planetaAtual
    ? `🪐 ${planetaAtual.nome}`
    : "Missão concluída";
}

function mostrarMensagem(texto) {
  mensagemHTML.textContent = texto;
  statusHTML.textContent = texto;
}

function desenharTabuleiro() {
  tabuleiroHTML.innerHTML = "";

  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      const celula = document.createElement("div");
      celula.className = "celula";

      const planeta = tabuleiro[l][c];

      if (planeta) {
        celula.style.background = planeta.cor;
        celula.textContent = "●";
        celula.title = planeta.nome;
      } else if (
        ativo &&
        planetaAtual &&
        l === linha &&
        c === coluna
      ) {
        celula.style.background = planetaAtual.cor;
        celula.textContent = "●";
        celula.title = planetaAtual.nome;
        celula.style.boxShadow = "0 0 12px white";
      }

      tabuleiroHTML.appendChild(celula);
    }
  }
}

function prepararPlaneta() {
  if (fase >= PLANETAS.length) {
    terminarJogo();
    return;
  }

  planetaAtual = PLANETAS[fase];
  linha = 0;
  coluna = 3;

  if (tabuleiro[linha][coluna] !== null) {
    const colunaLivre = encontrarColunaLivre();

    if (colunaLivre === -1) {
      terminarJogo();
      return;
    }

    coluna = colunaLivre;
  }

  atualizarPainel();
  desenharTabuleiro();
}

function encontrarColunaLivre() {
  for (let c = 0; c < COLUNAS; c++) {
    if (tabuleiro[0][c] === null) return c;
  }

  return -1;
}

function movimentoLivre(novaLinha, novaColuna) {
  if (
    novaLinha < 0 ||
    novaLinha >= LINHAS ||
    novaColuna < 0 ||
    novaColuna >= COLUNAS
  ) {
    return false;
  }

  return tabuleiro[novaLinha][novaColuna] === null;
}

function mover(direcao) {
  if (!ativo || finalizado) return;

  const novaColuna = coluna + direcao;

  if (movimentoLivre(linha, novaColuna)) {
    coluna = novaColuna;
    desenharTabuleiro();
  }
}

function descer() {
  if (!ativo || finalizado) return;

  if (movimentoLivre(linha + 1, coluna)) {
    linha++;
    desenharTabuleiro();
  } else {
    fixarPlaneta();
  }
}

function soltar() {
  if (!ativo || finalizado) return;

  while (movimentoLivre(linha + 1, coluna)) {
    linha++;
  }

  fixarPlaneta();
}

function fixarPlaneta() {
  if (!planetaAtual || !ativo) return;

  const acertou = coluna === planetaAtual.coluna;

  tabuleiro[linha][coluna] = {
    nome: planetaAtual.nome,
    cor: planetaAtual.cor
  };

  if (acertou) {
    pontos += PONTOS_POR_PLANETA;
    corretos++;

    mostrarMensagem(
      `Muito bem! ${planetaAtual.nome} está na posição correta! +100 pontos`
    );
  } else {
    mostrarMensagem(
      `Ops! ${planetaAtual.nome} ficou na coluna errada. Continue tentando!`
    );
  }

  fase++;
  atualizarPainel();
  desenharTabuleiro();

  if (tabuleiro[0].some((celula) => celula !== null)) {
    terminarJogo();
    return;
  }

  if (fase >= PLANETAS.length) {
    terminarJogo();
    return;
  }

  prepararPlaneta();
}

function iniciarJogo() {
  clearInterval(intervalo);

  criarTabuleiro();

  fase = 0;
  pontos = 0;
  corretos = 0;
  tempoMs = 0;
  ativo = true;
  finalizado = false;
  inicio = Date.now();

  telaFinal.hidden = true;

  mostrarMensagem(
    "Missão iniciada! Use as setas para organizar os planetas."
  );

  prepararPlaneta();

  intervalo = setInterval(() => {
    if (ativo) descer();
  }, 900);
}

function terminarJogo() {
  if (finalizado) return;

  ativo = false;
  finalizado = true;

  clearInterval(intervalo);

  tempoMs = Date.now() - inicio;

  planetaAtual = null;
  atualizarPainel();
  desenharTabuleiro();

  const venceu = corretos === PLANETAS.length;

  if (venceu) {
    tituloFinal.textContent = "🚀 Missão concluída!";
    textoFinal.textContent =
      `Parabéns! Você organizou os oito planetas e fez ${pontos} pontos!`;
    mostrarMensagem("Você venceu! O Sistema Solar está organizado!");
  } else {
    tituloFinal.textContent = "🌌 Fim da missão!";
    textoFinal.textContent =
      `Você acertou ${corretos} de 8 planetas e fez ${pontos} pontos. Tente novamente!`;
    mostrarMensagem("Sua missão terminou. Tente novamente!");
  }

  telaFinal.hidden = false;

  window.parent.postMessage({
    type: "vrgame:finish",
    score: pontos,
    maxScore: 800,
    timeMs: tempoMs,
    detail: {
      jogo: "Missão Tetris: Sistema Solar",
      planetasCorretos: corretos
    }
  }, "*");
}

/* Botões da página */

el("esquerda").addEventListener("click", () => mover(-1));
el("direita").addEventListener("click", () => mover(1));
el("baixo").addEventListener("click", descer);
el("soltar").addEventListener("click", soltar);
el("reiniciar").addEventListener("click", iniciarJogo);

/* Teclado */

document.addEventListener("keydown", (evento) => {
  if (!ativo) return;

  if (
    ["ArrowLeft", "ArrowRight", "ArrowDown", " "].includes(evento.key)
  ) {
    evento.preventDefault();
  }

  if (evento.key === "ArrowLeft") mover(-1);
  if (evento.key === "ArrowRight") mover(1);
  if (evento.key === "ArrowDown") descer();
  if (evento.key === " ") soltar();
});

/* Tema */

el("tema").addEventListener("click", () => {
  document.body.classList.toggle("tema-claro");
});

/* Comunicação com o portal */

window.addEventListener("message", (evento) => {
  const dados = evento.data;

  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const tema = dados.theme;

    if (tema === "dark" || tema === "light") {
      document.documentElement.dataset.theme = tema;
    }
  }

  if (dados.type === "vrgame:fullscreen") {
    document.body.classList.toggle(
      "vrgame-fullscreen",
      Boolean(dados.active)
    );
  }
});

/* Informa que o jogo está pronto */

window.parent.postMessage({
  type: "vrgame:ready"
}, "*");

/* Informa a altura ao portal */

function enviarAltura() {
  const altura = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight
  );

  window.parent.postMessage({
    type: "vrgame:resize",
    height: altura
  }, "*");
}

if ("ResizeObserver" in window) {
  const observador = new ResizeObserver(enviarAltura);
  observador.observe(document.body);
}

window.addEventListener("load", enviarAltura);
window.addEventListener("resize", enviarAltura);

/* Começa o jogo automaticamente */

criarTabuleiro();
atualizarPainel();
desenharTabuleiro();
iniciarJogo();
