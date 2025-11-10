import { Game } from './systems/game.js';

let game;

function render() {
    game.render();
}

function start() {
    game = new Game();
    console.log('[replicate] Game init OK');
    game.start();

    // 键盘切换网格显示：G=棋盘网格，P=像素网格
    window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyG') {
            game.renderer.toggleBoardGrid();
            render();
        } else if (e.code === 'KeyP') {
            game.renderer.togglePixelGrid();
            render();
        }
    });
}

window.addEventListener('DOMContentLoaded', start);