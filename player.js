export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.speed = 250;
    this.initialized = false;
    this.pulse = 0;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.initialized = true;
    this.pulse = 1;
  }

  update(delta, width, height, keys) {
    if (!this.initialized) {
      this.x = width * .74;
      this.y = height * .48;
      this.initialized = true;
    }
    const horizontal = Number(keys.has("ArrowRight") || keys.has("d")) - Number(keys.has("ArrowLeft") || keys.has("a"));
    const vertical = Number(keys.has("ArrowDown") || keys.has("s")) - Number(keys.has("ArrowUp") || keys.has("w"));
    const diagonal = horizontal && vertical ? Math.SQRT1_2 : 1;
    this.x = Math.max(8, Math.min(width - 8, this.x + horizontal * this.speed * diagonal * delta));
    this.y = Math.max(8, Math.min(height - 8, this.y + vertical * this.speed * diagonal * delta));
    this.pulse = Math.max(0, this.pulse - delta * 1.4);
  }

  draw(ctx, colors, elapsed) {
    const breathing = Math.sin(elapsed * 1.6) * 1.5;
    ctx.save();
    ctx.strokeStyle = "rgba(201, 169, 106, .7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 8 + breathing + this.pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = colors.gold;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
