export const boxSize = 24;
export const boardWidth = 10;
export const boardHeight = 20;

// 画布尺寸（可以根据需要微调）
export const canvWidth = 480;   // 10 * 24 = 240，左右留边
export const canvHeight = 640;  // 20 * 24 = 480，上下留边

export const leftMargin = Math.floor((canvWidth - boardWidth * boxSize) / 2);
export const topMargin  = Math.floor((canvHeight - boardHeight * boxSize) / 2);

export const EMPTY = 0;