const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const JADE_PATTERNS = Object.freeze([
  {
    id: "triangle",
    name: "Jade Triangle",
    points: [{ x: .5, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]
  },
  {
    id: "square",
    name: "Garden Pavilion",
    points: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]
  },
  {
    id: "diamond",
    name: "Imperial Diamond",
    points: [{ x: .5, y: 0 }, { x: 1, y: .5 }, { x: .5, y: 1 }, { x: 0, y: .5 }]
  },
  {
    id: "bridge",
    name: "Moon Bridge",
    points: [
      { x: 0, y: .72 }, { x: .16, y: .72 }, { x: .28, y: .35 },
      { x: .5, y: .67 }, { x: .72, y: .35 }, { x: .84, y: .72 },
      { x: 1, y: .72 }, { x: 1, y: 1 }, { x: 0, y: 1 }
    ]
  },
  {
    id: "complex",
    name: "Celestial Lattice",
    points: [
      { x: .5, y: 0 }, { x: .62, y: .35 }, { x: 1, y: .35 },
      { x: .7, y: .58 }, { x: .82, y: 1 }, { x: .5, y: .74 },
      { x: .18, y: 1 }, { x: .3, y: .58 }, { x: 0, y: .35 },
      { x: .38, y: .35 }
    ]
  }
]);

export const CRYSTAL_PATTERNS = Object.freeze([
  {
    id: "crystal-gateway",
    name: "Crystal Gateway",
    points: [
      { x: .5, y: 0 }, { x: .78, y: .16 }, { x: .78, y: .46 },
      { x: 1, y: .62 }, { x: .5, y: 1 }, { x: 0, y: .62 },
      { x: .22, y: .46 }, { x: .22, y: .16 }
    ]
  },
  {
    id: "twin-arch-bridge",
    name: "Twin Arch Bridge",
    points: [
      { x: 0, y: .76 }, { x: .14, y: .76 }, { x: .25, y: .38 },
      { x: .38, y: .76 }, { x: .5, y: .38 }, { x: .62, y: .76 },
      { x: .75, y: .38 }, { x: .86, y: .76 }, { x: 1, y: .76 }
    ]
  },
  {
    id: "courtyard-lattice",
    name: "Courtyard Lattice",
    points: [
      { x: .5, y: 0 }, { x: 1, y: .24 }, { x: .82, y: .5 },
      { x: 1, y: .76 }, { x: .5, y: 1 }, { x: 0, y: .76 },
      { x: .18, y: .5 }, { x: 0, y: .24 }, { x: .5, y: 0 },
      { x: .5, y: 1 }, { x: 1, y: .24 }, { x: 0, y: .76 }
    ]
  }
]);

export const IMPERIAL_PATTERNS = Object.freeze([
  {
    id: "imperial-bridge-span",
    name: "Imperial Bridge Span",
    points: [
      { x: 0, y: .78 }, { x: .18, y: .78 }, { x: .32, y: .42 },
      { x: .5, y: .24 }, { x: .68, y: .42 }, { x: .82, y: .78 },
      { x: 1, y: .78 }
    ]
  },
  {
    id: "stepped-terrace",
    name: "Stepped Imperial Terrace",
    points: [
      { x: 0, y: .86 }, { x: .18, y: .86 }, { x: .18, y: .68 },
      { x: .36, y: .68 }, { x: .36, y: .48 }, { x: .55, y: .48 },
      { x: .55, y: .28 }, { x: .78, y: .28 }, { x: .78, y: .86 },
      { x: 1, y: .86 }
    ]
  },
  {
    id: "jade-ribbon-bridge",
    name: "Jade Ribbon Bridge",
    points: [
      { x: 0, y: .72 }, { x: .2, y: .72 }, { x: .35, y: .38 },
      { x: .5, y: .72 }, { x: .65, y: .38 }, { x: .8, y: .72 },
      { x: 1, y: .72 }, { x: .8, y: .92 }, { x: .65, y: .58 },
      { x: .5, y: .92 }, { x: .35, y: .58 }, { x: .2, y: .92 },
      { x: 0, y: .72 }
    ]
  }
]);

