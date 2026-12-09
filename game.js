import { Player } from "./player.js";
import { getLevels } from "./levels.js";
import { Controls } from "./controls.js";

const COLORS = {
  ink: "#0c1b15",
  jade: "#173a2b",
  jadeLight: "#315b43",
  gold: "#c9a96a",
  pale: "#e8e8d7",
  muted: "#879489",
  faint: "rgba(201, 169, 106, 0.18)"
};

export class Game {
  constructor(canvas, onStatus = () => {}) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("Jade Pantograph could not create a 2D canvas context.");
    }

    this.onStatus = onStatus;
    this.width = 0;
    this.height = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.loading = 0;
    this.ready = false;
    this.levels = getLevels();
    this.player = new Player();
    this.controls = new Controls(canvas, this.player, (message) => this.onStatus(message));
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.frame = this.frame.bind(this);
  }

  start() {
    this.resizeObserver.observe(this.canvas);
    this.resize();
    this.onStatus("Initializing Jade Pantograph.");
    requestAnimationFrame(this.frame);
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = bounds.width;
    this.height = bounds.height;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  frame(timestamp) {
    const delta = this.lastTime ? Math.min((timestamp - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = timestamp;
    this.elapsed += delta;
    if (!this.ready) {
      this.loading = Math.min(1, this.loading + delta * 1.7);
      if (this.loading === 1) {
        this.ready = true;
        this.onStatus("Jade Pantograph is ready. Use the arrow keys to move the marker or click to place it.");
      }
    }
    this.player.update(delta, this.width, this.height, this.controls.keys);
    this.draw();
    requestAnimationFrame(this.frame);
  }

  draw() {
    const ctx = this.context;
    const { width, height } = this;
    if (!width || !height) return;

    ctx.clearRect(0, 0, width, height);
    const background = ctx.createLinearGradient(0, 0, width, height);
    background.addColorStop(0, "#10251c");
    background.addColorStop(.52, "#0b1a14");
    background.addColorStop(1, "#102219");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    this.drawGrid(ctx, width, height);
    this.drawOrnament(ctx, width, height);
    this.drawCopy(ctx, width, height);
    if (this.ready) this.player.draw(ctx, COLORS, this.elapsed);
    else this.drawLoading(ctx, width, height);
  }

  drawGrid(ctx, width, height) {
    const spacing = 42;
    ctx.save();
    ctx.strokeStyle = "rgba(160, 181, 154, 0.045)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x + .5, 0);
      ctx.lineTo(x + .5, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y + .5);
      ctx.lineTo(width, y + .5);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawOrnament(ctx, width, height) {
    const centerX = width * .74;
    const centerY = height * .48;
    const radius = Math.min(width, height) * .27;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.strokeStyle = COLORS.faint;
    ctx.lineWidth = 1;
    [1, .84, .56].forEach((scale) => {
      ctx.beginPath();
      ctx.arc(0, 0, radius * scale, -.9, 1.9);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-radius * .82, radius * .53);
    ctx.lineTo(radius * .72, -radius * .68);
    ctx.lineTo(radius * .47, radius * .8);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    [[0, -radius], [radius * .84, radius * .54], [-radius * .75, radius * .57]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  drawCopy(ctx, width, height) {
    const compact = width < 620;
    const left = compact ? 28 : Math.max(54, width * .09);
    const centerY = height * .48;
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COLORS.gold;
    ctx.font = "500 10px 'DM Mono', Consolas, monospace";
    ctx.letterSpacing = "2px";
    ctx.fillText("FIELD STUDY  /  0993", left, centerY - 92);

    ctx.fillStyle = COLORS.pale;
    ctx.font = `500 ${compact ? 35 : Math.min(58, width * .065)}px Manrope, 'Segoe UI', sans-serif`;
    ctx.letterSpacing = compact ? "-1px" : "-2px";
    ctx.fillText("Jade", left - 2, centerY - 20);
    ctx.fillText("Pantograph", left - 2, centerY + 35);

    ctx.fillStyle = COLORS.muted;
    ctx.font = "400 12px Manrope, 'Segoe UI', sans-serif";
    ctx.letterSpacing = "0px";
    ctx.fillText("A quiet space for precision and discovery.", left, centerY + 71);

    const ruleY = centerY + 111;
    ctx.strokeStyle = "rgba(201, 169, 106, .34)";
    ctx.beginPath();
    ctx.moveTo(left, ruleY);
    ctx.lineTo(left + Math.min(230, width * .42), ruleY);
    ctx.stroke();

    ctx.fillStyle = this.ready ? "#a8bd91" : COLORS.gold;
    ctx.font = "500 9px 'DM Mono', Consolas, monospace";
    ctx.letterSpacing = "1px";
    ctx.fillText(this.ready ? "SYSTEM READY" : "INITIALIZING SYSTEM", left, ruleY + 25);

    if (this.ready) {
      ctx.fillStyle = COLORS.muted;
      ctx.font = "400 10px 'DM Mono', Consolas, monospace";
      ctx.letterSpacing = "0px";
      ctx.fillText("ARROW KEYS TO MOVE   ·   CLICK TO PLACE", left, ruleY + 48);
    }

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(201, 169, 106, .55)";
    ctx.font = "400 9px 'DM Mono', Consolas, monospace";
    ctx.letterSpacing = "1px";
    ctx.fillText(`${String(this.levels.length).padStart(2, "0")} STUDIES AVAILABLE`, width - 25, height - 23);
    ctx.restore();
  }

  drawLoading(ctx, width, height) {
    const x = width * .09;
    const y = height - 53;
    const barWidth = Math.min(150, width * .35);
    ctx.save();
    ctx.fillStyle = "rgba(201, 169, 106, .13)";
    ctx.fillRect(x, y, barWidth, 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(x, y, barWidth * this.loading, 2);
    ctx.restore();
  }
}
