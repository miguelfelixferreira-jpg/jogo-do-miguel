
"use strict";

/* =========================================
   MISSÃO TETRIS: SISTEMA SOLAR
   Autor: Miguel Felix
   Turma: 8º A
========================================= */

const NOME_DO_JOGO = "Missão Tetris: Sistema Solar";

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

let tabuleiro = [];
let fase = 0;
let pontos = 0;
let jogoAtivo = false;
let jogoFinalizado = false;
let planetaAtual = null;
let linhaAtual = 0;
let colunaAtual = 3;
let inicioDoJogo = 0;
let intervalo = null;
let tempoDecorrido = 0;

/* Elementos da página */
const elementoTabuleiro = document.getElementById("board");
const elementoPontuacao = document.getElementById("score");
const elementoFase = document.getElementById("level");
const elementoMensagem = document.getElementById("message");
const elementoPlaneta = document.getElementById("next-piece");
const elementoTempo = document.getElementById("timer");
const botaoIniciar = document.getElementById("start-button");
const botaoReiniciar = document.getElementById("restart-button");

/* Compatibilidade com nomes alternativos de elementos */
const procurarElemento = (...ids) => {
  for (const id of ids) {
    const elemento = document.getElementById(id);
    if (elemento) return elemento;
  }
  return null;
};

const boardElement = elementoTabuleiro || procurarElemento("game-board");
const scoreElement = elementoPontuacao || procurarElemento("points");
const levelElement = elementoFase || procurarElemento("phase");
const messageElement = elementoMensagem || procurarElemento("status");
const nextPieceElement = elementoPlaneta || procurarElemento("planet");
const timerElement = elementoTempo || procurarElemento("time");

/* Cria o tabuleiro vazio */
function criarTabuleiro() {
  tabuleiro = Array.from(
    { length: LINHAS },
    () => Array(COLUNAS).fill(null)
  );
}

/* Atualiza os textos da tela */
function atualizarInformacoes() {
  if (scoreElement) {
    scoreElement.textContent = pontos;
  }

  if (levelElement) {
    levelElement.textContent = `${Math.min(fase + 1, 8)}/8`;
  }

  if (nextPieceElement) {
    nextPieceElement.textContent = planetaAtual
      ? planetaAtual.nome
      : "Concluído";
  }

  if (timerElement) {
    timerElement.textContent = formatarTempo(tempoDecorrido);
  }
}

