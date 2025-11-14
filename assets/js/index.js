class Game {
  constructor() {
    this.board = Array(9).fill(null);
    this.currentPlayer = "X";
    this.isGameOver = false;
    this.mode = "";
  }
}
