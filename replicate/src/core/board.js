import { boardWidth, boardHeight, EMPTY } from './constants.js';

export function createEmptyBoard() {
  const board = new Array(boardWidth);
  for (let x = 0; x < boardWidth; x += 1) {
    board[x] = new Array(boardHeight).fill(EMPTY);
  }
  return board;
}

export function addPieceToBoard(board, piece) {
  const { shape, x, y, color = 0 } = piece;
  const val = (color | 0) + 1; // 存盘使用 color+1，避免与 EMPTY=0 冲突
  for (let j = 0; j < shape.length; j += 1) {
    for (let i = 0; i < shape[j].length; i += 1) {
      if (shape[j][i] !== 1) continue;
      const bx = x + i;
      const by = y + j;
      if (by < 0) continue; // 顶部不写盘
      if (bx < 0 || bx >= boardWidth || by < 0 || by >= boardHeight) continue;
      board[bx][by] = val;
    }
  }
}

export function isCompleteLine(board, y) {
  for (let x = 0; x < boardWidth; x += 1) {
    if (board[x][y] === EMPTY) return false;
  }
  return true;
}

export function clearCompletedLines(board) {
  let removed = 0;
  let y = boardHeight - 1;
  while (y >= 0) {
    if (isCompleteLine(board, y)) {
      // 从 y 往上整体下移一行
      for (let yy = y; yy > 0; yy -= 1) {
        for (let x = 0; x < boardWidth; x += 1) {
          board[x][yy] = board[x][yy - 1];
        }
      }
      // 顶行清空
      for (let x = 0; x < boardWidth; x += 1) {
        board[x][0] = EMPTY;
      }
      removed += 1;
      // 不递减 y，继续检查当前行（因上方下移后该行可能仍为完整）
    } else {
      y -= 1;
    }
  }
  return removed;
}