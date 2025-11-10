// Core constants and tuning parameters

export const canvWidth = 800;
export const canvHeight = 640;

export const boxSize = 25;
export const boardWidth = 15;
export const boardHeight = 25;
export const TEMPLATE_SIZE = 5;

export const EMPTY = 0; // numeric empty for board and templates

export const leftMargin = Math.floor((canvWidth - boardWidth * boxSize) / 2);
export const topMargin = canvHeight - boardHeight * boxSize - 10;

export const boarderColor = "#660000";
export const boardColor = "black";

export const colors = ['#dd0000', '#00dd00', '#0000dd', '#dddd00'];
export const colorInside = ['#ee0000', '#00ee00', '#0000ee', '#eeee00'];

// Timing parameters (milliseconds)
export const SIDE_MOVE_COOLDOWN_MS = 100;
export const ROTATE_COOLDOWN_MS = 300;
export const SOFT_DROP_COOLDOWN_MS = 60;
export const AUTO_DROP_BASE_MS = 300; // base natural drop interval

export function dropIntervalByLevel(level) {
  const dec = (level - 1) * 20;
  return Math.max(60, AUTO_DROP_BASE_MS - dec);
}

// Key codes (KeyboardEvent.code)
export const KEY_LEFT = 'ArrowLeft';
export const KEY_RIGHT = 'ArrowRight';
export const KEY_UP = 'ArrowUp';
export const KEY_DOWN = 'ArrowDown';
export const KEY_SPACE = 'Space';
export const KEY_ENTER = 'Enter';