export const CRACKING_PATTERNS = Object.freeze([
  {
    id: "stone-gate-bridge",
    name: "Stone Gate Bridge",
    points: [
      { x: 0, y: .82 }, { x: .12, y: .82 }, { x: .2, y: .58 },
      { x: .32, y: .4 }, { x: .5, y: .3 }, { x: .68, y: .4 },
      { x: .8, y: .58 }, { x: .88, y: .82 }, { x: 1, y: .82 },
      { x: .78, y: 1 }, { x: .22, y: 1 }
    ]
  },
  {
    id: "imperial-pillar-bridge",
    name: "Imperial Pillar Bridge",
    points: [
      { x: 0, y: .86 }, { x: .12, y: .86 }, { x: .12, y: .44 },
      { x: .24, y: .44 }, { x: .24, y: .72 }, { x: .38, y: .72 },
      { x: .38, y: .28 }, { x: .52, y: .28 }, { x: .52, y: .72 },
      { x: .68, y: .72 }, { x: .68, y: .4 }, { x: .82, y: .4 },
      { x: .82, y: .86 }, { x: 1, y: .86 }
    ]
  },
  {
    id: "jade-counterweight-bridge",
    name: "Jade Counterweight Bridge",
    points: [
      { x: 0, y: .76 }, { x: .12, y: .76 }, { x: .24, y: .48 },
      { x: .36, y: .76 }, { x: .5, y: .4 }, { x: .64, y: .76 },
      { x: .76, y: .48 }, { x: .88, y: .76 }, { x: 1, y: .76 },
      { x: .88, y: .94 }, { x: .76, y: .66 }, { x: .64, y: .94 },
      { x: .5, y: .58 }, { x: .36, y: .94 }, { x: .24, y: .66 },
      { x: .12, y: .94 }, { x: 0, y: .76 }
    ]
  }
]);

export const FINALE_PATTERNS = Object.freeze([
  {
    id: "imperial-jade-gate",
    name: "Imperial Jade Gate",
    points: [
      { x: 0, y: 1 }, { x: .12, y: 1 }, { x: .12, y: .45 },
      { x: .24, y: .45 }, { x: .34, y: .2 }, { x: .5, y: 0 },
      { x: .66, y: .2 }, { x: .76, y: .45 }, { x: .88, y: .45 },
      { x: .88, y: 1 }, { x: 1, y: 1 }
    ]
  },
  {
    id: "golden-terrace-bridge",
    name: "Golden Terrace Bridge",
    points: [
      { x: 0, y: .78 }, { x: .14, y: .78 }, { x: .25, y: .52 },
      { x: .38, y: .3 }, { x: .5, y: .42 }, { x: .62, y: .3 },
      { x: .75, y: .52 }, { x: .86, y: .78 }, { x: 1, y: .78 },
      { x: .9, y: .96 }, { x: .1, y: .96 }
    ]
  },
  {
    id: "four-point-pantograph",
    name: "Four-Point Pantograph Structure",
    points: [
      { x: .08, y: .88 }, { x: .08, y: .2 }, { x: .34, y: .2 },
      { x: .5, y: .5 }, { x: .66, y: .2 }, { x: .92, y: .2 },
      { x: .92, y: .88 }, { x: .66, y: .88 }, { x: .5, y: .5 },
      { x: .34, y: .88 }
    ]
  },
  {
    id: "grand-imperial-wall",
    name: "Grand Imperial Wall Pattern",
    points: [
      { x: .5, y: 0 }, { x: .64, y: .16 }, { x: 1, y: .16 },
      { x: .82, y: .38 }, { x: .96, y: .62 }, { x: .7, y: .62 },
      { x: .7, y: 1 }, { x: .5, y: .82 }, { x: .3, y: 1 },
      { x: .3, y: .62 }, { x: .04, y: .62 }, { x: .18, y: .38 },
      { x: 0, y: .16 }, { x: .36, y: .16 }, { x: .5, y: 0 }
    ]
  }
]);

