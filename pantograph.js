const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (first, second) => Math.hypot(second.x - first.x, second.y - first.y);

export class Pantograph {
  constructor(ratio = 2, secondRatio = 1.5, threeNodeEnabled = false, thirdRatio = 1.5, fourNodeEnabled = false) {
    this.ratio = 1;
    this.secondRatio = 1.5;
    this.thirdRatio = 1.5;
    this.threeNodeEnabled = false;
    this.fourNodeEnabled = false;
    this.width = 0;
    this.height = 0;
    this.bounds = { left: 0, right: 0, top: 0, bottom: 0 };
    this.anchor = { x: 0, y: 0 };
    this.nodeA = { x: 0, y: 0 };
    this.nodeRadius = 12;
    this.selectedNode = null;
    this.hoveredNode = null;
    this.pulseNodeId = null;
    this.pulseTime = 0;
    this.alignmentState = "idle";
    this.dragging = false;
    this.pointerOffset = { x: 0, y: 0 };
    this.particles = [];
    this.randomSeed = 37;
    this.setRatios(ratio, secondRatio, threeNodeEnabled, thirdRatio, fourNodeEnabled);
  }

  setRatio(ratio) {
    if (!Number.isFinite(ratio) || ratio < .25 || ratio > 4) {
      throw new RangeError("Pantograph ratio must be between 0.25:1 and 4:1.");
    }
    this.ratio = ratio;
    if (this.width && this.height) this.constrainNodeA();
  }

  setRatios(
    firstRatio,
    secondRatio = this.secondRatio,
    threeNodeEnabled = this.threeNodeEnabled,
    thirdRatio = this.thirdRatio,
    fourNodeEnabled = this.fourNodeEnabled
  ) {
    if (typeof threeNodeEnabled !== "boolean" || typeof fourNodeEnabled !== "boolean") {
      throw new TypeError("Pantograph node modes must be booleans.");
    }
    if (fourNodeEnabled && !threeNodeEnabled) {
      throw new TypeError("Four-node mode requires all earlier linkage nodes.");
    }
    if (![secondRatio, thirdRatio].every((ratio) => Number.isFinite(ratio) && ratio >= .25 && ratio <= 4)) {
      throw new RangeError("Pantograph linkage ratios must be between 0.25:1 and 4:1.");
    }
    this.ratio = 1;
    this.setRatio(firstRatio);
    this.secondRatio = secondRatio;
    this.thirdRatio = thirdRatio;
    this.threeNodeEnabled = threeNodeEnabled;
    this.fourNodeEnabled = fourNodeEnabled;
    if (this.width && this.height) this.resize(this.width, this.height);
  }

  getRatio() {
    return this.ratio;
  }

  getEffectiveRatio() {
    return this.ratio
      * (this.threeNodeEnabled ? this.secondRatio : 1)
      * (this.fourNodeEnabled ? this.thirdRatio : 1);
  }

  getRatioLabel() {
    const format = (ratio) => Number.isInteger(ratio)
      ? String(ratio)
      : ratio.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
    if (this.fourNodeEnabled) {
      return `${format(this.ratio)}:1 × ${format(this.secondRatio)}:1 × ${format(this.thirdRatio)}:1 = ${format(this.getEffectiveRatio())}:1`;
    }
    if (!this.threeNodeEnabled) return `${format(this.ratio)}:1`;
    return `${format(this.ratio)}:1 × ${format(this.secondRatio)}:1 = ${format(this.getEffectiveRatio())}:1`;
  }

  getOutputNodeId() {
    return this.fourNodeEnabled ? "D" : this.threeNodeEnabled ? "C" : "B";
  }

