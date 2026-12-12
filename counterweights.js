const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const paths = [
  {
    id: "gate-stone",
    axis: "x",
    start: .52,
    end: .86,
    cross: .54,
    size: [.1, .14],
    period: 8.5,
    phase: 0
  },
  {
    id: "pillar-stone",
    axis: "y",
    start: .27,
    end: .64,
    cross: .69,
    size: [.11, .13],
    period: 10,
    phase: .34
  },
  {
    id: "jade-stone",
    axis: "x",
    start: .6,
    end: .9,
    cross: .7,
    size: [.095, .12],
    period: 7.5,
    phase: .61
  }
];

const finalePaths = [
  {
    id: "final-gate-counterweight",
    axis: "x",
    start: .24,
    end: .62,
    cross: .57,
    size: [.085, .13],
    period: 9.2,
    phase: .12
  },
  {
    id: "final-pillar-counterweight",
    axis: "y",
    start: .24,
    end: .61,
    cross: .48,
    size: [.09, .12],
    period: 10.5,
    phase: .31
  },
  {
    id: "final-bridge-counterweight",
    axis: "x",
    start: .36,
    end: .88,
    cross: .67,
    size: [.08, .11],
    period: 8.1,
    phase: .58
  },
  {
    id: "final-vault-counterweight",
    axis: "y",
    start: .31,
    end: .7,
    cross: .79,
    size: [.085, .12],
    period: 11,
    phase: .77
  }
];

