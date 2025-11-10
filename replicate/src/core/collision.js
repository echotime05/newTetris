import { boardWidth, boardHeight, EMPTY } from './constants.js';

export function isValidPos(board, piece, dx = 0, dy = 0) {
  const { shape, x, y } = piece;
  const nx = x + dx;
  const ny = y + dy;

  for (let j = 0; j < shape.length; j += 1) {
    for (let i = 0; i < shape[j].length; i += 1) {
      if (shape[j][i] !== 1) continue;
      const bx = nx + i;
      const by = ny + j;

      // 顶部区域允许越过（不参与碰撞判定）
      if (by < 0) continue;

      // 水平与下边界必须合法
      if (bx < 0 || bx >= boardWidth) return false;
      if (by >= boardHeight) return false;

      // 与已堆叠方块重叠则非法
      if (board[bx][by] !== EMPTY) return false;
    }
  }
  return true;
}