  resize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      return;
    }
    const previousWidth = this.width;
    const previousHeight = this.height;
    const normalizedA = previousWidth && previousHeight
      ? { x: this.nodeA.x / previousWidth, y: this.nodeA.y / previousHeight }
      : null;

    this.width = width;
    this.height = height;
    this.nodeRadius = clamp(width / 75, 9, 15);
    this.anchor = { x: width * .26, y: height * .55 };
    this.bounds = {
      left: width * .12,
      right: width * (this.threeNodeEnabled ? .95 : .82),
      top: this.fourNodeEnabled ? Math.max(64, height * .12) : Math.max(112, height * .28),
      bottom: height * .84
    };
    if (normalizedA) {
      this.nodeA = { x: normalizedA.x * width, y: normalizedA.y * height };
    } else {
      this.nodeA = { x: width * .39, y: height * .48 };
    }
    this.constrainNodeA();
  }

  getInputBounds() {
    const { left, right, top, bottom } = this.bounds;
    const effectiveRatio = this.getEffectiveRatio();
    return {
      left: Math.max(left, this.anchor.x + (left - this.anchor.x) / effectiveRatio),
      right: Math.min(right, this.anchor.x + (right - this.anchor.x) / effectiveRatio),
      top: Math.max(top, this.anchor.y + (top - this.anchor.y) / effectiveRatio),
      bottom: Math.min(bottom, this.anchor.y + (bottom - this.anchor.y) / effectiveRatio)
    };
  }

  constrainNodeA() {
    const inputBounds = this.getInputBounds();
    this.nodeA.x = clamp(this.nodeA.x, inputBounds.left, inputBounds.right);
    this.nodeA.y = clamp(this.nodeA.y, inputBounds.top, inputBounds.bottom);
  }

  reset() {
    if (!this.width || !this.height) return;
    this.nodeA = { x: this.width * .39, y: this.height * .48 };
    this.constrainNodeA();
    this.selectedNode = null;
    this.hoveredNode = null;
    this.pulseNodeId = null;
    this.pulseTime = 0;
    this.alignmentState = "idle";
    this.dragging = false;
    this.pointerOffset = { x: 0, y: 0 };
    this.particles.length = 0;
  }

  getNodeB() {
    return {
      x: this.anchor.x + (this.nodeA.x - this.anchor.x) * this.ratio,
      y: this.anchor.y + (this.nodeA.y - this.anchor.y) * this.ratio
    };
  }

  getNodeC() {
    if (!this.threeNodeEnabled) return null;
    const nodeB = this.getNodeB();
    return {
      x: this.anchor.x + (nodeB.x - this.anchor.x) * this.secondRatio,
      y: this.anchor.y + (nodeB.y - this.anchor.y) * this.secondRatio
    };
  }

  getNodeD() {
    if (!this.fourNodeEnabled) return null;
    const nodeC = this.getNodeC();
    return {
      x: this.anchor.x + (nodeC.x - this.anchor.x) * this.thirdRatio,
      y: this.anchor.y + (nodeC.y - this.anchor.y) * this.thirdRatio
    };
  }

  getOutputNode() {
    return this.getNodeD() || this.getNodeC() || this.getNodeB();
  }

  hitTest(point) {
    const candidates = [
      { id: "A", point: this.nodeA },
      { id: "B", point: this.getNodeB() }
    ];
    const nodeC = this.getNodeC();
    if (nodeC) candidates.push({ id: "C", point: nodeC });
    const nodeD = this.getNodeD();
    if (nodeD) candidates.push({ id: "D", point: nodeD });
    const nearest = candidates
      .map((candidate) => ({ ...candidate, distance: distance(point, candidate.point) }))
      .filter((candidate) => candidate.distance <= this.nodeRadius * 1.65)
      .sort((first, second) => first.distance - second.distance)[0];
    return nearest ? nearest.id : null;
  }

  beginDrag(point) {
    const node = this.hitTest(point);
    if (!node) return null;
    this.selectedNode = node;
    this.dragging = node === "A";
    if (this.dragging) {
      this.pointerOffset = { x: this.nodeA.x - point.x, y: this.nodeA.y - point.y };
    }
    return node;
  }

  dragTo(x, y) {
    if (!this.dragging) return false;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      throw new RangeError("Pantograph input coordinates must be finite.");
    }
    const inputX = x + this.pointerOffset.x;
    const inputY = y + this.pointerOffset.y;
    const inputBounds = this.getInputBounds();
    const next = {
      x: clamp(inputX, inputBounds.left, inputBounds.right),
      y: clamp(inputY, inputBounds.top, inputBounds.bottom)
    };
    const movement = distance(this.nodeA, next);
    this.nodeA.x = next.x;
    this.nodeA.y = next.y;
    if (movement > 1) this.emitParticles(movement);
    return movement > 0;
  }

  endDrag() {
    this.dragging = false;
    this.pointerOffset = { x: 0, y: 0 };
  }

  pulseNode(node) {
    if (node !== "A" && node !== "B" && node !== "C" && node !== "D") {
      throw new TypeError("Pantograph pulse requires a valid linkage node.");
    }
    this.pulseNodeId = node;
    this.pulseTime = .9;
  }

  setHoveredNode(node) {
    if (node !== null && node !== "A" && node !== "B" && node !== "C" && node !== "D") {
      throw new TypeError("Pantograph hover requires a valid linkage node or null.");
    }
    this.hoveredNode = node;
  }

  setAlignmentState(state) {
    if (!["idle", "aligned", "misaligned"].includes(state)) {
      throw new TypeError("Pantograph alignment must be idle, aligned, or misaligned.");
    }
    this.alignmentState = state;
  }

  emitParticles(movement) {
    const count = Math.min(5, Math.max(1, Math.floor(movement / (this.nodeRadius * 1.4))));
    for (let index = 0; index < count; index += 1) {
      this.randomSeed = (this.randomSeed * 16807) % 2147483647;
      this.particles.push({
        progress: index / count,
        speed: .65 + (this.randomSeed / 2147483647) * .55,
        size: 1.4 + (this.randomSeed % 100) / 100
      });
    }
    if (this.particles.length > 32) this.particles.splice(0, this.particles.length - 32);
  }

  update(delta) {
    this.pulseTime = Math.max(0, this.pulseTime - delta);
    if (this.pulseTime === 0) this.pulseNodeId = null;
    for (const particle of this.particles) particle.progress += delta * particle.speed;
    this.particles = this.particles.filter((particle) => particle.progress < 1);
  }

  drawLink(ctx, first, second, scale) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(224, 185, 102, .9)";
    ctx.lineWidth = 9 * scale;
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    ctx.lineTo(second.x, second.y);
    ctx.stroke();
    ctx.strokeStyle = "#24573e";
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    ctx.lineTo(second.x, second.y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(210, 235, 182, .72)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(first.x, first.y - scale);
    ctx.lineTo(second.x, second.y - scale);
    ctx.stroke();
    ctx.restore();
  }

  drawNode(ctx, point, label, selected, hovered, special, scale, elapsed, alignment = "idle") {
    const aligned = alignment === "aligned";
    const misaligned = alignment === "misaligned";
    const emphasized = selected || hovered || special || aligned || misaligned;
    const radius = this.nodeRadius * (emphasized ? 1.1 : 1);
    const pulse = special
      ? 1 + Math.sin(elapsed * 9) * .12
      : aligned ? 1 + Math.sin(elapsed * 5) * .05
        : selected ? 1 + Math.sin(elapsed * 5) * .08
        : hovered ? 1 + Math.sin(elapsed * 6) * .05 : 1;
    const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius * 2.8);
    glow.addColorStop(0, special || aligned
      ? "rgba(255, 224, 139, .62)"
      : misaligned
        ? "rgba(255, 133, 104, .5)"
        : selected ? "rgba(133, 239, 177, .42)" : "rgba(93, 197, 138, .28)");
    glow.addColorStop(1, "rgba(93, 197, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius * 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#163b2d";
    ctx.strokeStyle = special || aligned
      ? "#fff0bc"
      : misaligned ? "#ff9d80" : selected || hovered ? "#f5d992" : "#c5a85f";
    ctx.lineWidth = emphasized ? 3 * scale : 2 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8de1a6";
    ctx.beginPath();
    ctx.arc(0, 0, radius * .57, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(241, 252, 206, .9)";
    ctx.beginPath();
    ctx.arc(-radius * .18, -radius * .22, radius * .17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `500 ${Math.max(8, 9 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillStyle = emphasized ? "#f3db9f" : "rgba(239, 233, 202, .9)";
    ctx.fillText(label, point.x, point.y + radius + 14 * scale);
    ctx.restore();
  }

  draw(ctx, elapsed) {
    if (!this.width || !this.height) return;
    const scale = clamp(this.width / 1100, .8, 1.15);
    const nodeB = this.getNodeB();
    const nodeC = this.getNodeC();
    const nodeD = this.getNodeD();
    const output = nodeD || nodeC || nodeB;
    const bounds = this.bounds;
    const dx = output.x - this.anchor.x;
    const dy = output.y - this.anchor.y;
    const length = Math.hypot(dx, dy) || 1;
    const perpendicular = { x: -dy / length, y: dx / length };
    const railOffset = 9 * scale;
    const offsetPoint = (point, side) => ({
      x: point.x + perpendicular.x * railOffset * side,
      y: point.y + perpendicular.y * railOffset * side
    });

    ctx.save();
    ctx.fillStyle = "rgba(5, 23, 16, .055)";
    ctx.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
    ctx.setLineDash([5 * scale, 7 * scale]);
    ctx.strokeStyle = "rgba(218, 187, 116, .28)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.strokeRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
    ctx.setLineDash([]);

    const segments = nodeD
      ? [[this.anchor, nodeB], [nodeB, nodeC], [nodeC, nodeD]]
      : nodeC
        ? [[this.anchor, nodeB], [nodeB, nodeC]]
      : [[this.anchor, output]];
    for (const [first, second] of segments) {
      for (const side of [-1, 1]) {
        this.drawLink(ctx, offsetPoint(first, side), offsetPoint(second, side), scale);
      }
    }
    for (let index = 0; index < segments.length; index += 1) {
      const [first, second] = segments[index];
      const progress = (elapsed * .22 + index / segments.length) % 1;
      const x = first.x + (second.x - first.x) * progress;
      const y = first.y + (second.y - first.y) * progress;
      ctx.save();
      ctx.globalAlpha = .58;
      ctx.fillStyle = "#f4d98e";
      ctx.shadowColor = "#f4d98e";
      ctx.shadowBlur = 8 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const linkageNodes = nodeD
      ? [this.anchor, this.nodeA, nodeB, nodeC, nodeD]
      : nodeC ? [this.anchor, this.nodeA, nodeB, nodeC] : [this.anchor, this.nodeA, output];
    for (const point of linkageNodes) {
      this.drawLink(ctx, offsetPoint(point, -1), offsetPoint(point, 1), scale);
    }

    ctx.save();
    ctx.strokeStyle = "rgba(119, 234, 162, .46)";
    ctx.lineWidth = 2 * scale;
    ctx.setLineDash([3 * scale, 5 * scale]);
    for (const [first, second] of nodeD
      ? [[this.nodeA, nodeB], [nodeB, nodeC], [nodeC, nodeD]]
      : nodeC
        ? [[this.nodeA, nodeB], [nodeB, nodeC]]
      : [[this.nodeA, output]]) {
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      ctx.lineTo(second.x, second.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    for (const particle of this.particles) {
      const x = this.nodeA.x + (output.x - this.nodeA.x) * particle.progress;
      const y = this.nodeA.y + (output.y - this.nodeA.y) * particle.progress;
      const radius = particle.size * scale;
      ctx.fillStyle = `rgba(220, 247, 169, ${1 - particle.progress})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const plaqueWidth = Math.min((nodeD ? 420 : nodeC ? 340 : 230) * scale, this.width * .88);
    const plaqueHeight = 48 * scale;
    const plaqueX = (this.width - plaqueWidth) / 2;
    const plaqueY = bounds.top + 6 * scale;
    ctx.fillStyle = "rgba(7, 27, 20, .88)";
    ctx.strokeStyle = "rgba(211, 176, 105, .62)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.roundRect(plaqueX, plaqueY, plaqueWidth, plaqueHeight, 5 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#e9d39b";
    ctx.font = `500 ${Math.max(8, 9 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(`PANTOGRAPH  ·  SCALE ${this.getRatioLabel()}`, this.width / 2, plaqueY + 17 * scale);
    ctx.fillStyle = "#c7d1b3";
    ctx.font = `${Math.max(7, 8 * scale)}px 'DM Mono', Consolas, monospace`;
    const selected = this.selectedNode ? `NODE ${this.selectedNode} SELECTED` : "SELECT NODE A";
    const movement = this.dragging ? "MOVING" : "STABLE";
    const linkedStatus = nodeD
      ? "NODE A → B → C → D OUTPUT"
      : nodeC ? "NODE B → NODE C OUTPUT" : "NODE B LINKED";
    ctx.fillText(`${selected}  ·  ${linkedStatus}  ·  ${movement}`, this.width / 2, plaqueY + 34 * scale);
    const fixedAnchor = { ...this.anchor };
    const pivotRadius = this.nodeRadius * .78;
    ctx.fillStyle = "#b99452";
    ctx.strokeStyle = "#f0d48b";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(fixedAnchor.x, fixedAnchor.y, pivotRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5df9e";
    ctx.beginPath();
    ctx.arc(fixedAnchor.x, fixedAnchor.y, pivotRadius * .3, 0, Math.PI * 2);
    ctx.fill();

    this.drawNode(ctx, this.nodeA, "NODE A", this.selectedNode === "A", this.hoveredNode === "A", this.pulseNodeId === "A" && this.pulseTime > 0, scale, elapsed);
    this.drawNode(ctx, nodeB, "NODE B", this.selectedNode === "B", this.hoveredNode === "B", this.pulseNodeId === "B" && this.pulseTime > 0, scale, elapsed, this.getOutputNodeId() === "B" ? this.alignmentState : "idle");
    if (nodeC) {
      this.drawNode(ctx, nodeC, "NODE C", this.selectedNode === "C", this.hoveredNode === "C", this.pulseNodeId === "C" && this.pulseTime > 0, scale, elapsed, this.getOutputNodeId() === "C" ? this.alignmentState : "idle");
    }
    if (nodeD) {
      this.drawNode(ctx, nodeD, "NODE D", this.selectedNode === "D", this.hoveredNode === "D", this.pulseNodeId === "D" && this.pulseTime > 0, scale, elapsed, this.getOutputNodeId() === "D" ? this.alignmentState : "idle");
    }
    ctx.restore();
  }
}