/* Formata o tempo */
function formatarTempo(milissegundos) {
  const segundos = Math.floor(milissegundos / 1000);
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;

  return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

/* Desenha o tabuleiro */
function desenharTabuleiro() {
  if (!boardElement) return;

  boardElement.innerHTML = "";
  boardElement.style.display = "grid";
  boardElement.style.gridTemplateColumns = `repeat(${COLUNAS}, minmax(0, 1fr))`;
  boardElement.style.gap = "4px";

  for (let linha = 0; linha < LINHAS; linha++) {
    for (let coluna = 0; coluna < COLUNAS; coluna++) {
      const celula = document.createElement("div");
      celula.className = "cell";
      celula.style.aspectRatio = "1";
      celula.style.borderRadius = "6px";
      celula.style.background = "rgba(255,255,255,0.08)";
      celula.style.border = "1px solid rgba(255,255,255,0.12)";

      const planeta = tabuleiro[linha][coluna];

      if (planeta) {
        celula.style.background = planeta.cor;
        celula.style.border = "2px solid rgba(255,255,255,0.65)";
        celula.title = planeta.nome;
        celula.textContent = planeta.simbolo || "●";
        celula.style.display = "flex";
        celula.style.alignItems = "center";
        celula.style.justifyContent = "center";
        celula.style.color = "#fff";
        celula.style.fontSize = "clamp(12px, 3vw, 22px)";
      }

      if (
        jogoAtivo &&
        planetaAtual &&
        linha === linhaAtual &&
        coluna === colunaAtual
      ) {
        celula.style.background = planetaAtual.cor;
        celula.style.boxShadow = "0 0 12px rgba(255,255,255,0.8)";
        celula.style.border = "2px solid white";
        celula.textContent = "●";
        celula.title = planetaAtual.nome;
      }

      boardElement.appendChild(celula);
    }
  }
}

/* Mostra uma mensagem */
function mostrarMensagem(texto) {
  if (messageElement) {
    messageElement.textContent = texto;
  }
}

/* Sorteia e prepara o planeta da fase */
function prepararPlaneta() {
  if (fase >= PLANETAS.length) {
    vencerJogo();
    return;
  }

  planetaAtual = PLANETAS[fase];
  linhaAtual = 0;
  colunaAtual = 3;

  atualizarInformacoes();
  desenharTabuleiro();
}

/* Verifica se o movimento é possível */
function movimentoValido(novaLinha, novaColuna) {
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

/* Move o planeta */
function moverPlaneta(direcao) {
  if (!jogoAtivo || !planetaAtual) return;

  const novaColuna = colunaAtual + direcao;

  if (movimentoValido(linhaAtual, novaColuna)) {
    colunaAtual = novaColuna;
    desenharTabuleiro();
  }
}

/* Faz o planeta descer */
function descerPlaneta() {
  if (!jogoAtivo || !planetaAtual) return;

  if (movimentoValido(linhaAtual + 1, colunaAtual)) {
    linhaAtual++;
    desenharTabuleiro();
  } else {
    fixarPlaneta();
  }
}

/* Fixa o planeta no tabuleiro */
function fixarPlaneta() {
  if (!planetaAtual || !jogoAtivo) return;

  if (colunaAtual === planetaAtual.coluna) {
    pontos += PONTOS_POR_PLANETA;

    tabuleiro[linhaAtual][colunaAtual] = {
      nome: planetaAtual.nome,
      cor: planetaAtual.cor,
      simbolo: "●"
    };

    mostrarMensagem(`Muito bem! ${planetaAtual.nome} está na posição correta!`);
    fase++;

    atualizarInformacoes();
    desenharTabuleiro();

    if (fase >= PLANETAS.length) {
      vencerJogo();
    } else {
      prepararPlaneta();
    }
  } else {
    mostrarMensagem(
      `Ops! ${planetaAtual.nome} não está na posição correta. Tente novamente.`
    );

    /* O planeta incorreto não ocupa o tabuleiro */
    linhaAtual = 0;
    colunaAtual = 3;

    if (tabuleiro[0][3] !== null) {
      terminarJogo();
      return;
    }

    desenharTabuleiro();
  }
}

/* Atualiza o cronômetro */
function atualizarTempo() {
  if (!jogoAtivo) return;

  tempoDecorrido = Date.now() - inicioDoJogo;
  atualizarInformacoes();
}

/* Inicia o jogo */
function iniciarJogo() {
  pararIntervalo();

  criarTabuleiro();
  fase = 0;
  pontos = 0;
  tempoDecorrido = 0;
  jogoAtivo = true;
  jogoFinalizado = false;
  inicioDoJogo = Date.now();

  mostrarMensagem("Use as setas para colocar os planetas nas colunas corretas!");
  prepararPlaneta();

  intervalo = setInterval(() => {
    descerPlaneta();
    atualizarTempo();
  }, 900);

  if (botaoIniciar) {
    botaoIniciar.textContent = "Jogo em andamento";
    botaoIniciar.disabled = true;
  }

  atualizarInformacoes();
}

/* Para o movimento automático */
function pararIntervalo() {
  if (intervalo) {
    clearInterval(intervalo);
    intervalo = null;
  }
}

/* Envia o resultado ao portal */
function enviarResultado() {
  const tempoMs = tempoDecorrido;

  window.parent.postMessage({
    type: "vrgame:finish",
    score: pontos,
    maxScore: PLANETAS.length * PONTOS_POR_PLANETA,
    timeMs: tempoMs,
    detail: {
      jogo: NOME_DO_JOGO,
      fase: fase,
      planetasCorretos: fase
    }
  }, "*");
}

/* Finaliza com vitória */
function vencerJogo() {
  if (jogoFinalizado) return;

  jogoAtivo = false;
  jogoFinalizado = true;
  pararIntervalo();

  tempoDecorrido = Date.now() - inicioDoJogo;
  planetaAtual = null;

  mostrarMensagem(
    `Parabéns! Você completou o Sistema Solar! Pontuação: ${pontos} pontos.`
  );

  if (botaoIniciar) {
    botaoIniciar.textContent = "Jogar novamente";
    botaoIniciar.disabled = false;
  }

  atualizarInformacoes();
  desenharTabuleiro();
  enviarResultado();
}

/* Finaliza com derrota */
function terminarJogo() {
  if (jogoFinalizado) return;

  jogoAtivo = false;
  jogoFinalizado = true;
  pararIntervalo();

  tempoDecorrido = Date.now() - inicioDoJogo;

  mostrarMensagem(
    `Fim de jogo! Você fez ${pontos} pontos. Tente novamente!`
  );

  if (botaoIniciar) {
    botaoIniciar.textContent = "Tentar novamente";
    botaoIniciar.disabled = false;
  }

  atualizarInformacoes();
  enviarResultado();
}

/* Reinicia o jogo */
function reiniciarJogo() {
  iniciarJogo();
}

/* Controles pelo teclado */
document.addEventListener("keydown", (evento) => {
  if (!jogoAtivo) return;

  if (
    ["ArrowLeft", "ArrowRight", "ArrowDown", " "].includes(evento.key)
  ) {
    evento.preventDefault();
  }

  switch (evento.key) {
    case "ArrowLeft":
      moverPlaneta(-1);
      break;

    case "ArrowRight":
      moverPlaneta(1);
      break;

    case "ArrowDown":
      descerPlaneta();
      break;

    case " ":
      while (
        jogoAtivo &&
        movimentoValido(linhaAtual + 1, colunaAtual)
      ) {
        linhaAtual++;
      }
      fixarPlaneta();
      break;
  }
});

/* Controles por botões */
function conectarBotao(id, acao) {
  const botao = document.getElementById(id);
  if (botao) {
    botao.addEventListener("click", acao);
  }
}

conectarBotao("left-button", () => moverPlaneta(-1));
conectarBotao("right-button", () => moverPlaneta(1));
conectarBotao("down-button", descerPlaneta);
conectarBotao("drop-button", () => {
  if (!jogoAtivo) return;

  while (
    movimentoValido(linhaAtual + 1, colunaAtual)
  ) {
    linhaAtual++;
  }

  fixarPlaneta();
});

if (botaoIniciar) {
  botaoIniciar.addEventListener("click", iniciarJogo);
}

if (botaoReiniciar) {
  botaoReiniciar.addEventListener("click", reiniciarJogo);
}

/* Recebe comandos do portal */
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

/* Avisa o portal que o jogo está pronto */
window.parent.postMessage({
  type: "vrgame:ready"
}, "*");

/* Avisa o portal quando a altura da página mudar */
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
} else {
  window.addEventListener("resize", enviarAltura);
}

window.addEventListener("load", enviarAltura);

/* Estado inicial */
criarTabuleiro();
desenharTabuleiro();
atualizarInformacoes();
mostrarMensagem("Clique em Iniciar para começar sua missão espacial!");

