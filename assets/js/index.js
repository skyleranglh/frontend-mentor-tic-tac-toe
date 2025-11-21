const xMark = `
  <svg
    class="x-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
  >
    <path
      d="M15.002 1.147 32 18.145 48.998 1.147a3 3 0 0 1 4.243 0l9.612 9.612a3 3 0 0 1 0 4.243L45.855 32l16.998 16.998a3 3 0 0 1 0 4.243l-9.612 9.612a3 3 0 0 1-4.243 0L32 45.855 15.002 62.853a3 3 0 0 1-4.243 0L1.147 53.24a3 3 0 0 1 0-4.243L18.145 32 1.147 15.002a3 3 0 0 1 0-4.243l9.612-9.612a3 3 0 0 1 4.243 0Z"
      fill="currentColor"
      fill-rule="evenodd"
    />
  </svg>
`;
const oMark = `
  <svg
    class="o-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
  >
    <path
      d="M32 0c17.673 0 32 14.327 32 32 0 17.673-14.327 32-32 32C14.327 64 0 49.673 0 32 0 14.327 14.327 0 32 0Zm0 18.963c-7.2 0-13.037 5.837-13.037 13.037 0 7.2 5.837 13.037 13.037 13.037 7.2 0 13.037-5.837 13.037-13.037 0-7.2-5.837-13.037-13.037-13.037Z"
      fill="currentColor"
    />
  </svg>
`;

class Game {
  constructor(mode, playerMark) {
    this.board = Array(9).fill(null);
    this.mode = mode;
    this.playerMark = playerMark;
    this.opponentMark = playerMark === "X" ? "O" : "X";
    this.currentPlayer = "X";
    this.winner = null;
    this.isGameOver = false;
    this.playerScore = 0;
    this.opponentScore = 0;
    this.ties = 0;
    this.isCpuThinking = false;

    this.tiles = document.querySelectorAll(".cell");

    this.elements = {
      startMenu: document.querySelector(".start-menu"),
      gameBoard: document.querySelector(".game-board"),
      modal: document.querySelector(".game-modal"),
      overlay: document.querySelector(".overlay"),
      playerTurn: document.querySelector(".player-turn"),
    };

    this.scoreElements = {
      yourLabel: document.querySelector(".your-score .your-score-label"),
      yourValue: document.querySelector(".your-score .your-score-value"),
      opponentLabel: document.querySelector(
        ".opponent-score .opponent-score-label"
      ),
      opponentValue: document.querySelector(
        ".opponent-score .opponent-score-value"
      ),
      tiesValue: document.querySelector(".ties .ties-value"),
    };
  }

  static WIN_PATTERNS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  start() {
    this.generateBoard();
  }

  resetGameState() {
    this.playerScore = 0;
    this.opponentScore = 0;
    this.ties = 0;
    this.resetRoundState();
  }

  resetRoundState() {
    this.board = Array(9).fill(null);
    this.currentPlayer = "X";
    this.isGameOver = false;
    this.winner = null;
    this.isCpuThinking = false;
  }

  returnToStartMenu() {
    this.clearBoardUI();
    this.updateScoreDisplay();
    this.hideBoard();
    this.showStartMenu();
    document.body.classList.remove("game-started");
  }

  restart() {
    this.resetGameState();
    this.returnToStartMenu();
  }

  nextRound() {
    this.resetRoundState();
    this.clearBoardUI();
    this.displayCurrentPlayer();
    this.rebuildTiles();

    if (this.shouldCpuPlay()) this.cpuPlay();
  }

  clearBoardUI() {
    this.tiles.forEach((tile) => {
      tile.innerHTML = "";
      tile.classList.remove("x-scored", "o-scored");

      tile.dataset.currentMark =
        this.mode === "CPU" ? this.playerMark : this.currentPlayer;
    });
  }

  rebuildTiles() {
    const oldTiles = Array.from(this.tiles);

    oldTiles.forEach((tile, index) => {
      const newTile = tile.cloneNode(true);
      tile.parentNode.replaceChild(newTile, tile);
      newTile.dataset.currentMark =
        this.mode === "CPU" ? this.playerMark : this.currentPlayer;

      newTile.addEventListener("click", () => {
        this.addMarkToTile(index);
      });
    });

    this.tiles = document.querySelectorAll(".cell");
  }

