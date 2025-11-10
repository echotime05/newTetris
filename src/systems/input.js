import { KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN, KEY_SPACE, KEY_ENTER } from '../core/constants.js';

export class Input {
  constructor() {
    this.state = new Map();
    this.pressedOnce = new Map();
    this._onKeyDown = (e) => {
      this.state.set(e.code, true);
      this.pressedOnce.set(e.code, true);
    };
    this._onKeyUp = (e) => {
      this.state.set(e.code, false);
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }

  isHeld(code) {
    return !!this.state.get(code);
  }

  consumeOnce(code) {
    if (this.pressedOnce.get(code)) {
      this.pressedOnce.set(code, false);
      return true;
    }
    return false;
  }

  get controls() {
    return { KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN, KEY_SPACE, KEY_ENTER };
  }
}