export class BlueprintPuzzle {
  constructor({
    requiredRatio = 2,
    patterns = JADE_PATTERNS,
    requiredPolarityConnections = 1,
    expandedLayout = false,
    outputNodeLabel = expandedLayout ? "C" : "B"
  } = {}) {
    if (!Number.isFinite(requiredRatio) || requiredRatio <= 0) {
      throw new RangeError("Blueprint scaling ratio must be a positive finite number.");
    }
    this.requiredRatio = requiredRatio;
    this.patterns = patterns;
    this.requiredPolarityConnections = requiredPolarityConnections;
    this.expandedLayout = expandedLayout;
    this.outputNodeLabel = outputNodeLabel;
    this.validateConfiguration();
    this.width = 0;
    this.height = 0;
    this.patternIndex = 0;
    this.marks = [];
    this.completedPatterns = new Set();
    this.feedback = null;
    this.feedbackTime = 0;
    this.advanceTime = 0;
    this.complete = false;
    this.successPulse = 0;
    this.traceTrailTime = 0;
    this.warningPoint = null;
    this.warningTime = 0;
  }

  get pattern() {
    return this.patterns[this.patternIndex];
  }

  validateConfiguration() {
    if (!Array.isArray(this.patterns) || this.patterns.length === 0
      || this.patterns.some((pattern) => !pattern || typeof pattern.id !== "string"
        || typeof pattern.name !== "string" || !Array.isArray(pattern.points) || pattern.points.length < 2)) {
      throw new TypeError("Blueprint puzzles require named patterns with at least two points.");
    }
    if (!Number.isSafeInteger(this.requiredPolarityConnections) || this.requiredPolarityConnections < 1) {
      throw new RangeError("Blueprint polarity requirements must be a positive safe integer.");
    }
    if (typeof this.expandedLayout !== "boolean") {
      throw new TypeError("Expanded blueprint layout must be a boolean.");
    }
    if (!["B", "C", "D"].includes(this.outputNodeLabel)) {
      throw new TypeError("Blueprint output node must be B, C, or D.");
    }
  }

  configure({
    requiredRatio = this.requiredRatio,
    patterns = this.patterns,
    requiredPolarityConnections = this.requiredPolarityConnections,
    expandedLayout = this.expandedLayout,
    outputNodeLabel = expandedLayout ? "C" : "B"
  } = {}) {
    if (!Number.isFinite(requiredRatio) || requiredRatio <= 0) {
      throw new RangeError("Blueprint scaling ratio must be a positive finite number.");
    }
    this.requiredRatio = requiredRatio;
    this.patterns = patterns;
    this.requiredPolarityConnections = requiredPolarityConnections;
    this.expandedLayout = expandedLayout;
    this.outputNodeLabel = outputNodeLabel;
    this.validateConfiguration();
    this.reset();
  }

  resize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
    const previousWidth = this.width;
    const previousHeight = this.height;
    this.width = width;
    this.height = height;
    if (!previousWidth || !previousHeight) return;