  showStartMenu() {
    this.elements.startMenu?.classList.remove("hidden");
  }

  hideStartMenu() {
    this.elements.startMenu?.classList.add("hidden");
  }

  showBoard() {
    this.elements.gameBoard?.classList.remove("hidden");
  }

  hideBoard() {
    this.elements.gameBoard?.classList.add("hidden");
  }

  toggleModal(mode = "game over") {
    const modalElements = this.getModalElements();
    const config = this.getModalConfig(mode);

    this.setupModalContent(modalElements, config);
    this.setupModalButtons(modalElements, config);
    this.showModal(modalElements);
  }

  getModalElements() {
    const modal = this.elements.modal;
    const modalButtons = modal.querySelectorAll(".button");

    return {
      modal: this.elements.modal,
      title: modal.querySelector(".modal-title"),
      label: modal.querySelector(".modal-label"),
      leftButton: modalButtons[0],
      rightButton: modalButtons[1],
      overlay: this.elements.overlay,
    };
  }

  getModalConfig(mode) {
    const configs = {
      "game over": {
        label:
          this.mode === "CPU"
            ? this.winner === this.playerMark
              ? "You Won!"
              : "Oh no, you lost..."
            : this.winner === "X"
            ? "Player 1 Wins!"
            : "Player 2 Wins!",
        title: this.winner === "X" ? xMark : oMark,
        titleSuffix: " takes the round",
        titleClass: this.winner === "X" ? "x-winner" : "o-winner",
        leftButton: {
          text: "Quit",
          class: "reset",
          action: () => this.handleQuit(),
        },
        rightButton: {
          text: "Next Round",
          class: "next-round",
          action: () => this.handleNextRound(),
        },
      },
      tie: {
        label: "",
        title: "Round Tied",
        titleClass: "",
        leftButton: {
          text: "Quit",
          class: "reset",
          action: () => this.handleQuit(),
        },
        rightButton: {
          text: "Next Round",
          class: "next-round",
          action: () => this.handleNextRound(),
        },
      },
      restart: {
        label: "",
        title: "Restart Game?",
        titleClass: "",
        leftButton: {
          text: "No, cancel",
          class: "reset cancel fluid",
          action: () => this.closeModal(),
        },
        rightButton: {
          text: "Yes, restart",
          class: "primary restart",
          action: () => this.handleRestart(),
        },
      },
    };

    return configs[mode];
  }

  setupModalContent(elements, config) {
    elements.label.textContent = config.label;

    elements.title.classList.remove("x-winner", "o-winner");

    if (config.titleClass) {
      elements.title.classList.add(config.titleClass);
    }

    if (config.title.includes("<svg")) {
      elements.title.innerHTML = config.title + (config.titleSuffix || "");
      const svg = elements.title.querySelector("svg");
      if (svg) {
        this.addIconClass(svg, isTabletOrDesktop.matches ? "xl" : "m");
      }
    } else {
      elements.title.textContent = config.title;
    }
  }

  setupModalButtons(elements, config) {
    const newLeft = elements.leftButton.cloneNode(true);
    const newRight = elements.rightButton.cloneNode(true);

    elements.leftButton.parentNode.replaceChild(newLeft, elements.leftButton);
    elements.rightButton.parentNode.replaceChild(
      newRight,
      elements.rightButton
    );

    newLeft.className = `button secondary ${config.leftButton.class}`;
    newRight.className = `button primary ${config.rightButton.class}`;

    newLeft.textContent = config.leftButton.text;
    newRight.textContent = config.rightButton.text;

    newLeft.addEventListener("click", config.leftButton.action);
    newRight.addEventListener("click", config.rightButton.action);
  }

  showModal(elements) {
    elements.modal.classList.remove("hidden");
    elements.overlay.classList.remove("hidden");
  }

  closeModal() {
    this.elements.modal?.classList.add("hidden");
    this.elements.overlay?.classList.add("hidden");
  }

  handleQuit() {
    this.restart();
    this.closeModal();
  }

