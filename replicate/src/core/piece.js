import { Z, S, I, O, J, L, T } from './shapes.js';
import { boardWidth } from './constants.js';

const SHAPE_POOL = [
  { shape: I, color: 0 }, // Cyan
  { shape: L, color: 1 }, // Orange
  { shape: Z, color: 2 }, // Red
  { shape: S, color: 3 }, // Green
  { shape: O, color: 4 }, // Yellow
  { shape: J, color: 5 }, // Blue
  { shape: T, color: 6 }, // Purple
];

function randInt(n) { return Math.floor(Math.random() * n); }
function randChoice(arr) { return arr[randInt(arr.length)]; }

// 旋转 5x5 模板：顺时针
export function rotateShapeCW(shape) {
  const N = shape.length;
  const res = Array.from({ length: N }, () => Array(N).fill(0));
  for (let j = 0; j < N; j += 1) {
    for (let i = 0; i < N; i += 1) {
      res[j][i] = shape[N - 1 - i][j];
    }
  }
  return res;
}

// 旋转 5x5 模板：逆时针
export function rotateShapeCCW(shape) {
  const N = shape.length;
  const res = Array.from({ length: N }, () => Array(N).fill(0));
  for (let j = 0; j < N; j += 1) {
    for (let i = 0; i < N; i += 1) {
      res[j][i] = shape[i][N - 1 - j];
    }
  }
  return res;
}

export function getNewPiece() {
  const picked = randChoice(SHAPE_POOL);
  const shape = picked.shape;
  const color = picked.color;
  const w = shape[0].length; // 5
  const spawnX = Math.floor(boardWidth / 2) - Math.floor(w / 2); // 居中生成
  return {
    shape,
    x: spawnX,
    y: -2,
    color,
  };
}
