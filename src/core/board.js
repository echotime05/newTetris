import { boardWidth, boardHeight, EMPTY } from './constants.js';

export function createEmptyBoard() {
  const board = [];
  for (let x = 0; x < boardWidth; x++) {
    board.push([]);
    for (let y = 0; y < boardHeight; y++) {
      board[x].push(EMPTY);
    }
  }
  return board;
}

export function isCompleteLine(board, y) {
  for (let x = 0; x < boardWidth; x++) {
    if (board[x][y] === EMPTY) return false;
  }
  return true;
}

export function clearCompletedLines(board) {
  let removed = 0;
  let y = boardHeight - 1;
  while (y >= 0) {
    if (isCompleteLine(board, y)) {
      for (let i = y; i > 0; i--) {
        for (let j = 0; j < boardWidth; j++) {
          board[j][i] = board[j][i - 1];
        }
      }
      for (let j = 0; j < boardWidth; j++) {
        board[j][0] = EMPTY;
      }
      removed += 1;
    } else {
      y--;
    }
  }
  return removed;
}

export function addPieceToBoard(board, piece, templates) {
  const tmpl = templates[piece.shape][piece.rotation];
  const size = tmpl.length;
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      if (tmpl[y][x] !== EMPTY) {
        const X = x + piece.x;
        const Y = y + piece.y;
        // guard: only write inside board, ignore above-top cells
        if (X >= 0 && X < boardWidth && Y >= 0 && Y < boardHeight) {
          // store color index offset by +1 so 0 remains EMPTY
          board[X][Y] = piece.color + 1;
        }
      }
    }
  }
}