  handleNextRound() {
    this.nextRound();
    this.closeModal();
  }

  handleRestart() {
    this.restart();
    this.closeModal();
  }

  displayCurrentPlayer() {
    const playerTurnMark = this.elements.playerTurn?.querySelector(".mark");
    if (!playerTurnMark) return;

    playerTurnMark.innerHTML = this.currentPlayer === "X" ? xMark : oMark;

    const svg = playerTurnMark.querySelector("svg");
    if (svg) {
      this.addIconClass(svg, isTabletOrDesktop.matches ? "s" : "xs");
    }
  }

  updateScoreDisplay() {
    let leftLabel = "";
    let leftScore = "";
    let rightLabel = "";
    let rightScore = "";

    const playerIsX = this.playerMark === "X";

    if (this.mode === "CPU") {
      leftLabel = playerIsX ? "X (YOU)" : "X (CPU)";
      leftScore = playerIsX ? this.playerScore : this.opponentScore;

      rightLabel = playerIsX ? "O (CPU)" : "O (YOU)";
      rightScore = playerIsX ? this.opponentScore : this.playerScore;
    } else {
      leftLabel = "X (P1)";
      leftScore = playerIsX ? this.playerScore : this.opponentScore;

      rightLabel = "O (P2)";
      rightScore = playerIsX ? this.opponentScore : this.playerScore;
    }

    if (this.scoreElements.yourLabel) {
      this.scoreElements.yourLabel.textContent = leftLabel;
    }
    if (this.scoreElements.yourValue) {
      this.scoreElements.yourValue.textContent = leftScore;
    }

    if (this.scoreElements.opponentLabel) {
      this.scoreElements.opponentLabel.textContent = rightLabel;
    }
    if (this.scoreElements.opponentValue) {
      this.scoreElements.opponentValue.textContent = rightScore;
    }

    if (this.scoreElements.tiesValue) {
      this.scoreElements.tiesValue.textContent = this.ties;
    }
  }

  updateCurrentPlayer() {
    this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
    this.displayCurrentPlayer();

    this.tiles.forEach((tile) => {
      if (this.mode === "CPU") {
        tile.dataset.currentMark = this.playerMark;
      } else {
        tile.dataset.currentMark = this.currentPlayer;
      }
    });
  }

  addMarkToTile(index) {
    if (this.isCpuThinking || this.isGameOver || this.board[index] !== null)
      return;

    const mark = this.currentPlayer;
    this.board[index] = mark;

    const currentTile = this.tiles[index];
    currentTile.innerHTML = mark === "X" ? xMark : oMark;

    this.addIconClass(
      currentTile.querySelector("svg"),
      isTabletOrDesktop.matches ? "xl" : "l"
    );
    this.checkWinCondition();

    if (!this.isGameOver) {
      this.updateCurrentPlayer();

      if (this.shouldCpuPlay()) this.cpuPlay();
    }
  }

  addIconClass(svgElement, size) {
    if (!svgElement) return;

    svgElement.classList.remove("xs", "s", "m", "l", "xl");
    svgElement.classList.add(size);
  }

  cpuPlay() {
    if (this.isGameOver) return;

    this.isCpuThinking = true;

    const availableIndices = this.board
      .map((cell, index) => (cell === null ? index : null))
      .filter((index) => index !== null);

    if (availableIndices.length === 0) {
      this.isCpuThinking = false;
      return;
    }

    const randomIndex =
      availableIndices[Math.floor(Math.random() * availableIndices.length)];

    setTimeout(() => {
      this.isCpuThinking = false;
      this.addMarkToTile(randomIndex);
    }, 500);
  }

  checkWinCondition() {
    const winningPattern = this.findWinningPattern();

    if (winningPattern) {
      this.handleWin(winningPattern);
      return;
    }

    if (this.isBoardFull()) this.handleTie();
  }

  findWinningPattern() {
    return Game.WIN_PATTERNS.find(
      ([a, b, c]) =>
        this.board[a] !== null &&
        this.board[a] === this.board[b] &&
        this.board[b] === this.board[c]
    );
  }

