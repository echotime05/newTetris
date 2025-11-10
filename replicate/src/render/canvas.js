import { canvWidth, canvHeight, boxSize, boardWidth, boardHeight, leftMargin, topMargin } from '../core/constants.js';

export class CanvasRenderer {
  constructor({ width = canvWidth, height = canvHeight } = {}) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    // 调试网格开关（默认都开启）
    this.showBoardGrid = true;
    this.showPixelGrid = true;
    this.pixelGridStep = 50; // 像素网格间距
    this.colors = ['#3cf', '#f90', '#e33', '#6c6', '#cc6', '#69c', '#c6c'];
  }

  clear() {
    this.ctx.fillStyle = '#111';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawRect(x, y, w, h, color = '#3cf') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  drawText(text, x, y, color = '#eee', size = 16, align = 'left') {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`;
    this.ctx.textAlign = align;
    this.ctx.fillText(text, x, y);
  }

  drawBoard() {
    const x = leftMargin;
    const y = topMargin;
    const w = boardWidth * boxSize;
    const h = boardHeight * boxSize;

    // 背景
    this.ctx.fillStyle = '#202020';
    this.ctx.fillRect(x, y, w, h);

    // 边框
    this.ctx.strokeStyle = '#666';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x, y, w, h);

    // 标题
    this.drawText('Tetris Board', x, y - 12, '#aaa', 12);
  }

  drawBoardCells(board) {
    for (let y = 0; y < boardHeight; y += 1) {
      for (let x = 0; x < boardWidth; x += 1) {
        const val = board[x][y];
        if (!val) continue;
        const colorIndex = (val - 1) % this.colors.length;
        const color = this.colors[colorIndex];
        this.drawCell(x, y, color);
      }
    }
  }

  // 将棋盘坐标转换到像素坐标
  boardToPixelX(bx) { return leftMargin + bx * boxSize; }
  boardToPixelY(by) { return topMargin + by * boxSize; }

  drawBoxColor(x, y, color = '#3cf') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, boxSize, boxSize);
  }

  // 直接用棋盘坐标绘制一个格子（带越界保护）
  drawCell(bx, by, color = '#3cf') {
    if (bx < 0 || bx >= boardWidth || by < 0 || by >= boardHeight) return;
    const px = this.boardToPixelX(bx);
    const py = this.boardToPixelY(by);
    this.drawBoxColor(px, py, color);
  }

  // 绘制一个方块模板（带顶部与边界裁剪）
  drawPiece(piece, color = '#3cf') {
    const { shape, x, y } = piece;
    for (let j = 0; j < shape.length; j += 1) {
      for (let i = 0; i < shape[j].length; i += 1) {
        if (shape[j][i] !== 1) continue;
        const bx = x + i;
        const by = y + j;
        // 顶部区域不绘制；边界之外也不绘制
        if (by < 0) continue;
        this.drawCell(bx, by, color);
      }
    }
  }

  // 整个 Canvas 的像素网格（用于理解像素坐标）
  drawCanvasGrid(step = this.pixelGridStep) {
    const { ctx, canvas } = this;
    ctx.save();
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);

    // 竖线
    for (let x = 0; x <= canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, canvas.height);
      ctx.stroke();
    }
    // 横线
    for (let y = 0; y <= canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(canvas.width, y + 0.5);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.restore();
  }

  // 棋盘格网格（对应逻辑坐标）
  drawBoardGrid() {
    const { ctx } = this;
    const x0 = leftMargin;
    const y0 = topMargin;
    const w = boardWidth * boxSize;
    const h = boardHeight * boxSize;

    ctx.save();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);

    // 竖线：列 0..boardWidth
    for (let i = 0; i <= boardWidth; i += 1) {
      const x = x0 + i * boxSize + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y0 + h);
      ctx.stroke();
    }
    // 横线：行 0..boardHeight
    for (let j = 0; j <= boardHeight; j += 1) {
      const y = y0 + j * boxSize + 0.5;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 调试层：按顺序绘制所有启用的网格
  renderDebugLayers() {
    // 先绘制像素网格，再绘制棋盘网格，保证棋盘网格在最上层
    if (this.showPixelGrid) {
      this.drawCanvasGrid();
    }
    if (this.showBoardGrid) {
      this.drawBoardGrid();
    }
  }

  toggleBoardGrid() { this.showBoardGrid = !this.showBoardGrid; }
  togglePixelGrid() { this.showPixelGrid = !this.showPixelGrid; }

  // 右侧显示下一个方块预览
  drawNextPiece(nextPiece) {
    if (!nextPiece) return;
    const color = this.colors[nextPiece.color % this.colors.length] || '#f90';
    const panelX = leftMargin + boardWidth * boxSize + 12;
    const panelY = topMargin + 12;
    // 标题
    this.drawText('Next', panelX, panelY - 6, '#ddd', 14);
    // 边框
    this.ctx.save();
    this.ctx.strokeStyle = '#666';
    this.ctx.strokeRect(panelX - 6, panelY - 6, boxSize * 5 + 12, boxSize * 5 + 12);
    this.ctx.restore();
    // 绘制 5x5 模板（按像素坐标）
    const shape = nextPiece.shape;
    for (let j = 0; j < shape.length; j += 1) {
      for (let i = 0; i < shape[j].length; i += 1) {
        if (shape[j][i] !== 1) continue;
        const px = panelX + i * boxSize;
        const py = panelY + j * boxSize;
        this.drawBoxColor(px, py, color);
      }
    }
  }

  // 右侧显示统计信息（分数、等级、时间）
  drawStatistics(score, level, startDate) {
    const statX = leftMargin + boardWidth * boxSize + 12;
    const statY = topMargin + boxSize * 5 + 48;
    const now = performance.now();
    const elapsedSec = startDate ? Math.floor((now - startDate) / 1000) : 0;
    this.drawText(`Score: ${score}`, statX, statY, '#ddd', 14);
    this.drawText(`Level: ${level}`, statX, statY + 20, '#ddd', 14);
    this.drawText(`Time: ${elapsedSec}s`, statX, statY + 40, '#ddd', 14);
  }

  // 开始与结束界面覆盖文案
  drawStart() {
    const cx = this.canvas.width / 2;
    const cy = topMargin - 24;
    this.drawText('Press Enter to Start', cx, cy, '#fff', 18, 'center');
  }
  drawGameOver() {
    const cx = this.canvas.width / 2;
    const cy = topMargin - 24;
    this.drawText('Game Over - Press Enter', cx, cy, '#ff6060', 18, 'center');
  }
}