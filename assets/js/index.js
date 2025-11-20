class Game {
  constructor(mode, playerMark) {
    this.board = Array(9).fill(null);
    this.mode = mode;
    this.playerMark = playerMark;
    this.opponentMark =
      this.mode === "CPU"
        ? playerMark === "X"
          ? "O"
          : "X"
        : this.playerMark === "X"
        ? "O"
        : "X";
    this.currentPlayer = "X";
    this.winner = null;
    this.isGameOver = false;
    this.playerScore = 0;
    this.opponentScore = 0;
    this.ties = 0;
  }

  start() {
    this.generateBoard();
  }

  restart() {
    this.isGameOver = false;
    this.winner = null;
    this.playerScore = 0;
    this.opponentScore = 0;
    this.ties = 0;
    this.emptyBoard();
    this.displayYourScore();
    this.displayOpponentScore();
    this.displayTies();
    this.hideBoard();
    this.showStartMenu();

    const body = document.body;
    body.classList.remove("game-started");

    tiles = document.querySelectorAll(".cell");
  }

  nextRound() {
    this.isGameOver = false;
    this.winner = null;
    this.currentPlayer = "X";
    this.emptyBoard();
    this.displayCurrentPlayer();

    if (this.mode === "CPU" && this.currentPlayer === this.opponentMark) {
      this.cpuPlay();
    }
  }

  emptyBoard() {
    this.board = Array(9).fill(null);

    tiles.forEach((tile) => {
      tile.textContent = "";
      tile.classList.remove("x-scored", "o-scored");
    });
  }

  showStartMenu() {
    const startMenu = document.querySelector(".start-menu");
    startMenu.classList.remove("hidden");
  }

  hideStartMenu() {
    const startMenu = document.querySelector(".start-menu");
    startMenu.classList.add("hidden");
  }

  showBoard() {
    const gameBoard = document.querySelector(".game-board");
    gameBoard.classList.remove("hidden");
  }

  hideBoard() {
    const gameBoard = document.querySelector(".game-board");
    gameBoard.classList.add("hidden");
  }

  toggleModal(mode = "game over") {
    const modal = document.querySelector(".game-modal");
    const modalTitle = modal.querySelector(".modal-title");
    const modalLabel = modal.querySelector(".modal-label");
    const leftButton = modal.querySelectorAll(".button")[0];
    const rightButton = modal.querySelectorAll(".button")[1];
    const modalOverlay = document.querySelector(".overlay");

    if (mode === "game over") {
      if (this.mode === "CPU") {
        modalLabel.textContent =
          this.winner === this.playerMark ? "You Won!" : "Oh no, you lost...";
      } else {
        modalLabel.textContent =
          this.winner === "X" ? "Player 1 Wins!" : "Player 2 Wins!";
      }

      modalTitle.classList.add(this.winner === "X" ? "x-winner" : "o-winner");
      modalTitle.innerHTML = this.winner === "X" ? xMark : oMark;
      modalTitle.innerHTML += " takes the round";
      this.addIconClass(
        modalTitle.querySelector("svg"),
        isTabletOrDesktop.matches ? "xl" : "m"
      );

      const newLeftButton = leftButton.cloneNode(true);
      const newRightButton = rightButton.cloneNode(true);
      leftButton.parentNode.replaceChild(newLeftButton, leftButton);
      rightButton.parentNode.replaceChild(newRightButton, rightButton);

      newLeftButton.classList.remove("cancel");
      newRightButton.classList.remove("restart");

      newLeftButton.classList.add("quit");
      newRightButton.classList.add("next-round");

      newLeftButton.textContent = "Quit";
      newRightButton.textContent = "Next Round";

      newLeftButton.addEventListener("click", () => {
        this.restart();
        modalTitle.classList.remove("x-winner", "o-winner");
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });

      newRightButton.addEventListener("click", () => {
        this.nextRound();
        modalTitle.classList.remove("x-winner", "o-winner");
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });
    }

    if (mode === "tie") {
      modalLabel.textContent = "";
      modalTitle.textContent = "Round Tied";

      const newLeftButton = leftButton.cloneNode(true);
      const newRightButton = rightButton.cloneNode(true);
      leftButton.parentNode.replaceChild(newLeftButton, leftButton);
      rightButton.parentNode.replaceChild(newRightButton, rightButton);

      newLeftButton.classList.remove("cancel");
      newRightButton.classList.remove("restart");

      newLeftButton.classList.add("quit");
      newRightButton.classList.add("next-round");

      newLeftButton.textContent = "Quit";
      newRightButton.textContent = "Next Round";

      newLeftButton.addEventListener("click", () => {
        this.restart();
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });

      newRightButton.addEventListener("click", () => {
        this.nextRound();
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });
    }

    if (mode === "restart") {
      modalLabel.textContent = "";
      modalTitle.textContent = "Restart Game?";
      modalTitle.classList.remove("x-winner", "o-winner");

      const newLeftButton = leftButton.cloneNode(true);
      const newRightButton = rightButton.cloneNode(true);
      leftButton.parentNode.replaceChild(newLeftButton, leftButton);
      rightButton.parentNode.replaceChild(newRightButton, rightButton);

      newLeftButton.classList.remove("quit");
      newRightButton.classList.remove("next-round");

      newLeftButton.classList.add("cancel");
      newRightButton.classList.add("restart");

      newLeftButton.textContent = "No, cancel";
      newRightButton.textContent = "Yes, restart";

      newLeftButton.addEventListener("click", () => {
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });

      newRightButton.addEventListener("click", () => {
        this.restart();
        modal.classList.toggle("hidden");
        modalOverlay.classList.toggle("hidden");
      });
    }

    modal.classList.toggle("hidden");
    modalOverlay.classList.toggle("hidden");
  }

  displayCurrentPlayer() {
    const playerTurnMark = playerTurn.querySelector(".mark");
    playerTurnMark.innerHTML = this.currentPlayer === "X" ? xMark : oMark;
    this.addIconClass(
      playerTurnMark.querySelector("svg"),
      isTabletOrDesktop.matches ? "s" : "xs"
    );
  }

  displayYourScore() {
    const yourScore = document.querySelector(".your-score .your-score-label");
    const yourScoreValue = document.querySelector(
      ".your-score .your-score-value"
    );
    yourScore.innerText = this.playerMark + " (YOU)";
    yourScoreValue.innerText = this.playerScore;
  }

  displayOpponentScore() {
    const opponentScore = document.querySelector(
      ".opponent-score .opponent-score-label"
    );
    const opponentScoreValue = document.querySelector(
      ".opponent-score .opponent-score-value"
    );
    opponentScore.innerText = this.opponentMark + " (CPU)";
    opponentScoreValue.innerText = this.opponentScore;
  }

  displayTies() {
    const tiesScore = document.querySelector(".ties .ties-value");
    tiesScore.innerText = this.ties;
  }

  updateCurrentPlayer() {
    this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
    this.displayCurrentPlayer();

    tiles.forEach((tile) => {
      tile.dataset.currentMark = this.currentPlayer;
    });
  }

  addMarkToTile(index, mark) {
    if (this.isGameOver) return;
    if (this.board[index] !== null) return;

    this.board[index] = mark;

    const currentTile = tiles[index];
    currentTile.innerHTML = mark === "X" ? xMark : oMark;

    this.addIconClass(
      currentTile.querySelector("svg"),
      isTabletOrDesktop.matches ? "xl" : "l"
    );
    this.checkWinCondition();

    if (!this.isGameOver) {
      this.updateCurrentPlayer();

      if (this.mode === "CPU" && this.currentPlayer === this.opponentMark) {
        this.cpuPlay();
      }
    }
  }

  addIconClass = (svgElement, size) => {
    svgElement.classList.add(size);
  };

  cpuPlay() {
    if (this.isGameOver) return;

    const availableTiles = [];
    this.board.forEach((tile, index) => {
      if (tile === null) availableTiles.push(index);
    });

    if (availableTiles.length === 0) return;

    const randomIndex =
      availableTiles[Math.floor(Math.random() * availableTiles.length)];

    this.addMarkToTile(randomIndex, this.opponentMark);
  }

  checkWinCondition() {
    const winPatterns = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;

      if (
        this.board[a] !== null &&
        this.board[a] === this.board[b] &&
        this.board[b] === this.board[c]
      ) {
        this.isGameOver = true;
        this.winner = this.board[a];

        tiles[a].classList.add(this.winner === "X" ? "x-scored" : "o-scored");
        tiles[b].classList.add(this.winner === "X" ? "x-scored" : "o-scored");
        tiles[c].classList.add(this.winner === "X" ? "x-scored" : "o-scored");

        if (this.winner === this.playerMark) {
          this.playerScore += 1;
          this.displayYourScore();
        } else {
          this.opponentScore += 1;
          this.displayOpponentScore();
        }
        this.toggleModal();
        return;
      }
    }

    const allFilled = this.board.every((cell) => cell !== null);

    if (allFilled && !this.isGameOver) {
      this.isGameOver = true;
      this.ties += 1;
      this.displayTies();
      this.toggleModal("tie");
    }
  }

  generateBoard() {
    this.hideStartMenu();
    this.showBoard();
    this.displayCurrentPlayer();
    this.displayYourScore();
    this.displayOpponentScore();
    this.displayTies();

    const body = document.body;
    body.classList.add("game-started");

    tiles.forEach((tile, index) => {
      tile.textContent = "";
      const newTile = tile.cloneNode(true);
      tile.parentNode.replaceChild(newTile, tile);

      newTile.dataset.currentMark = this.currentPlayer;

      newTile.addEventListener("click", () => {
        this.addMarkToTile(index, this.currentPlayer);
      });
    });

    tiles = document.querySelectorAll(".cell");

    if (this.mode === "CPU" && this.currentPlayer === this.opponentMark) {
      this.cpuPlay();
    }
  }
}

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

