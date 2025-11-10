import { colors, colorInside, EMPTY, TEMPLATE_SIZE, SIDE_MOVE_COOLDOWN_MS, ROTATE_COOLDOWN_MS, SOFT_DROP_COOLDOWN_MS, dropIntervalByLevel } from '../core/constants.js';
import { templates } from '../core/shapes.js';
import { createEmptyBoard, clearCompletedLines, addPieceToBoard } from '../core/board.js';
import { isValidPos } from '../core/collision.js';
import { getNewPiece, rotatePiece, revertRotation } from '../core/piece.js';
import { CanvasRenderer } from '../render/canvas.js';
import { Input } from './input.js';

export class Game {
  constructor() {
    this.renderer = new CanvasRenderer();
    this.input = new Input();

    this.resetState();
    this._lastTimestamp = 0;
    this._dropAccumulator = 0;
  }

  resetState() {
    this.gameOver = false;
    this.didNotStart = true;
    this.level = 1;
    this.score = 0;
    this.startDate = 0;

    this.board = createEmptyBoard();
    this.piece = getNewPiece(templates, colors);
    this.nextPiece = getNewPiece(templates, colors);

    this.lastSideMove = 0;
    this.lastRotateMove = 0;
    this.lastSoftDrop = 0;
  }

  start() {
    window.requestAnimationFrame(this._tick.bind(this));
  }

  _tick(timestamp) {
    const dt = this._lastTimestamp ? (timestamp - this._lastTimestamp) : 0;
    this._lastTimestamp = timestamp;

    this.update(dt);
    window.requestAnimationFrame(this._tick.bind(this));
  }

  update(dt) {
    this.renderer.clear();

    if (this.gameOver) {
      this.renderer.drawGameOver();
      if (this.input.consumeOnce(this.input.controls.KEY_ENTER)) {
        this.resetState();
      }
      return;
    }

    if (this.didNotStart) {
      this.renderer.drawStart();
      if (this.input.consumeOnce(this.input.controls.KEY_ENTER)) {
        this.startDate = Date.now();
        this.didNotStart = false;
      }
      return;
    }

    // Render current scene
    this.renderer.drawBoard(this.board);
    this.renderer.drawPiece(this.piece);
    this.renderer.drawNextPiece(this.nextPiece);
    this.renderer.drawStatistics(this.score, this.level, this.startDate, this.nextPiece.color);

    // Game over if current piece position invalid
    if (!isValidPos(this.board, this.piece, templates, 0, 0)) {
      this.gameOver = true;
      return;
    }

    // Landing check
    if (!isValidPos(this.board, this.piece, templates, 0, 1)) {
      addPieceToBoard(this.board, this.piece, templates);
      this.piece = this.nextPiece;
      this.nextPiece = getNewPiece(templates, colors);
      const removed = clearCompletedLines(this.board);
      if (removed) {
        this.score += removed;
        this.level = Math.floor(this.score / 10) + 1; // stable level mapping
      }
    }

    // Input handling with cooldowns
    this._handleInput();

    // Natural drop using accumulator
    this._dropAccumulator += dt;
    const interval = dropIntervalByLevel(this.level);
    if (this._dropAccumulator >= interval) {
      if (isValidPos(this.board, this.piece, templates, 0, 1)) {
        this.piece.y += 1;
      }
      this._dropAccumulator = 0;
    }
  }

  _handleInput() {
    const now = performance.now();

    // Left / Right
    if (this.input.isHeld(this.input.controls.KEY_LEFT)) {
      if (now - this.lastSideMove >= SIDE_MOVE_COOLDOWN_MS && isValidPos(this.board, this.piece, templates, -1, 0)) {
        this.piece.x -= 1;
        this.lastSideMove = now;
      }
    } else if (this.input.isHeld(this.input.controls.KEY_RIGHT)) {
      if (now - this.lastSideMove >= SIDE_MOVE_COOLDOWN_MS && isValidPos(this.board, this.piece, templates, 1, 0)) {
        this.piece.x += 1;
        this.lastSideMove = now;
      }
    }

    // Rotate
    if (this.input.isHeld(this.input.controls.KEY_UP)) {
      if (now - this.lastRotateMove >= ROTATE_COOLDOWN_MS) {
        const rotated = rotatePiece(this.piece, templates);
        if (isValidPos(this.board, rotated, templates, 0, 0)) {
          this.piece = rotated;
        } else {
          this.piece = revertRotation(rotated, templates); // safe revert
        }
        this.lastRotateMove = now;
      }
    }

    // Soft drop
    if (this.input.isHeld(this.input.controls.KEY_DOWN)) {
      if (now - this.lastSoftDrop >= SOFT_DROP_COOLDOWN_MS && isValidPos(this.board, this.piece, templates, 0, 1)) {
        this.piece.y += 1;
        this.lastSoftDrop = now;
        this._dropAccumulator = 0; // reset natural drop timing when soft dropping
      }
    }

    // Hard drop (edge-triggered)
    if (this.input.consumeOnce(this.input.controls.KEY_SPACE)) {
      for (let i = 1; i < 50; i++) { // upper bound
        if (!isValidPos(this.board, this.piece, templates, 0, i)) {
          this.piece.y += (i - 1);
          break;
        }
      }
      this._dropAccumulator = 0;
    }
  }
}