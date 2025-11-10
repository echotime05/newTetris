import { boardWidth, boardHeight, EMPTY } from './constants.js';

function isOnBoard(x, y) {
  return x >= 0 && x < boardWidth && y < boardHeight;
}

export function isValidPos(board, piece, templates, dx = 0, dy = 0) {
  const tmpl = templates[piece.shape][piece.rotation];
  const size = tmpl.length;

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const aboveBoard = (y + piece.y + dy) < 0;
      if (aboveBoard || tmpl[y][x] === EMPTY) continue;

      const X = x + piece.x + dx;
      const Y = y + piece.y + dy;
      if (!isOnBoard(X, Y)) return false;
      if (board[X][Y] !== EMPTY) return false;
    }
  }
  return true;
}