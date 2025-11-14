class Game {
  constructor(mode, playerMark) {
    this.board = Array(9).fill(null);
    this.playerMark = playerMark;
    this.cpuMark = playerMark === "X" ? "O" : "X";
    this.currentPlayer = "X";
    this.isGameOver = false;
    this.mode = mode;
  }

  start() {
    console.log(`Starting a new game in ${this.mode} mode.`);
    this.generateBoard();
  }

  hideStartMenu() {
    const startMenu = document.querySelector(".start-menu");
    startMenu.innerHTML = "";
    startMenu.classList.remove("start-menu");
  }

  generateBoard() {
    this.hideStartMenu();
  }
}

const markSelector = document.querySelector(".pick-mark");
const pickButtons = markSelector.querySelectorAll(".button.pick");

const cpuModeButton = document.getElementById("mode-cpu");
const playerModeButton = document.getElementById("mode-player");

let selectedMark = "X";

pickButtons.forEach((button) => {
  button.addEventListener("click", () => {
    pickButtons.forEach((btn) => {
      btn.classList.remove("selected");
      btn.setAttribute("aria-pressed", "false");
    });

    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");

    selectedMark = button.dataset.mark.toUpperCase();
  });
});

cpuModeButton.addEventListener("click", () => {
  const game = new Game("CPU", selectedMark);
  game.start();
});

playerModeButton.addEventListener("click", () => {
  const game = new Game("Player", selectedMark);
  game.start();
});