const isTabletOrDesktop = window.matchMedia("(min-width: 540px)");

const markSelector = document.querySelector(".pick-mark");
const pickButtons = markSelector.querySelectorAll(".button.pick");
const cpuModeButton = document.getElementById("mode-cpu");
const playerModeButton = document.getElementById("mode-player");
const playerTurn = document.querySelector(".player-turn");
const restartButton = document.querySelector("button.reset");
const resetButton = document.querySelector(".game-board-header .button.reset");

let tiles = document.querySelectorAll(".cell");
let selectedMark = "O";
let game = null;

pickButtons.forEach((pickButton) => {
  pickButton.addEventListener("click", () => {
    pickButtons.forEach((button) => {
      button.classList.remove("selected");
      button.setAttribute("aria-pressed", "false");
    });

    pickButton.classList.add("selected");
    pickButton.setAttribute("aria-pressed", "true");

    selectedMark = pickButton.dataset.mark.toUpperCase();
  });
});

cpuModeButton.addEventListener("click", () => {
  game = new Game("CPU", selectedMark);
  game.start();
  tiles = document.querySelectorAll(".cell");
});

playerModeButton.addEventListener("click", () => {
  game = new Game("Player", selectedMark);
  game.start();
  tiles = document.querySelectorAll(".cell");
});

