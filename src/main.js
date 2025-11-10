import { Game } from './systems/game.js';

function startGame() {
  const game = new Game();
  game.start();
}

window.addEventListener('DOMContentLoaded', startGame);