    this.marks.forEach((mark, index) => {
      mark.x *= width / previousWidth;
      mark.y *= height / previousHeight;
      const target = this.getTargetPoint(index);
      mark.error = Math.hypot(target.x - mark.x, target.y - mark.y);
    });
    if (this.warningPoint) {
      this.warningPoint.x *= width / previousWidth;
      this.warningPoint.y *= height / previousHeight;
    }
  }

  reset() {
    this.patternIndex = 0;
    this.marks = [];
    this.completedPatterns.clear();
    this.feedback = null;
    this.feedbackTime = 0;
    this.advanceTime = 0;
    this.complete = false;
    this.successPulse = 0;
    this.traceTrailTime = 0;
    this.warningPoint = null;
    this.warningTime = 0;
  }

  getPanelBounds() {
    if (this.expandedLayout) {
      return {
        miniature: {
          x: this.width * .025,
          y: this.height * .19,
          width: this.width * .27,
          height: this.height * .42
        },
        wall: {
          x: this.width * .58,
          y: this.height * .17,
          width: this.width * .37,
          height: this.height * .69
        }
      };
    }
    return {
      miniature: {
        x: this.width * .035,
        y: this.height * .205,
        width: this.width * .215,
        height: this.height * .36
      },
      wall: {
        x: this.width * .625,
        y: this.height * .195,
        width: this.width * .215,
        height: this.height * .545
      }
    };
  }

  getPatternAreas() {
    const { miniature, wall } = this.getPanelBounds();
    const wallSize = Math.min(wall.width * (this.expandedLayout ? .88 : .72), wall.height * .62);
    const miniSize = Math.min(
      miniature.width * (this.expandedLayout ? .8 : .64),
      miniature.height * (this.expandedLayout ? .58 : .48),
      wallSize / this.requiredRatio
    );
    return {
      mini: {
        x: miniature.x + (miniature.width - miniSize) / 2,
        y: miniature.y + miniature.height * .24,
        width: miniSize,
        height: miniSize
      },
      wall: {
        x: wall.x + (wall.width - wallSize) / 2,
        y: wall.y + wall.height * .19,
        width: wallSize,
        height: wallSize
      }
    };
  }

  getTargetPoint(index) {
    const { wall } = this.getPatternAreas();
    const point = this.pattern.points[index];
    if (!point) return null;
    return {
      x: wall.x + point.x * wall.width,
      y: wall.y + point.y * wall.height
    };
  }

  getTolerance() {
    return clamp(this.width * .018, 13, 22);
  }

  getProgress() {
    return this.pattern.points.length ? this.marks.length / this.pattern.points.length : 0;
  }

  getStatus() {
    const points = this.pattern.points.length;
    return {
      name: this.pattern.name,
      completed: this.completedPatterns.size,
      total: this.patterns.length,
      markedPoints: this.marks.length,
      requiredPoints: points,
      requiredConnections: points,
      requiredPolarityConnections: this.requiredPolarityConnections,
      percent: Math.round(this.getProgress() * 100),
      complete: this.complete
    };
  }

  tryStamp(output, ratio, polarityConnections) {
    if (this.complete) {
      return { type: this.completedPatterns.size === this.patterns.length ? "all-complete" : "already-complete" };
    }
    if (Math.abs(ratio - this.requiredRatio) > .001) {
      return { type: "ratio", requiredRatio: this.requiredRatio };
    }
    if (polarityConnections < this.requiredPolarityConnections) {
      const missing = this.requiredPolarityConnections - polarityConnections;
      this.setFeedback(
        `Complete ${missing} more opposite-polarity bridge ${missing === 1 ? "seal" : "seals"} to unlock tracing.`,
        "warning"
      );
      return { type: "polarity-required", required: this.requiredPolarityConnections, current: polarityConnections };
    }

    const expected = this.getTargetPoint(this.marks.length);
    const error = Math.hypot(expected.x - output.x, expected.y - output.y);
    if (error > this.getTolerance()) {
      this.warningPoint = { ...output };
      this.warningTime = 1;
      const outputNode = `Node ${this.outputNodeLabel}`;
      this.setFeedback(`Move ${outputNode} onto the next glowing blueprint point, then click ${outputNode}.`, "info");
      return { type: "miss", error, tolerance: this.getTolerance() };
    }

    this.marks.push({ ...output, error });
    this.traceTrailTime = .65;
    if (this.marks.length < this.pattern.points.length) {
      this.setFeedback(`Point ${this.marks.length} traced. Follow the outline to the next point.`, "success");
      return { type: "point", index: this.marks.length, total: this.pattern.points.length };
    }

    const averageError = this.marks.reduce((sum, mark) => sum + mark.error, 0) / this.marks.length;
    const accuracy = clamp(1 - averageError / this.getTolerance(), 0, 1);
    const completedPattern = this.pattern;
    this.complete = true;
    this.completedPatterns.add(completedPattern.id);
    this.advanceTime = 2.5;
    this.successPulse = 1.4;
    this.warningPoint = null;
    this.warningTime = 0;
    this.setFeedback(`${completedPattern.name} completed. Wall construction activated.`, "success", 2.5);
    return {
      type: "blueprint-complete",
      id: completedPattern.id,
      name: completedPattern.name,
      accuracy: Math.round(accuracy * 100)
    };
  }

  setFeedback(message, type, duration = 1.8) {
    this.feedback = { message, type };
    this.feedbackTime = duration;
  }

  update(delta) {
    this.feedbackTime = Math.max(0, this.feedbackTime - delta);
    this.successPulse = Math.max(0, this.successPulse - delta);
    this.traceTrailTime = Math.max(0, this.traceTrailTime - delta);
    this.warningTime = Math.max(0, this.warningTime - delta);
    if (this.advanceTime <= 0) return false;
    this.advanceTime = Math.max(0, this.advanceTime - delta);
    if (this.advanceTime === 0 && this.completedPatterns.size < this.patterns.length) {
      this.patternIndex += 1;
      this.marks = [];
      this.complete = false;
      this.setFeedback("Next miniature blueprint ready. Trace every point before the wall can be built.", "info", 2.4);
      return true;
    }
    return false;
  }

  drawPanel(ctx, bounds, title, scale) {
    ctx.fillStyle = "rgba(7, 25, 19, .88)";
    ctx.strokeStyle = "rgba(211, 176, 105, .58)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 7 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e7d29c";
    ctx.font = `500 ${Math.max(7, 9 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(title, bounds.x + 9 * scale, bounds.y + 16 * scale, bounds.width - 18 * scale);
  }

  drawPattern(ctx, bounds, points, { dashed = false, color = "#80d9a0", closed = true, width = 2 } = {}) {
    if (points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = dashed ? 5 : 10;
    if (dashed) ctx.setLineDash([5, 5]);
    ctx.beginPath();
    points.forEach((point, index) => {
      const x = bounds.x + point.x * bounds.width;
      const y = bounds.y + point.y * bounds.height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (closed) ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    points.forEach((point) => {
      const x = bounds.x + point.x * bounds.width;
      const y = bounds.y + point.y * bounds.height;
      ctx.fillStyle = "#e4c879";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  draw(ctx, elapsed, ratio, polarityConnections) {
    if (!this.width || !this.height) return;
    const scale = clamp(this.width / 1100, .7, 1.1);
    const { miniature, wall } = this.getPanelBounds();
    const { mini: miniArea, wall: wallArea } = this.getPatternAreas();
    const current = this.pattern;

    this.drawPanel(ctx, miniature, "MINI BLUEPRINT", scale);
    this.drawPanel(ctx, wall, "GIANT WALL", scale);

    ctx.save();
    ctx.fillStyle = "rgba(121, 177, 131, .055)";
    ctx.fillRect(miniArea.x, miniArea.y, miniArea.width, miniArea.height);
    ctx.strokeStyle = "rgba(123, 194, 146, .2)";
    ctx.strokeRect(miniArea.x, miniArea.y, miniArea.width, miniArea.height);
    ctx.restore();

    const wallGlow = this.successPulse > 0 ? this.successPulse * 12 : 0;
    ctx.save();
    ctx.fillStyle = this.complete
      ? `rgba(46, 109, 72, ${.34 + Math.sin(elapsed * 7) * .06})`
      : "rgba(105, 119, 94, .18)";
    ctx.fillRect(wall.x + 7 * scale, wall.y + 23 * scale, wall.width - 14 * scale, wall.height - 32 * scale);
    ctx.strokeStyle = `rgba(220, 187, 111, ${this.complete ? .9 : .45})`;
    ctx.lineWidth = 1 * scale;
    for (let row = 0; row < 5; row += 1) {
      const y = wall.y + (wall.height - 12 * scale) * (row + .5) / 5;
      ctx.beginPath();
      ctx.moveTo(wall.x + 9 * scale, y);
      ctx.lineTo(wall.x + wall.width - 9 * scale, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(wall.x + wall.width * .5, wall.y + 24 * scale);
    ctx.lineTo(wall.x + wall.width * .5, wall.y + wall.height - 9 * scale);
    ctx.stroke();
    ctx.shadowColor = "#e8c66f";
    ctx.shadowBlur = wallGlow;
    ctx.strokeStyle = "rgba(222, 192, 119, .55)";
    ctx.strokeRect(wallArea.x, wallArea.y, wallArea.width, wallArea.height);
    ctx.restore();

    const targetPoints = current.points;
    this.drawPattern(ctx, miniArea, targetPoints, { dashed: false, color: "#77d29a", width: 2 * scale });
    this.drawPattern(ctx, wallArea, targetPoints, {
      dashed: true,
      color: this.complete ? "#f1d78d" : "rgba(228, 198, 128, .82)",
      width: 2 * scale
    });

    if (this.marks.length > 0) {
      const traced = this.marks.map((mark) => ({
        x: (mark.x - wallArea.x) / wallArea.width,
        y: (mark.y - wallArea.y) / wallArea.height
      }));
      this.drawPattern(ctx, wallArea, traced, {
        closed: this.complete,
        color: this.complete ? "#f1d78d" : "#71e1a3",
        width: 3 * scale
      });
    }

    if (this.traceTrailTime > 0 && this.marks.length > 0) {
      const end = this.marks[this.marks.length - 1];
      const start = this.marks.length > 1 ? this.marks[this.marks.length - 2] : end;
      const progress = 1 - this.traceTrailTime / .65;
      const x = start.x + (end.x - start.x) * progress;
      const y = start.y + (end.y - start.y) * progress;
      ctx.save();
      ctx.globalAlpha = this.traceTrailTime / .65;
      ctx.fillStyle = "#fff0b0";
      ctx.shadowColor = "#83e6ae";
      ctx.shadowBlur = 12 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const sealsReady = polarityConnections >= this.requiredPolarityConnections;
    const nextPoint = this.getTargetPoint(this.marks.length);
    if (nextPoint && sealsReady && !this.complete) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 232, 157, .95)";
      ctx.lineWidth = 2 * scale;
      ctx.shadowColor = "#ffe49a";
      ctx.shadowBlur = 12 * scale;
      ctx.beginPath();
      ctx.arc(nextPoint.x, nextPoint.y, (7 + Math.sin(elapsed * 5) * 1.5) * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (this.warningTime > 0 && this.warningPoint) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 115, 93, ${this.warningTime})`;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(this.warningPoint.x, this.warningPoint.y, (9 + (1 - this.warningTime) * 7) * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const status = this.getStatus();
    const miniLabelY = miniature.y + miniature.height - 25 * scale;
    const statusColor = sealsReady ? "#a9e3b4" : "#e4bd76";
    ctx.save();
    ctx.fillStyle = "#f0e2bd";
    ctx.font = `500 ${Math.max(7, 9 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.textAlign = "center";
    ctx.fillText(current.name.toUpperCase(), miniature.x + miniature.width / 2, miniLabelY, miniature.width - 12 * scale);
    ctx.fillStyle = statusColor;
    ctx.font = `${Math.max(6, 7 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(
      `${sealsReady ? "BRIDGE SEALS READY" : "BRIDGE SEALS"}  ·  ${polarityConnections}/${this.requiredPolarityConnections}`,
      miniature.x + miniature.width / 2,
      miniLabelY + 13 * scale
    );

    const wallTextX = wall.x + wall.width / 2;
    const wallTextY = wall.y + wall.height - 16 * scale;
    ctx.fillStyle = "#f0e2bd";
    ctx.font = `500 ${Math.max(6, 8 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(`PTS ${status.markedPoints}/${status.requiredConnections}  ·  ${status.percent}%`, wallTextX, wallTextY, wall.width - 12 * scale);
    ctx.fillStyle = "#d4c597";
    ctx.font = `${Math.max(6, 7 * scale)}px 'DM Mono', Consolas, monospace`;
    const ratioLabel = Number.isInteger(ratio) ? String(ratio) : Number(ratio.toFixed(3)).toString();
    const ratioText = this.width < 600
      ? `${ratioLabel}:1  ·  ${status.completed}/${status.total}`
      : `SCALE ${ratioLabel}:1  ·  ${status.completed}/${status.total} BLUEPRINTS`;
    ctx.fillText(ratioText, wallTextX, wallTextY + 12 * scale, wall.width - 12 * scale);

    const instruction = this.feedbackTime > 0 && this.feedback
      ? this.feedback.message
      : sealsReady
        ? `MOVE NODE A · PLACE WITH NODE ${this.outputNodeLabel}`
        : this.requiredPolarityConnections > 1
          ? `CONNECT ${this.requiredPolarityConnections} OPPOSITE-PAIR BRIDGE SEALS FIRST`
          : "PAIR + / − BLOCKS AT NODE B FIRST";
    ctx.fillStyle = this.feedback && this.feedback.type === "warning" ? "#ffb39e" : "#e8d9b2";
    ctx.font = `500 ${Math.max(6, 8 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(instruction.toUpperCase(), this.width * .5, this.height * .79, this.width * .94);
    ctx.restore();
  }
}
