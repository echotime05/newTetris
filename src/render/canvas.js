import { canvWidth, canvHeight, boxSize, boardWidth, boardHeight, leftMargin, topMargin, boarderColor, boardColor, colors, colorInside, EMPTY } from '../core/constants.js';
import { templates } from '../core/shapes.js';

export class CanvasRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = canvWidth;
    this.canvas.height = canvHeight;
    this.ctx = this.canvas.getContext('2d');
    document.body.insertBefore(this.canvas, document.body.firstChild);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawRect(x, y, width, height, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, width, height);
  }

  drawText(text, x, y, font, color) {
    this.ctx.font = font;
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x, y);
  }

  drawBoxColor(pixelx, pixely, colorIndex) {
    // outer and inner shades
    this.drawRect(pixelx + 1, pixely + 1, boxSize - 1, boxSize - 1, colors[colorIndex]);
    this.drawRect(pixelx + 5, pixely + 5, boxSize - 10, boxSize - 10, colorInside[colorIndex]);
  }

  drawBoard(board) {
    // border and background
    this.drawRect(leftMargin - 5, topMargin - 5, (boardWidth * boxSize) + 10, (boardHeight * boxSize) + 10, boarderColor);
    this.drawRect(leftMargin, topMargin, boardWidth * boxSize, boardHeight * boxSize, boardColor);

    for (let i = 0; i < boardWidth; i++) {
      for (let j = 0; j < boardHeight; j++) {
        const val = board[i][j];
        if (val !== EMPTY) {
          const px = leftMargin + (i * boxSize);
          const py = topMargin + (j * boxSize);
          const colorIndex = val - 1; // board stores color+1; map back
          this.drawBoxColor(px, py, colorIndex);
        }
      }
    }
  }

  drawPiece(piece) {
    const shapeToDraw = templates[piece.shape][piece.rotation];
    const pixelx = leftMargin + (piece.x * boxSize);
    const pixely = topMargin + (piece.y * boxSize);
    const size = shapeToDraw.length;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (shapeToDraw[j][i] !== EMPTY) {
          const px = pixelx + (i * boxSize);
          const py = pixely + (j * boxSize);
          this.drawBoxColor(px, py, piece.color);
        }
      }
    }
  }

  drawNextPiece(piece) {
    const shapeToDraw = templates[piece.shape][piece.rotation];
    const pixelx = canvWidth - 150;
    const pixely = 300;
    const size = shapeToDraw.length;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (shapeToDraw[j][i] !== EMPTY) {
          const px = pixelx + (i * boxSize);
          const py = pixely + (j * boxSize);
          this.drawBoxColor(px, py, piece.color);
        }
      }
    }
  }

  drawStart() {
    this.drawText('Tetris', (canvWidth / 3) >> 0, (canvHeight / 3) >> 0, '100px Arial', 'white');
    this.drawText('Press Enter to start', (canvWidth / 3) >> 0, (canvHeight / 2) >> 0, '30px Georgia', 'white');
  }

  drawGameOver() {
    this.drawText('Game Over', (canvWidth / 5) >> 0, (canvHeight / 3) >> 0, '100px Arial', 'white');
    this.drawText('Press Enter to play again', (canvWidth / 3) >> 0, (canvHeight / 2) >> 0, '30px Georgia', 'white');
  }

  drawStatistics(score, level, startDate, nextPieceColor) {
    this.drawText('STATISTICS', canvWidth - 160, 40, '25px Arial', 'red');
    this.drawText(`SCORES ${score}`, canvWidth - 140, 80, '20px Arial', 'blue');
    this.drawText(`LEVEL ${level}`, canvWidth - 140, 120, '20px Arial', 'blue');
    const elapsed = startDate ? (((Date.now() - startDate) / 1000) >> 0) : 0;
    this.drawText(`TIME ${elapsed}`, canvWidth - 140, 160, '20px Arial', 'blue');
    this.drawText('NEXT PIECE', canvWidth - 170, 280, '25px Arial', colors[nextPieceColor]);
  }
}