restartButton.addEventListener("click", () => {
  if (game) game.toggleModal("restart");
});

isTabletOrDesktop.addEventListener("change", () => {
  if (game) {
    const resetIcon = resetButton.querySelector("svg");
    if (resetIcon) {
      resetIcon.classList.remove("xs", "s", "m", "l", "xl");
      game.addIconClass(resetIcon, isTabletOrDesktop.matches ? "s" : "xs");
    }

    const playerTurnIcon = playerTurn.querySelector(".mark svg");
    if (playerTurnIcon) {
      playerTurnIcon.classList.remove("xs", "s", "m", "l", "xl");
      game.addIconClass(playerTurnIcon, isTabletOrDesktop.matches ? "s" : "xs");
    }

    tiles.forEach((tile) => {
      const tileIcon = tile.querySelector("svg");
      if (tileIcon) {
        tileIcon.classList.remove("xs", "s", "m", "l", "xl");
        game.addIconClass(tileIcon, isTabletOrDesktop.matches ? "xl" : "l");
      }
    });

    const modal = document.querySelector(".game-modal");
    if (modal && !modal.classList.contains("hidden")) {
      const modalIcon = modal.querySelector(".modal-title svg");
      if (modalIcon) {
        modalIcon.classList.remove("xs", "s", "m", "l", "xl");
        game.addIconClass(modalIcon, isTabletOrDesktop.matches ? "xl" : "m");
      }
    }
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const resetIcon = resetButton.querySelector("svg");
  if (resetIcon) {
    resetIcon.classList.add(isTabletOrDesktop.matches ? "s" : "xs");
  }
});
