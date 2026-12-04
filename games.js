
/* ==========================================
   MISSÃO TETRIS: SISTEMA SOLAR
   Programação principal do jogo
   Autor: Miguel Felix - 8º A
========================================== */

// Lista dos planetas na ordem correta a partir do Sol.
const planetas = [
  { nome: "Mercúrio", emoji: "☄️", cor: "#a9a9a9" },
  { nome: "Vênus", emoji: "🟡", cor: "#d6a64b" },
  { nome: "Terra", emoji: "🌎", cor: "#3185db" },
  { nome: "Marte", emoji: "🔴", cor: "#d45b43" },
  { nome: "Júpiter", emoji: "🟠", cor: "#c78b5b" },
  { nome: "Saturno", emoji: "🪐", cor: "#d6b86d" },
  { nome: "Urano", emoji: "🔵", cor: "#63cbd1" },
  { nome: "Netuno", emoji: "🔷", cor: "#4564df" }
];

// Tamanho do tabuleiro.
const linhas = 8;
const colunas = 8;

// Elementos da página.
const tabuleiro = document.getElementById("tabuleiro");
const pontosElemento = document.getElementById("pontos");
const faseElemento = document.getElementById("fase");
const planetaAtualElemento = document.getElementById("planeta-atual");
const pecaAtualElemento = document.getElementById("peca-atual");
const mensagemElemento = document.getElementById("mensagem");
const statusElemento = document.getElementById("status");
const telaFinal = document.getElementById("tela-final");
const tituloFinal = document.getElementById("titulo-final");
const textoFinal = document.getElementById("texto-final");

// Estado do jogo.
let mapa = [];
let faseAtual = 0;
let pontos = 0;
let linhaPeca = 0;
let colunaPeca = 3;
let intervalo = null;
let jogoAtivo = true;
let inicioTempo = Date.now();
let terminou = false;

// Máximo de pontos possíveis.
const pontuacaoMaxima = 800;

// Cria um tabuleiro vazio.
function criarMapa() {
  mapa = [];

  for (let linha = 0; linha < linhas; linha++) {
    const novaLinha = [];

    for (let coluna = 0; coluna < colunas; coluna++) {
      novaLinha.push(null);
    }

    mapa.push(novaLinha);
  }
}

// Mostra o tabuleiro na tela.
function desenharTabuleiro() {
  tabuleiro.innerHTML = "";

  for (let linha = 0; linha < linhas; linha++) {
    for (let coluna = 0; coluna < colunas; coluna++) {
      const celula = document.createElement("div");

      celula.className = "celula";
      celula.setAttribute("role", "gridcell");

      const planetaGuardado = mapa[linha][coluna];

      if (planetaGuardado !== null) {
        celula.classList.add("ocupada");
        celula.style.backgroundColor = planetaGuardado.cor;
        celula.textContent = planetaGuardado.nome.substring(0, 3);
        celula.setAttribute(
          "aria-label",
          planetaGuardado.nome
        );
      }

      // Mostra a peça que está caindo.
      if (
        jogoAtivo &&
        linha === linhaPeca &&
        coluna === colunaPeca
      ) {
        const planeta = planetas[faseAtual];

        celula.classList.add("peca");
        celula.style.backgroundColor = planeta.cor;
        celula.textContent = planeta.emoji;
        celula.setAttribute(
          "aria-label",
          "Peça atual: " + planeta.nome
        );
      }

      tabuleiro.appendChild(celula);
    }
  }
}

// Atualiza as informações na tela.
function atualizarInformacoes() {
  pontosElemento.textContent = pontos;
  faseElemento.textContent = Math.min(faseAtual + 1, 8) + " / 8";

  if (faseAtual < planetas.length) {
    planetaAtualElemento.textContent = planetas[faseAtual].nome;
    pecaAtualElemento.textContent =
      planetas[faseAtual].emoji + " " + planetas[faseAtual].nome;
  } else {
    planetaAtualElemento.textContent = "Concluído!";
    pecaAtualElemento.textContent = "🏆 Missão concluída";
  }
}

// Mostra uma mensagem ao jogador.
function mostrarMensagem(texto) {
  mensagemElemento.textContent = texto;
}