  isBoardFull() {
    return this.board.every((cell) => cell !== null);
  }

  handleWin(pattern) {
    const [a, b, c] = pattern;
    this.isGameOver = true;
    this.winner = this.board[a];

    this.highlightWinningTiles([a, b, c]);
    this.updateWinnerScore();
    this.toggleModal();
  }

  highlightWinningTiles(indices) {
    const winClass = this.winner === "X" ? "x-scored" : "o-scored";
    indices.forEach((index) => {
      this.tiles[index].classList.add(winClass);
    });
  }

  updateWinnerScore() {
    if (this.winner === this.playerMark) {
      this.playerScore++;
    } else {
      this.opponentScore++;
    }
    this.updateScoreDisplay();
  }

  handleTie() {
    this.isGameOver = true;
    this.ties++;
    this.updateScoreDisplay();
    this.toggleModal("tie");
  }

  generateBoard() {
    this.setupUI();
    this.rebuildTiles();

    if (this.shouldCpuPlay()) this.cpuPlay();
  }

  setupUI() {
    this.hideStartMenu();
    this.showBoard();
    this.updateScoreDisplay();
    this.displayCurrentPlayer();
    document.body.classList.add("game-started");
  }

  shouldCpuPlay() {
    return this.mode === "CPU" && this.currentPlayer === this.opponentMark;
  }
}

const isTabletOrDesktop = window.matchMedia("(min-width: 540px)");

const elements = {
  markSelector: document.querySelector(".pick-mark"),
  cpuModeButton: document.getElementById("mode-cpu"),
  playerModeButton: document.getElementById("mode-player"),
  playerTurn: document.querySelector(".player-turn"),
  resetButton: document.querySelector(".game-board-header .button.reset"),
};

const pickButtons =
  elements.markSelector?.querySelectorAll(".button.pick") || [];

let tiles = document.querySelectorAll(".cell");
let selectedMark = "X";
let game = null;

const handleMarkSelection = (button) => {
  pickButtons.forEach((pickButton) => {
    pickButton.classList.remove("selected");
    pickButton.setAttribute("aria-pressed", "false");
  });

  button.classList.add("selected");
  button.setAttribute("aria-pressed", "true");
  selectedMark = button.dataset.mark.toUpperCase();
};

const startCpuGame = () => {
  game = new Game("CPU", selectedMark);
  game.start();
};

const startPlayerGame = () => {
  game = new Game("Player", selectedMark);
  game.start();
};

const showRestartModal = () => {
  if (game) game.toggleModal("restart");
};

const updateIconSizes = () => {
  if (!game) return;

  const isMobile = !isTabletOrDesktop.matches;

  updateElementIcon(
    elements.resetButton?.querySelector("svg"),
    isMobile ? "xs" : "s"
  );

  updateElementIcon(
    elements.playerTurn?.querySelector(".mark svg"),
    isMobile ? "xs" : "s"
  );

  game.tiles.forEach((tile) => {
    updateElementIcon(tile.querySelector("svg"), isMobile ? "l" : "xl");
  });

  const modal = document.querySelector(".game-modal");
  if (modal && !modal.classList.contains("hidden")) {
    updateElementIcon(
      modal.querySelector(".modal-title svg"),
      isMobile ? "m" : "xl"
    );
  }
};

const updateElementIcon = (iconElement, size) => {
  if (!iconElement) return;

  iconElement.classList.remove("xs", "s", "m", "l", "xl");
  iconElement.classList.add(size);
};

function initializeResetButtonIcon() {
  const resetIcon = elements.resetButton?.querySelector("svg");
  if (resetIcon) {
    resetIcon.classList.add(isTabletOrDesktop.matches ? "s" : "xs");
  }
}

pickButtons.forEach((button) => {
  button.addEventListener("click", () => handleMarkSelection(button));
});

elements.cpuModeButton?.addEventListener("click", startCpuGame);
elements.playerModeButton?.addEventListener("click", startPlayerGame);
elements.resetButton?.addEventListener("click", showRestartModal);

isTabletOrDesktop.addEventListener("change", updateIconSizes);
document.addEventListener("DOMContentLoaded", initializeResetButtonIcon);
