import { TEMPLATE_SIZE, EMPTY } from './constants.js';

// Utility: deep copy and rotate
function deepCopy(matrix) {
  return matrix.map(row => row.slice());
}

function rotateMatrixCW(matrix) {
  const n = matrix.length;
  const res = Array.from({ length: n }, () => Array(n).fill(EMPTY));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      res[j][n - 1 - i] = matrix[i][j];
    }
  }
  return res;
}

// Primary Shapes (5x5; 1 = filled, 0 = empty)
const Z = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 0, 1, 1, 0],
  [0, 0, 0, 0, 0]
];

const S = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 1, 1, 0],
  [0, 1, 1, 0, 0],
  [0, 0, 0, 0, 0]
];

const I = [
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 0, 0]
];

const O = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 0, 0, 0, 0]
];

const J = [
  [0, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0]
];

const L = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0]
];

const T = [
  [0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0]
];

function buildRotations(shape, count) {
  const rots = [deepCopy(shape)];
  let temp = shape;
  for (let i = 1; i < count; i++) {
    temp = rotateMatrixCW(temp);
    rots.push(deepCopy(temp));
  }
  return rots;
}

// Templates: number of rotations per shape
const zTemplate = buildRotations(Z, 2);
const sTemplate = buildRotations(S, 2);
const iTemplate = buildRotations(I, 2);
const oTemplate = [deepCopy(O)];
const jTemplate = buildRotations(J, 4);
const lTemplate = buildRotations(L, 4);
const tTemplate = buildRotations(T, 4);

export const templates = {
  z: zTemplate,
  s: sTemplate,
  i: iTemplate,
  o: oTemplate,
  j: jTemplate,
  l: lTemplate,
  t: tTemplate,
};

export { rotateMatrixCW, deepCopy };