const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (first, second) => Math.hypot(second.x - first.x, second.y - first.y);

export class PolarityPuzzle {
  constructor() {
    this.round = 0;
    this.width = 0;
    this.height = 0;
    this.bounds = { left: 0, right: 0, top: 0, bottom: 0 };
    this.blockRadius = 16;
    this.blocks = [];
    this.connections = [];
    this.additionalConnectionPoints = [];
    this.usedConnectionPointIds = new Set();
    this.pendingBlockId = null;
    this.draggingBlockId = null;
    this.feedback = null;
    this.feedbackTime = 0;
    this.warningPoint = null;
    this.warningTime = 0;
    this.pulseBlockId = null;
    this.pulseTime = 0;
    this.hoveredBlockId = null;
  }

  resize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
    const previousWidth = this.width;
    const previousHeight = this.height;
    this.width = width;
    this.height = height;
    this.blockRadius = clamp(width / 62, 12, 18);
    this.bounds = {
      left: width * .08,
      right: width * .92,
      top: Math.max(128, height * .3),
      bottom: height * .88
    };

    if (!previousWidth || !previousHeight || !this.blocks.length) {
      this.createBlocks();
      return;
    }

    this.blocks.forEach((block) => {
      block.x *= width / previousWidth;
      block.y *= height / previousHeight;
      block.homeX *= width / previousWidth;
      block.homeY *= height / previousHeight;
      block.radius = this.blockRadius;
    });
    this.clampBlocks();
  }

  createBlocks() {
    const positions = [
      { polarity: 1, x: .16, y: .62 },
      { polarity: -1, x: .84, y: .62 },
      { polarity: 1, x: .16, y: .78 },
      { polarity: -1, x: .84, y: .78 }
    ];
    this.blocks = positions.map((position, index) => {
      const block = {
        id: `jade-${position.polarity > 0 ? "positive" : "negative"}-${index + 1}`,
        polarity: position.polarity,
        x: this.width * position.x,
        y: this.height * position.y,
        homeX: this.width * position.x,
        homeY: this.height * position.y,
        targetX: this.width * position.x,
        targetY: this.height * position.y,
        radius: this.blockRadius,
        selected: false,
        docked: false,
        connected: false,
        dockSlot: null,
        connectionPointId: null
      };
      return block;
    });
    this.clampBlocks();
  }

  reset() {
    this.round += 1;
    this.connections = [];
    this.usedConnectionPointIds.clear();
    this.pendingBlockId = null;
    this.draggingBlockId = null;
    this.feedback = null;
    this.feedbackTime = 0;
    this.warningPoint = null;
    this.warningTime = 0;
    this.pulseBlockId = null;
    this.pulseTime = 0;
    this.hoveredBlockId = null;
    this.blocks.forEach((block) => {
      block.x = block.homeX;
      block.y = block.homeY;
      block.targetX = block.homeX;
      block.targetY = block.homeY;
      block.selected = false;
      block.docked = false;
      block.connected = false;
      block.dockSlot = null;
      block.connectionPointId = null;
    });
  }

  setAdditionalConnectionPoints(points) {
    if (!Array.isArray(points)) {
      throw new TypeError("Additional bridge points must be an array.");
    }
    const ids = new Set();
    this.additionalConnectionPoints = points.map((point) => {
      if (!point || typeof point.id !== "string" || point.id.trim().length === 0
        || point.id === "pantograph" || typeof point.label !== "string" || point.label.trim().length === 0
        || !Number.isFinite(point.x) || !Number.isFinite(point.y) || ids.has(point.id)) {
        throw new TypeError("Each bridge point requires a unique ID, label, and finite position.");
      }
      ids.add(point.id);
      return { id: point.id, label: point.label, x: point.x, y: point.y };
    });
  }

  getConnectionPoints(output) {
    return [
      { id: "pantograph", label: "PANTOGRAPH SEAL", x: output.x, y: output.y },
      ...this.additionalConnectionPoints
    ];
  }

  clampBlocks() {
    this.blocks.forEach((block) => {
      block.x = clamp(block.x, this.bounds.left + block.radius, this.bounds.right - block.radius);
      block.y = clamp(block.y, this.bounds.top + block.radius, this.bounds.bottom - block.radius);
      block.homeX = clamp(block.homeX, this.bounds.left + block.radius, this.bounds.right - block.radius);
      block.homeY = clamp(block.homeY, this.bounds.top + block.radius, this.bounds.bottom - block.radius);
    });
  }

  hitTest(point) {
    return this.blocks.find((block) =>
      distance(point, block) <= block.radius * 1.65
    ) || null;
  }

  beginDrag(point) {
    const block = this.hitTest(point);
    if (!block) return null;
    if (block.connected) return { type: "connected", block };
    this.blocks.forEach((item) => { item.selected = item === block; });
    if (block.docked && this.pendingBlockId === block.id) {
      this.pendingBlockId = null;
      block.docked = false;
      block.dockSlot = null;
    }
    this.draggingBlockId = block.id;
    return { type: "selected", block };
  }

  dragTo(x, y) {
    const block = this.blocks.find((item) => item.id === this.draggingBlockId);
    if (!block) return false;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      throw new RangeError("Jade block coordinates must be finite.");
    }
    const nextX = clamp(x, this.bounds.left + block.radius, this.bounds.right - block.radius);
    const nextY = clamp(y, this.bounds.top + block.radius, this.bounds.bottom - block.radius);
    const moved = Math.hypot(block.x - nextX, block.y - nextY) > .25;
    block.x = nextX;
    block.y = nextY;
    block.targetX = nextX;
    block.targetY = nextY;
    return moved;
  }

  cancelDrag(snapshot) {
    const block = this.blocks.find((item) => item.id === this.draggingBlockId);
    this.draggingBlockId = null;
    if (!block || !snapshot || snapshot.id !== block.id) return;
    block.x = snapshot.x;
    block.y = snapshot.y;
    block.targetX = snapshot.targetX;
    block.targetY = snapshot.targetY;
    block.docked = snapshot.docked;
    block.dockSlot = snapshot.dockSlot;
    block.connectionPointId = snapshot.connectionPointId;
    block.selected = snapshot.selected;
    this.pendingBlockId = snapshot.pendingBlockId;
  }

  getDockMetrics(output, outputRadius) {
    const separation = block => Math.max(
      26,
      block.radius + outputRadius + 7
    );
    const radius = this.blockRadius;
    const offset = separation({ radius });
    const pairHalfWidth = offset + radius;
    const centerX = clamp(
      output.x,
      this.bounds.left + pairHalfWidth,
      this.bounds.right - pairHalfWidth
    );
    const centerY = clamp(
      output.y,
      this.bounds.top + radius,
      this.bounds.bottom - radius
    );
    return {
      offset,
      connectionRadius: offset + radius + 8,
      slots: [
        { x: centerX - offset, y: centerY },
        { x: centerX + offset, y: centerY }
      ]
    };
  }

  endDrag(output, outputRadius, canUseStation = () => true) {
    if (typeof canUseStation !== "function") {
      throw new TypeError("Polarity station validation must be a function.");
    }
    const block = this.blocks.find((item) => item.id === this.draggingBlockId);
    this.draggingBlockId = null;
    if (!block) return { type: "none" };

    const candidates = this.getConnectionPoints(output)
      .map((point) => ({ point, metrics: this.getDockMetrics(point, outputRadius) }))
      .map((candidate) => ({
        ...candidate,
        distance: distance(block, candidate.point)
      }))
      .filter((candidate) => candidate.distance <= candidate.metrics.connectionRadius)
      .sort((first, second) => first.distance - second.distance);
    const station = candidates.length ? candidates[0].point : null;
    if (!station) {
      block.docked = false;
      block.dockSlot = null;
      block.connectionPointId = null;
      this.setFeedback("Move a block to a glowing pantograph or bridge connection ring.", "info");
      return { type: "released", message: this.feedback };
    }
    if (!canUseStation(station)) {
      block.x = block.homeX;
      block.y = block.homeY;
      block.targetX = block.homeX;
      block.targetY = block.homeY;
      block.docked = false;
      block.dockSlot = null;
      block.connectionPointId = null;
      block.selected = false;
      this.setFeedback("A counterweight blocks this seal. Wait for a clear window and try again.", "warning");
      return { type: "blocked", stationId: station.id, stationLabel: station.label };
    }
    const { slots } = this.getDockMetrics(station, outputRadius);

    const pending = this.blocks.find((item) => item.id === this.pendingBlockId);
    if (!pending) {
      if (this.usedConnectionPointIds.has(station.id)) {
        block.x = block.homeX;
        block.y = block.homeY;
        block.targetX = block.homeX;
        block.targetY = block.homeY;
        block.selected = false;
        this.setFeedback("That bridge point is already complete. Use the other glowing connection point.", "warning");
        return { type: "station-occupied", stationId: station.id };
      }
      this.pendingBlockId = block.id;
      this.dock(block, 0, slots[0], false, station.id);
      this.setFeedback(`First block docked at ${station.label}. Add the opposite polarity.`, "info");
      return { type: "docked", stationId: station.id, message: this.feedback };
    }

    if (pending.connectionPointId !== station.id) {
      block.x = block.homeX;
      block.y = block.homeY;
      block.targetX = block.homeX;
      block.targetY = block.homeY;
      block.docked = false;
      block.dockSlot = null;
      block.connectionPointId = null;
      block.selected = false;
      const requiredStation = this.getConnectionPoints(output).find((point) => point.id === pending.connectionPointId);
      this.setFeedback(`Finish this pair at ${requiredStation ? requiredStation.label : "its original bridge point"}.`, "warning");
      return { type: "station-mismatch", stationId: station.id };
    }

    if (pending.id === block.id) {
      this.dock(block, 0, slots[0], false, station.id);
      return { type: "docked", message: this.feedback };
    }

    if (pending.polarity === block.polarity) {
      this.warningPoint = { x: block.x, y: block.y };
      this.warningTime = 1.1;
      block.x = block.homeX;
      block.y = block.homeY;
      block.targetX = block.homeX;
      block.targetY = block.homeY;
      block.connectionPointId = null;
      block.selected = false;
      this.setFeedback("Polarity mismatch. Pair a positive with a negative.", "warning");
      return { type: "mismatch", message: this.feedback };
    }

    const positive = pending.polarity > 0 ? pending : block;
    const negative = pending.polarity < 0 ? pending : block;
    const connectionId = `round-${this.round}:${station.id}:${[positive.id, negative.id].sort().join("__")}`;
    const connection = {
      id: connectionId,
      blockIds: [pending.id, block.id],
      connectionPointId: station.id,
      effectTime: 1.5
    };
    this.connections.push(connection);
    this.usedConnectionPointIds.add(station.id);
    this.pendingBlockId = null;
    this.dock(pending, 0, slots[0], true, station.id);
    this.dock(block, 1, slots[1], true, station.id);
    this.setFeedback(
      station.id === "pantograph" ? "Polarity matched! Pantograph bridge complete." : `${station.label} bridge complete!`,
      "success"
    );
    return {
      type: "connected",
      id: connectionId,
      connectionPointId: station.id,
      stationLabel: station.label,
      bridge: station.id !== "pantograph",
      positiveId: positive.id,
      negativeId: negative.id
    };
  }

  dock(block, slot, target, connected = false, connectionPointId = "pantograph") {
    block.docked = true;
    block.connected = connected;
    block.dockSlot = slot;
    block.connectionPointId = connectionPointId;
    block.targetX = target.x;
    block.targetY = target.y;
  }

  setFeedback(message, type) {
    this.feedback = { message, type };
    this.feedbackTime = type === "success" ? 2 : 1.5;
  }

  pulseBlock(blockId) {
    if (!this.blocks.some((block) => block.id === blockId)) return false;
    this.pulseBlockId = blockId;
    this.pulseTime = .9;
    return true;
  }

  setHoveredBlock(blockId) {
    if (blockId !== null && !this.blocks.some((block) => block.id === blockId)) {
      throw new TypeError("Hovered jade block must exist in the polarity puzzle.");
    }
    this.hoveredBlockId = blockId;
  }

  update(delta, output, outputRadius) {
    const smoothing = 1 - Math.exp(-delta * 14);
    for (const block of this.blocks) {
      if (block.docked && block.dockSlot !== null) {
        const point = this.getConnectionPoints(output)
          .find((connectionPoint) => connectionPoint.id === block.connectionPointId);
        if (!point) {
          throw new Error(`Missing polarity connection point '${block.connectionPointId}'.`);
        }
        const { slots } = this.getDockMetrics(point, outputRadius);
        const target = slots[block.dockSlot];
        block.targetX = target.x;
        block.targetY = target.y;
        block.x += (target.x - block.x) * smoothing;
        block.y += (target.y - block.y) * smoothing;
        if (Math.hypot(target.x - block.x, target.y - block.y) < .35) {
          block.x = target.x;
          block.y = target.y;
        }
      }
    }
    this.connections.forEach((connection) => {
      connection.effectTime = Math.max(0, connection.effectTime - delta);
    });
    this.feedbackTime = Math.max(0, this.feedbackTime - delta);
    this.warningTime = Math.max(0, this.warningTime - delta);
    this.pulseTime = Math.max(0, this.pulseTime - delta);
    if (this.pulseTime === 0) this.pulseBlockId = null;
  }

  drawConnectionLine(ctx, connectionPoint, block, elapsed, effectTime, scale) {
    const pulse = .38 + (Math.sin(elapsed * 4) + 1) * .12;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(242, 203, 111, ${effectTime > 0 ? .9 : pulse})`;
    ctx.lineWidth = effectTime > 0 ? 5 * scale : 3 * scale;
    ctx.shadowColor = "#e7bc65";
    ctx.shadowBlur = effectTime > 0 ? 16 * scale : 7 * scale;
    ctx.beginPath();
    ctx.moveTo(connectionPoint.x, connectionPoint.y);
    ctx.lineTo(block.x, block.y);
    ctx.stroke();
    ctx.restore();
  }

  drawConnectionBurst(ctx, point, elapsed, effectTime, scale) {
    if (effectTime <= 0) return;
    const progress = clamp(1 - effectTime / 1.5, 0, 1);
    const alpha = 1 - progress;
    const radius = (4 + progress * 24) * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#b9f1d0";
    ctx.lineWidth = 2 * scale;
    ctx.shadowColor = "#8ee5bc";
    ctx.shadowBlur = 12 * scale;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let spark = 0; spark < 7; spark += 1) {
      const angle = spark * Math.PI * 2 / 7 + elapsed * .8;
      const distanceFromCenter = radius * .78;
      ctx.fillStyle = spark % 2 ? "#9de9ee" : "#f4dc9a";
      ctx.beginPath();
      ctx.arc(
        point.x + Math.cos(angle) * distanceFromCenter,
        point.y + Math.sin(angle) * distanceFromCenter,
        1.5 * scale,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }

  drawBlock(ctx, block, elapsed, scale) {
    const radius = block.radius;
    const positive = block.polarity > 0;
    const special = this.pulseBlockId === block.id && this.pulseTime > 0;
    const hovered = this.hoveredBlockId === block.id;
    const glowColor = positive ? "rgba(110, 231, 153, .34)" : "rgba(99, 164, 255, .36)";
    const edgeColor = positive ? "#dfc26e" : "#75b5ff";
    const fill = ctx.createLinearGradient(block.x - radius, block.y - radius, block.x + radius, block.y + radius);
    if (positive) {
      fill.addColorStop(0, "#75cf8e");
      fill.addColorStop(.5, "#23804e");
      fill.addColorStop(1, "#125239");
    } else {
      fill.addColorStop(0, "#7fc8ff");
      fill.addColorStop(.5, "#386eb5");
      fill.addColorStop(1, "#233f80");
    }

    const selectedPulse = special
      ? 1 + Math.sin(elapsed * 9) * .12
      : block.selected ? 1 + Math.sin(elapsed * 6) * .06
        : 1 + Math.sin(elapsed * 2.2 + (positive ? 0 : Math.PI)) * .018;
    ctx.save();
    ctx.translate(block.x, block.y);
    ctx.scale(selectedPulse, selectedPulse);
    const glow = ctx.createRadialGradient(0, 0, radius * .35, 0, 0, radius * 2.3);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = special || hovered || block.selected ? "#fff0b0" : edgeColor;
    ctx.lineWidth = (special || hovered || block.selected ? 3 : 2) * scale;
    ctx.beginPath();
    ctx.roundRect(-radius, -radius, radius * 2, radius * 2, 5 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = positive ? "rgba(208, 250, 178, .52)" : "rgba(188, 224, 255, .55)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(-radius * .65, -radius * .42);
    ctx.lineTo(radius * .58, radius * .55);
    ctx.moveTo(radius * .58, -radius * .5);
    ctx.lineTo(-radius * .52, radius * .48);
    ctx.stroke();
    ctx.fillStyle = "rgba(8, 24, 21, .46)";
    ctx.beginPath();
    ctx.roundRect(-radius * .56, -radius * .56, radius * 1.12, radius * 1.12, 4 * scale);
    ctx.fill();
    ctx.fillStyle = "#f5edcf";
    ctx.font = `600 ${radius * 1.45}px 'Manrope', 'Segoe UI', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(positive ? "+" : "−", 0, -scale);
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `500 ${Math.max(7, 8 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillStyle = block.connected ? "#f1d899" : "rgba(232, 236, 214, .9)";
    ctx.fillText(positive ? "POSITIVE" : "NEGATIVE", block.x, block.y + radius + 12 * scale);
    ctx.restore();
  }

  draw(ctx, output, outputRadius, elapsed) {
    if (!this.width || !this.height) return;
    const scale = clamp(this.width / 1100, .8, 1.12);
    const connectionPoints = this.getConnectionPoints(output);

    ctx.save();
    for (const point of connectionPoints) {
      const { slots, connectionRadius } = this.getDockMetrics(point, outputRadius);
      const connected = this.usedConnectionPointIds.has(point.id);
      ctx.setLineDash(connected ? [] : [5 * scale, 6 * scale]);
      ctx.strokeStyle = connected ? "rgba(240, 210, 133, .86)" : "rgba(225, 194, 125, .58)";
      ctx.lineWidth = connected ? 2 * scale : Math.max(1, scale);
      ctx.beginPath();
      ctx.arc(point.x, point.y, connectionRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let slot = 0; slot < slots.length; slot += 1) {
        const occupied = this.blocks.some((block) => block.docked
          && block.connectionPointId === point.id && block.dockSlot === slot);
        ctx.strokeStyle = occupied ? "rgba(240, 210, 133, .78)" : "rgba(209, 195, 141, .42)";
        ctx.lineWidth = Math.max(1, scale);
        ctx.beginPath();
        ctx.arc(slots[slot].x, slots[slot].y, this.blockRadius * .78, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (point.id !== "pantograph") {
        ctx.fillStyle = connected ? "#f0d285" : "#e2d3ab";
        ctx.textAlign = "center";
        ctx.font = `500 ${Math.max(6, 7 * scale)}px 'DM Mono', Consolas, monospace`;
        ctx.fillText(point.label, point.x, point.y - connectionRadius - 4 * scale);
      }
    }

    for (const connection of this.connections) {
      const first = this.blocks.find((block) => block.id === connection.blockIds[0]);
      const second = this.blocks.find((block) => block.id === connection.blockIds[1]);
      const point = connectionPoints.find((item) => item.id === connection.connectionPointId);
      if (!point) throw new Error(`Missing polarity connection point '${connection.connectionPointId}'.`);
      if (first) this.drawConnectionLine(ctx, point, first, elapsed, connection.effectTime, scale);
      if (second) this.drawConnectionLine(ctx, point, second, elapsed, connection.effectTime, scale);
      this.drawConnectionBurst(ctx, point, elapsed, connection.effectTime, scale);
    }
    if (this.pendingBlockId) {
      const pending = this.blocks.find((block) => block.id === this.pendingBlockId);
      if (pending) {
        const point = connectionPoints.find((item) => item.id === pending.connectionPointId);
        if (!point) throw new Error(`Missing polarity connection point '${pending.connectionPointId}'.`);
        ctx.strokeStyle = "rgba(226, 190, 108, .7)";
        ctx.lineWidth = 2 * scale;
        ctx.setLineDash([4 * scale, 5 * scale]);
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(pending.x, pending.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    for (const block of this.blocks) this.drawBlock(ctx, block, elapsed, scale);

    if (this.warningTime > 0 && this.warningPoint) {
      const alpha = Math.min(1, this.warningTime * 1.5);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 112, 90, ${alpha})`;
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.arc(this.warningPoint.x, this.warningPoint.y, this.blockRadius * (1.6 + (1 - alpha)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const plateWidth = Math.min(330 * scale, this.width * .86);
    const plateHeight = 28 * scale;
    const plateX = (this.width - plateWidth) / 2;
    const plateY = this.height * .84;
    const message = this.feedbackTime > 0 && this.feedback
      ? this.feedback.message
      : `POLARITY PAIRS  ${this.connections.length} / ${this.blocks.length / 2}  ·  DROP AT A GLOWING BRIDGE POINT`;
    const kind = this.feedbackTime > 0 && this.feedback ? this.feedback.type : "info";
    const textColor = kind === "success" ? "#f2d88f" : kind === "warning" ? "#ffac91" : "#d6dfc4";
    ctx.save();
    ctx.fillStyle = kind === "warning" ? "rgba(56, 20, 17, .9)" : "rgba(7, 27, 20, .84)";
    ctx.strokeStyle = kind === "warning" ? "rgba(255, 126, 97, .72)" : "rgba(211, 176, 105, .52)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.roundRect(plateX, plateY, plateWidth, plateHeight, 5 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${Math.max(7, 8 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(message.toUpperCase(), this.width / 2, plateY + plateHeight / 2);
    ctx.restore();
  }
}