// Verifica se uma posição está ocupada.
function posicaoOcupada(linha, coluna) {
  if (linha >= linhas || coluna < 0 || coluna >= colunas) {
    return true;
  }

  if (linha < 0) {
    return false;
  }

  return mapa[linha][coluna] !== null;
}

// Move a peça para a esquerda ou para a direita.
function moverPeca(direcao) {
  if (!jogoAtivo) return;

  const novaColuna = colunaPeca + direcao;

  if (!posicaoOcupada(linhaPeca, novaColuna)) {
    colunaPeca = novaColuna;
    desenharTabuleiro();
  }
}

// Faz a peça descer uma posição.
function descerPeca() {
  if (!jogoAtivo) return;

  if (!posicaoOcupada(linhaPeca + 1, colunaPeca)) {
    linhaPeca++;
    desenharTabuleiro();
  } else {
    fixarPeca();
  }
}

// Faz a peça cair até encontrar outra peça.
function soltarPeca() {
  if (!jogoAtivo) return;

  while (!posicaoOcupada(linhaPeca + 1, colunaPeca)) {
    linhaPeca++;
  }

  fixarPeca();
}

// Coloca a peça definitivamente no tabuleiro.
function fixarPeca() {
  if (!jogoAtivo) return;

  const planeta = planetas[faseAtual];

  // Verifica se o planeta foi colocado na coluna correta.
  const colunaCorreta = faseAtual;

  mapa[linhaPeca][colunaPeca] = {
    nome: planeta.nome,
    cor: planeta.cor
  };

  if (colunaPeca === colunaCorreta) {
    // O jogador acertou!
    pontos += 100;

    mostrarMensagem(
      "Muito bem! " + planeta.nome +
      " está na posição correta. É o " +
      (faseAtual + 1) + "º planeta a partir do Sol!"
    );

    faseAtual++;

    if (faseAtual === planetas.length) {
      desenharTabuleiro();
      atualizarInformacoes();
      finalizarJogo(true);
      return;
    }

    // Aumenta um pouco a dificuldade.
    if (intervalo !== null) {
      clearInterval(intervalo);
    }

    criarNovaPeca();

    const velocidade = Math.max(700, 1800 - faseAtual * 120);

    intervalo = setInterval(descerPeca, velocidade);
  } else {
    // O jogador errou.
    mostrarMensagem(
      "Ops! " + planeta.nome +
      " não está na posição correta. Ele deve ficar na coluna " +
      (colunaCorreta + 1) +
      ". Tente novamente!"
    );

    // O jogador pode tentar novamente com o mesmo planeta.
    criarNovaPeca();
  }

  desenharTabuleiro();
  atualizarInformacoes();

  // Verifica se o tabuleiro está cheio.
  verificarDerrota();
}

// Cria a próxima peça.
function criarNovaPeca() {
  linhaPeca = 0;
  colunaPeca = 3;

  // Se a posição inicial estiver ocupada, tenta outra coluna.
  if (posicaoOcupada(linhaPeca, colunaPeca)) {
    let encontrouEspaco = false;

    for (let coluna = 0; coluna < colunas; coluna++) {
      if (!posicaoOcupada(0, coluna)) {
        colunaPeca = coluna;
        encontrouEspaco = true;
        break;
      }
    }

    if (!encontrouEspaco) {
      finalizarJogo(false);
    }
  }

  desenharTabuleiro();
}

// Verifica se ainda existe espaço para jogar.
function verificarDerrota() {
  for (let coluna = 0; coluna < colunas; coluna++) {
    if (mapa[0][coluna] !== null) {
      // O jogador perde quando não há mais espaço no topo.
      finalizarJogo(false);
      return;
    }
  }
}

