import { boardWidth, TEMPLATE_SIZE } from './constants.js';

function getRandomKey(obj) {
  const keys = Object.keys(obj);
  const idx = Math.floor(Math.random() * keys.length);
  return keys[idx];
}

function getRandomIndex(arr) {
  return Math.floor(Math.random() * arr.length);
}

export function getNewPiece(templates, colors) {
  const shape = getRandomKey(templates);
  return {
    shape,
    rotation: Math.floor(Math.random() * templates[shape].length),
    x: Math.floor((boardWidth / 2) - (TEMPLATE_SIZE / 2)),
    y: -2,
    color: getRandomIndex(colors),
  };
}

export function rotatePiece(piece, templates) {
  const n = templates[piece.shape].length;
  const rotated = { ...piece, rotation: (piece.rotation + 1) % n };
  return rotated;
}

export function revertRotation(piece, templates) {
  const n = templates[piece.shape].length;
  const reverted = { ...piece, rotation: (piece.rotation - 1 + n) % n };
  return reverted;
}