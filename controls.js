export class Controls {
  constructor(canvas, player, onStatus = () => {}) {
    this.canvas = canvas;
    this.player = player;
    this.onStatus = onStatus;
    this.keys = new Set();
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", () => this.keys.clear());
    canvas.addEventListener("pointerdown", this.onPointerDown);
  }

  onKeyDown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
      event.preventDefault();
    }
    this.keys.add(key);
  }

  onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    this.keys.delete(key);
  }

  onPointerDown(event) {
    const bounds = this.canvas.getBoundingClientRect();
    this.player.setPosition(event.clientX - bounds.left, event.clientY - bounds.top);
    this.onStatus("Marker placed. Use the arrow keys or WASD to move it.");
  }
}
