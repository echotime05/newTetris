import { CanvasRenderer } from '../render/canvas.js';
import { canvWidth, canvHeight } from '../core/constants.js';
import { getNewPiece, rotateShapeCW, rotateShapeCCW } from '../core/piece.js';
import { createEmptyBoard, addPieceToBoard, clearCompletedLines } from '../core/board.js';
import { isValidPos } from '../core/collision.js';

export class Game {
    constructor({ width = canvWidth, height = canvHeight } = {}) {
        this.renderer = new CanvasRenderer({ width, height });
        this.piece = null;
        this.nextPiece = null;
        this.board = createEmptyBoard();
        this.running = false;
        this.didNotStart = true;
        this.gameOver = false;
        this.score = 0;
        this.level = 1;
        this.startDate = null;
        this.lastTs = 0;
        this.accumulator = 0;
        // 下落速度参数（按等级缩短时间间隔）
        this.baseDropMs = 250;
        this.minDropMs = 90;
        this.speedStepMs = 15;
        this.DROP_INTERVAL_MS = this.baseDropMs;
    }

    _resetGame() {
        this.board = createEmptyBoard();
        this.piece = getNewPiece();
        this.nextPiece = getNewPiece();
        this.score = 0;
        this.level = 1;
        this.startDate = performance.now();
        this.gameOver = false;
        this.didNotStart = false;
        this.accumulator = 0;
        this._updateSpeedByLevel();
    }

    _updateSpeedByLevel() {
        this.DROP_INTERVAL_MS = Math.max(this.baseDropMs - (this.level - 1) * this.speedStepMs, this.minDropMs);
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.lastTs = performance.now();
        // 初始状态：显示开始界面，按 Enter 开始
        this.didNotStart = true;
        // 键盘控制
        this._onKeyDown = (e) => {
            if (!this.running) return;
            const code = e.code;
            const prevent = () => { try { e.preventDefault(); } catch (_) {} };
            const p = this.piece;
            if (code === 'Enter') {
                prevent();
                if (this.didNotStart || this.gameOver) {
                    this._resetGame();
                    this.render();
                    return;
                }
            }
            if (code === 'ArrowLeft') {
                prevent();
                if (!this.didNotStart && !this.gameOver && p && isValidPos(this.board, p, -1, 0)) {
                    p.x -= 1;
                    this.render();
                }
            } else if (code === 'ArrowRight') {
                prevent();
                if (!this.didNotStart && !this.gameOver && p && isValidPos(this.board, p, 1, 0)) {
                    p.x += 1;
                    this.render();
                }
            } else if (code === 'ArrowDown') { // 软降：向下一步
                prevent();
                if (!this.didNotStart && !this.gameOver && p && isValidPos(this.board, p, 0, 1)) {
                    p.y += 1;
                    this.accumulator = 0; // 重置累积器，避免立即再次触发自然下落
                    this.render();
                }
            } else if (code === 'ArrowUp' || code === 'KeyX') { // 顺时针旋转
                prevent();
                if (this.didNotStart || this.gameOver || !p) return;
                const rotated = rotateShapeCW(p.shape);
                // 尝试原位旋转
                const temp = { ...p, shape: rotated };
                if (isValidPos(this.board, temp, 0, 0)) {
                    p.shape = rotated;
                    this.render();
                } else {
                    // 简易壁踢：尝试左右各一步
                    const leftKick = { ...p, shape: rotated };
                    const rightKick = { ...p, shape: rotated };
                    if (isValidPos(this.board, leftKick, -1, 0)) { p.x -= 1; p.shape = rotated; this.render(); }
                    else if (isValidPos(this.board, rightKick, 1, 0)) { p.x += 1; p.shape = rotated; this.render(); }
                }
            } else if (code === 'KeyZ') { // 逆时针旋转
                prevent();
                if (this.didNotStart || this.gameOver || !p) return;
                const rotated = rotateShapeCCW(p.shape);
                const temp = { ...p, shape: rotated };
                if (isValidPos(this.board, temp, 0, 0)) {
                    p.shape = rotated;
                    this.render();
                } else {
                    const leftKick = { ...p, shape: rotated };
                    const rightKick = { ...p, shape: rotated };
                    if (isValidPos(this.board, leftKick, -1, 0)) { p.x -= 1; p.shape = rotated; this.render(); }
                    else if (isValidPos(this.board, rightKick, 1, 0)) { p.x += 1; p.shape = rotated; this.render(); }
                }
            } else if (code === 'Space') { // 硬降：直接落到底并写盘
                prevent();
                if (this.didNotStart || this.gameOver || !p) return;
                while (isValidPos(this.board, p, 0, 1)) { p.y += 1; }
                addPieceToBoard(this.board, p);
                // 清行与计分
                const removed = clearCompletedLines(this.board);
                if (removed > 0) {
                    this.score += removed;
                    this.level = Math.floor(this.score / 10) + 1;
                    this._updateSpeedByLevel();
                }
                // 生成新方块与顶部校验
                this.piece = this.nextPiece || getNewPiece();
                this.nextPiece = getNewPiece();
                if (!isValidPos(this.board, this.piece, 0, 0)) {
                    this.gameOver = true;
                }
                this.accumulator = 0;
                this.render();
            }
        };
        window.addEventListener('keydown', this._onKeyDown);
        requestAnimationFrame(this._tick);
    }

    stop() {
        this.running = false;
        if (this._onKeyDown) {
            window.removeEventListener('keydown', this._onKeyDown);
            this._onKeyDown = null;
        }
    }

    _tick = (ts) => {
        if (!this.running) return;
        const dt = ts - this.lastTs;
        this.lastTs = ts;

        // 未开始或结束时仅渲染界面
        if (this.didNotStart || this.gameOver) {
            this.render();
            requestAnimationFrame(this._tick);
            return;
        }

        // 累积时间并触发下落一步
        this.accumulator += dt;
        if (this.accumulator >= this.DROP_INTERVAL_MS) {
            if (isValidPos(this.board, this.piece, 0, 1)) {
                this.piece.y += 1;
            } else {
                // 落地：写入棋盘并生成新方块
                addPieceToBoard(this.board, this.piece);
                // 清除完整行并计分/升级
                const removed = clearCompletedLines(this.board);
                if (removed > 0) {
                    this.score += removed;
                    this.level = Math.floor(this.score / 10) + 1;
                    this._updateSpeedByLevel();
                }
                // 生成新方块（从 next 队列取）
                this.piece = this.nextPiece || getNewPiece();
                this.nextPiece = getNewPiece();
                // 顶部合法性校验（失败则结束）
                if (!isValidPos(this.board, this.piece, 0, 0)) {
                    this.gameOver = true;
                }
            }
            this.accumulator %= this.DROP_INTERVAL_MS;
        }

        this.render();
        requestAnimationFrame(this._tick);
    }

    render() {
        const r = this.renderer;
        r.clear();
        r.drawBoard();
        r.drawBoardCells(this.board);
        r.renderDebugLayers();
        // 状态界面
        if (this.didNotStart) {
            r.drawStart();
        } else if (this.gameOver) {
            r.drawGameOver();
        } else if (this.piece) {
            const color = r.colors[this.piece.color % r.colors.length] || '#f90';
            r.drawPiece(this.piece, color);
        }
        // 右侧预览与统计
        if (this.nextPiece) {
            r.drawNextPiece(this.nextPiece);
        }
        r.drawStatistics(this.score, this.level, this.startDate);
    }
}