// Termina a partida.
function finalizarJogo(vitoria) {
  if (terminou) return;

  terminou = true;
  jogoAtivo = false;

  if (intervalo !== null) {
    clearInterval(intervalo);
    intervalo = null;
  }

  const tempoFinal = Date.now() - inicioTempo;

  if (vitoria) {
    tituloFinal.textContent = "🏆 Missão concluída!";
    textoFinal.textContent =
      "Parabéns, astronauta! Você organizou os oito planetas " +
      "na ordem correta e ganhou " + pontos + " pontos!";
    statusElemento.textContent = "Vitória espacial!";
  } else {
    tituloFinal.textContent = "🚀 Fim da missão!";
    textoFinal.textContent =
      "As peças ocuparam o espaço disponível. Você conseguiu " +
      pontos + " pontos. Tente novamente e organize os planetas!";
    statusElemento.textContent = "Missão encerrada!";
  }

  telaFinal.hidden = false;
  desenharTabuleiro();

  // Avisa o portal que a partida terminou.
  window.parent.postMessage({
    type: "vrgame:finish",
    score: pontos,
    maxScore: pontuacaoMaxima,
    timeMs: tempoFinal,
    detail: {
      jogo: "Missão Tetris: Sistema Solar"
    }
  }, "*");
}

// Reinicia toda a partida.
function reiniciarJogo() {
  if (intervalo !== null) {
    clearInterval(intervalo);
  }

  faseAtual = 0;
  pontos = 0;
  jogoAtivo = true;
  terminou = false;
  inicioTempo = Date.now();

  linhaPeca = 0;
  colunaPeca = 3;

  telaFinal.hidden = true;

  criarMapa();
  atualizarInformacoes();

  mostrarMensagem(
    "Nova missão iniciada! Coloque Mercúrio na primeira coluna."
  );

  statusElemento.textContent = "Missão em andamento";

  desenharTabuleiro();

  intervalo = setInterval(descerPeca, 1800);
}

// Controles dos botões.
document.getElementById("esquerda").addEventListener("click", function () {
  moverPeca(-1);
});

document.getElementById("direita").addEventListener("click", function () {
  moverPeca(1);
});

document.getElementById("baixo").addEventListener("click", function () {
  descerPeca();
});

document.getElementById("soltar").addEventListener("click", function () {
  soltarPeca();
});

document.getElementById("reiniciar").addEventListener("click", function () {
  reiniciarJogo();
});

// Controles pelo teclado.
document.addEventListener("keydown", function (evento) {
  if (!jogoAtivo) return;

  if (
    evento.key === "ArrowLeft" ||
    evento.key === "ArrowRight" ||
    evento.key === "ArrowDown" ||
    evento.key === " "
  ) {
    evento.preventDefault();
  }

  switch (evento.key) {
    case "ArrowLeft":
      moverPeca(-1);
      break;

    case "ArrowRight":
      moverPeca(1);
      break;

    case "ArrowDown":
      descerPeca();
      break;

    case " ":
      soltarPeca();
      break;
  }
});

// Alterna entre tema claro e escuro.
document.getElementById("tema").addEventListener("click", function () {
  document.body.classList.toggle("tema-claro");

  const temaClaro = document.body.classList.contains("tema-claro");

  this.textContent = temaClaro ? "🌙 Tema" : "☀️ Tema";
});

// Recebe mensagens enviadas pelo portal.
window.addEventListener("message", function (evento) {
  const dados = evento.data;

  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const tema = dados.theme;

    if (tema === "light" || tema === "claro") {
      document.body.classList.add("tema-claro");
    } else if (tema === "dark" || tema === "escuro") {
      document.body.classList.remove("tema-claro");
    }

    document.getElementById("tema").textContent =
      document.body.classList.contains("tema-claro")
        ? "🌙 Tema"
        : "☀️ Tema";
  }

  if (dados.type === "vrgame:fullscreen") {
    document.body.classList.toggle("modo-tela-cheia", dados.enabled !== false);
    enviarAltura();
  }
});

// Avisa o portal quando a altura da página mudar.
function enviarAltura() {
  window.parent.postMessage({
    type: "vrgame:resize",
    height: document.documentElement.scrollHeight
  }, "*");
}

// Observa mudanças no tamanho da tela.
if (typeof ResizeObserver !== "undefined") {
  const observador = new ResizeObserver(enviarAltura);
  observador.observe(document.body);
}

window.addEventListener("resize", enviarAltura);

// Avisa ao portal que o jogo está pronto.
window.parent.postMessage({
  type: "vrgame:ready"
}, "*");

// Inicia o jogo.
criarMapa();
atualizarInformacoes();
desenharTabuleiro();

mostrarMensagem(
  "Bem-vindo à missão! Mova Mercúrio para a primeira coluna e solte a peça."
);

intervalo = setInterval(descerPeca, 1800);

enviarAltura();