export class CounterweightSystem {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.elapsed = 0;
    this.warningDuration = 1.2;
    this.weights = [];
  }

  configure(width, height, levelId = 4) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      this.weights = [];
      this.width = 0;
      this.height = 0;
      return;
    }

    this.width = width;
    this.height = height;
    const activePaths = levelId === 5 ? finalePaths : paths;
    this.weights = activePaths.map((path) => ({
      ...path,
      width: path.size[0] * width,
      height: path.size[1] * height,
      x: 0,
      y: 0,
      warning: false,
      direction: 1
    }));
    this.update(this.elapsed);
  }

  update(elapsed) {
    if (!Number.isFinite(elapsed) || elapsed < 0) {
      throw new RangeError("Counterweight time must be a non-negative number.");
    }
    this.elapsed = elapsed;
    for (const weight of this.weights) {
      const cycle = (elapsed / weight.period + weight.phase) % 1;
      const outbound = cycle < .5;
      const progress = outbound ? cycle * 2 : 2 * (1 - cycle);
      const secondsToTurn = (outbound ? .5 - cycle : 1 - cycle) * weight.period;
      const start = weight.start * (weight.axis === "x" ? this.width : this.height);
      const end = weight.end * (weight.axis === "x" ? this.width : this.height);
      const position = start + (end - start) * progress;

      weight.direction = outbound ? 1 : -1;
      weight.warning = secondsToTurn <= this.warningDuration;
      if (weight.axis === "x") {
        weight.x = position;
        weight.y = weight.cross * this.height;
      } else {
        weight.x = weight.cross * this.width;
        weight.y = position;
      }
    }
  }

  getWarningLabel() {
    return this.weights.some((weight) => weight.warning)
      ? "COUNTERWEIGHT TURNING"
      : "COUNTERWEIGHTS MOVING";
  }

  isWarningActive() {
    return this.weights.some((weight) => weight.warning);
  }

  getBlockingWeight(point, padding = 8) {
    if (!point) return null;
    return this.weights.find((weight) =>
      point.x >= weight.x - padding
      && point.x <= weight.x + weight.width + padding
      && point.y >= weight.y - padding
      && point.y <= weight.y + weight.height + padding
    ) || null;
  }

  overlapsPlayer(player, weight, centerX = player.x) {
    const playerLeft = centerX - player.width / 2;
    const playerRight = centerX + player.width / 2;
    const playerTop = player.y - player.height;
    return playerRight > weight.x
      && playerLeft < weight.x + weight.width
      && player.y > weight.y
      && playerTop < weight.y + weight.height;
  }

  resolvePlayerCollision(player) {
    const obstruction = this.weights.find((weight) => this.overlapsPlayer(player, weight));
    if (!obstruction) return false;

    const minX = player.width / 2;
    const maxX = this.width - player.width / 2;
    const candidates = [
      obstruction.x - player.width / 2 - 1,
      obstruction.x + obstruction.width + player.width / 2 + 1
    ];
    for (let step = 1; step < 100; step += 1) {
      candidates.push(this.width * step / 100);
    }
    const nearestSafeX = candidates
      .map((x) => clamp(x, minX, maxX))
      .filter((x) => this.weights.every((weight) => !this.overlapsPlayer(player, weight, x)))
      .sort((first, second) => Math.abs(first - player.x) - Math.abs(second - player.x))[0];

    if (nearestSafeX !== undefined) {
      player.x = nearestSafeX;
      player.velocityX = 0;
    }
    return true;
  }

  draw(ctx, elapsed = this.elapsed) {
    const unit = Math.max(.55, Math.min(this.width / 1200, this.height / 700));
    for (const weight of this.weights) {
      const centerX = weight.x + weight.width / 2;
      const chainTop = this.height * .12;
      const pulse = weight.warning ? .5 + .5 * Math.sin(elapsed * 18) : 0;

      ctx.save();
      ctx.strokeStyle = weight.warning
        ? `rgba(242, 174, 83, ${.55 + pulse * .4})`
        : "rgba(187, 176, 142, .65)";
      ctx.lineWidth = Math.max(1, 2 * unit);
      ctx.setLineDash([6 * unit, 5 * unit]);
      ctx.beginPath();
      ctx.moveTo(centerX, chainTop);
      ctx.lineTo(centerX, weight.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(5, 10, 9, .38)";
      ctx.fillRect(weight.x + 4 * unit, weight.y + weight.height, weight.width, 7 * unit);
      const stone = ctx.createLinearGradient(weight.x, weight.y, weight.x + weight.width, weight.y + weight.height);
      stone.addColorStop(0, "#777466");
      stone.addColorStop(.42, "#4b5048");
      stone.addColorStop(1, "#292f2d");
      ctx.fillStyle = stone;
      ctx.strokeStyle = weight.warning ? "#edbd72" : "rgba(212, 194, 146, .78)";
      ctx.lineWidth = Math.max(1, unit);
      ctx.beginPath();
      ctx.roundRect(weight.x, weight.y, weight.width, weight.height, 5 * unit);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(22, 30, 27, .88)";
      ctx.lineWidth = Math.max(1, 2 * unit);
      ctx.beginPath();
      ctx.moveTo(weight.x + weight.width * .32, weight.y + weight.height * .2);
      ctx.lineTo(weight.x + weight.width * .47, weight.y + weight.height * .43);
      ctx.lineTo(weight.x + weight.width * .38, weight.y + weight.height * .67);
      ctx.moveTo(weight.x + weight.width * .7, weight.y + weight.height * .28);
      ctx.lineTo(weight.x + weight.width * .57, weight.y + weight.height * .48);
      ctx.stroke();

      ctx.fillStyle = "#bda66f";
      ctx.fillRect(weight.x + weight.width * .18, weight.y + weight.height * .1, weight.width * .64, 3 * unit);
      ctx.fillRect(weight.x + weight.width * .18, weight.y + weight.height * .84, weight.width * .64, 3 * unit);

      if (weight.warning) {
        ctx.fillStyle = `rgba(255, 207, 123, ${.62 + pulse * .38})`;
        ctx.shadowColor = "#e3a850";
        ctx.shadowBlur = 10 * unit;
        ctx.beginPath();
        ctx.arc(centerX, weight.y - 9 * unit, 8 * unit, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#302719";
        ctx.font = `bold ${11 * unit}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", centerX, weight.y - 9 * unit);
      }
      ctx.restore();
    }
  }
}
