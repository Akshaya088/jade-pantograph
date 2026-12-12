export class Controls {
  constructor(
    canvas,
    player,
    onStatus = () => {},
    isPlaying = () => true,
    onActivate = () => {},
    onJump = () => {},
    getInteractiveObjects = () => [],
    onObjectInteract = () => {},
    pantograph = null,
    polarityPuzzle = null,
    onPolarityResult = () => {},
    blueprintPuzzle = null,
    onBlueprintAction = () => {},
    onInteractionChange = () => {},
    canUsePolarityPoint = () => true
  ) {
    this.canvas = canvas;
    this.player = player;
    this.onStatus = onStatus;
    this.isPlaying = isPlaying;
    this.onActivate = onActivate;
    this.onJump = onJump;
    this.getInteractiveObjects = getInteractiveObjects;
    this.onObjectInteract = onObjectInteract;
    this.pantograph = pantograph;
    this.polarityPuzzle = polarityPuzzle;
    this.onPolarityResult = onPolarityResult;
    this.blueprintPuzzle = blueprintPuzzle;
    this.onBlueprintAction = onBlueprintAction;
    this.onInteractionChange = onInteractionChange;
    this.canUsePolarityPoint = canUsePolarityPoint;
    this.keys = new Set();
    this.drag = null;
    this.selection = null;
    this.hover = null;
    this.lastPoint = { x: 0, y: 0 };
    this.toolMode = null;
    this.doubleTapEnabled = true;
    this.lastTap = null;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onPointerLeave = this.onPointerLeave.bind(this);
    this.onBlur = () => {
      this.keys.clear();
      this.clearTap();
      this.cancelCurrentDrag();
    };

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("pointerleave", this.onPointerLeave);
  }

  destroy() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.cancelCurrentDrag();
  }

  onKeyDown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const gameFocused = event.target === this.canvas;
    if (!this.isPlaying()) {
      if (gameFocused && (key === "Enter" || key === " ")) {
        event.preventDefault();
        this.onActivate();
      }
      return;
    }

    if (gameFocused && [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
      event.preventDefault();
    }
    const alreadyPressed = this.keys.has(key);
    this.keys.add(key);
    if (!alreadyPressed && gameFocused && [" ", "ArrowUp", "w"].includes(key)) {
      this.onJump();
    }
  }

  onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    this.keys.delete(key);
  }

  setToolMode(mode) {
    if (mode !== null && mode !== "pull" && mode !== "drag") {
      throw new TypeError("Gameplay tool mode must be pull, drag, or null.");
    }
    this.toolMode = mode;
    this.lastTap = null;
  }

  setDoubleTapEnabled(enabled) {
    if (typeof enabled !== "boolean") {
      throw new TypeError("Double-tap mode must be a boolean.");
    }
    this.doubleTapEnabled = enabled;
    this.lastTap = null;
  }

  clearTap() {
    this.lastTap = null;
  }

  isDoubleTap(targetId, event) {
    if (!this.doubleTapEnabled) {
      this.lastTap = null;
      return false;
    }
    const time = Number.isFinite(event.timeStamp) ? event.timeStamp : performance.now();
    const isDouble = this.lastTap
      && this.lastTap.targetId === targetId
      && time - this.lastTap.time <= 350;
    this.lastTap = isDouble ? null : { targetId, time };
    return Boolean(isDouble);
  }

  activateDoubleTap(targetId) {
    if (targetId.startsWith("node:")) {
      const node = targetId.slice(5);
      this.pantograph.pulseNode(node);
      this.onStatus(`Node ${node} resonance activated. Pantograph remains at ${this.pantograph.getRatioLabel()}.`);
      return;
    }
    const blockId = targetId.slice(6);
    const block = this.polarityPuzzle.blocks.find((item) => item.id === blockId);
    if (block && this.polarityPuzzle.pulseBlock(blockId)) {
      const polarity = block.polarity > 0 ? "positive" : "negative";
      const state = block.connected ? "connected" : "ready to place";
      this.onStatus(`${polarity} jade block resonance activated. Block is ${state}; no score awarded.`);
    }
  }

  cancelCurrentDrag() {
    if (!this.drag) return;
    const drag = this.drag;
    this.drag = null;
    if (this.canvas.hasPointerCapture(drag.pointerId)) {
      this.canvas.releasePointerCapture(drag.pointerId);
    }
    this.cancelDragState(drag);
  }

  makeInteractiveTarget(properties) {
    const isPlayer = properties.type === "player";
    const hitRadius = properties.radius * (properties.type === "garden-object" ? 1.6 : 1.65);
    const target = {
      ...properties,
      position: { x: properties.x, y: properties.y },
      size: isPlayer
        ? { width: this.player.width * 1.5, height: this.player.height + 8 }
        : { width: properties.radius * 2, height: properties.radius * 2 },
      hitbox: isPlayer
        ? { type: "bounds", width: this.player.width * 1.5, height: this.player.height + 8 }
        : { type: "circle", radius: hitRadius },
      interactionStatus: "available",
      selectionStatus: this.selection && this.selection.id === properties.id ? "selected" : "unselected"
    };
    if (properties.block && properties.block.connected) {
      target.interactionStatus = "connected";
    } else if (this.drag && this.selection && this.selection.id === properties.id) {
      target.interactionStatus = "dragging";
    }
    return target;
  }

  getInteractiveTarget(point) {
    const node = this.pantograph ? this.pantograph.hitTest(point) : null;
    if (node === "A") {
      return this.makeInteractiveTarget({
        id: "pantograph:node-a",
        type: "pantograph-node",
        name: "Pantograph Node A",
        instruction: this.toolMode === "drag"
          ? "Drag and release to trace the highlighted wall point"
          : "Hold and pull to move the linked output node",
        x: this.pantograph.nodeA.x,
        y: this.pantograph.nodeA.y,
        radius: this.pantograph.nodeRadius
      });
    }

    if (node === "B" || node === "C" || node === "D") {
      const output = node === "D" ? this.pantograph.getNodeD()
        : node === "C" ? this.pantograph.getNodeC()
          : this.pantograph.getNodeB();
      if (!output) return null;
      const isOutput = node === this.pantograph.getOutputNodeId();
      return this.makeInteractiveTarget({
        id: `pantograph:node-${node.toLowerCase()}`,
        type: "pantograph-node",
        name: `Pantograph Node ${node}`,
        instruction: isOutput
          ? "Click to place the next blueprint point"
          : `Intermediate linkage point — Node ${this.pantograph.getOutputNodeId()} is the blueprint output`,
        x: output.x,
        y: output.y,
        radius: this.pantograph.nodeRadius
      });
    }

    const block = this.polarityPuzzle ? this.polarityPuzzle.hitTest(point) : null;
    if (block) {
      return this.makeInteractiveTarget({
        id: `jade-block:${block.id}`,
        type: "jade-block",
        name: `${block.polarity > 0 ? "Positive" : "Negative"} jade block`,
        instruction: block.connected
          ? "Connected block — double-click for resonance"
          : "Hold and drag to a glowing pantograph or bridge connection point to match its polarity",
        x: block.x,
        y: block.y,
        radius: block.radius,
        block
      });
    }

    const object = this.getInteractiveObjects().find((item) =>
      Math.hypot(point.x - item.x, point.y - item.y) <= item.radius * 1.6
    );
    if (object) {
      return this.makeInteractiveTarget({
        id: `garden-object:${object.id}`,
        type: "garden-object",
        name: object.label,
        instruction: "Hold and drag to reposition this jade ornament",
        x: object.x,
        y: object.y,
        radius: object.radius,
        object
      });
    }

    if (this.player.containsPoint(point.x, point.y)) {
      return this.makeInteractiveTarget({
        id: "player:explorer",
        type: "player",
        name: "Garden explorer",
        instruction: "Click to select, or hold and drag to reposition",
        x: this.player.x,
        y: this.player.y - this.player.height / 2,
        radius: Math.max(this.player.width, this.player.height) * .55
      });
    }
    return null;
  }

  setHover(target, point) {
    const previousId = this.hover ? this.hover.id : null;
    this.hover = target;
    this.lastPoint = point;
    this.pantograph.setHoveredNode(target && target.type === "pantograph-node"
      ? target.id.slice(-1).toUpperCase()
      : null);
    this.polarityPuzzle.setHoveredBlock(target && target.type === "jade-block"
      ? target.block ? target.block.id : target.id.slice("jade-block:".length)
      : null);
    this.canvas.style.cursor = this.drag
      ? "grabbing"
      : target ? "grab" : "";
    if (previousId !== (target ? target.id : null) || target) this.updateInteractionChange();
    if (target) this.canvas.setAttribute("aria-describedby", "interaction-tooltip");
    else this.canvas.removeAttribute("aria-describedby");
  }

  updateInteractionChange() {
    this.refreshTarget(this.hover);
    this.refreshTarget(this.selection);
    this.onInteractionChange({
      hover: this.hover,
      selection: this.selection,
      dragging: Boolean(this.drag),
      point: this.lastPoint
    });
  }

  refreshTarget(target) {
    if (!target) return;
    let position;
    let size;
    let hitbox;
    if (target.type === "pantograph-node") {
      const node = target.id.slice(-1).toUpperCase();
      position = node === "A" ? this.pantograph.nodeA
        : node === "B" ? this.pantograph.getNodeB()
          : node === "C" ? this.pantograph.getNodeC()
            : this.pantograph.getNodeD();
      if (!position) return;
      size = { width: this.pantograph.nodeRadius * 2, height: this.pantograph.nodeRadius * 2 };
      hitbox = { type: "circle", radius: this.pantograph.nodeRadius * 1.65 };
    } else if (target.type === "jade-block") {
      const block = this.polarityPuzzle.blocks.find((item) => item.id === target.id.slice("jade-block:".length));
      if (!block) return;
      position = block;
      size = { width: block.radius * 2, height: block.radius * 2 };
      hitbox = { type: "circle", radius: block.radius * 1.65 };
      target.interactionStatus = block.connected ? "connected" : this.drag ? "dragging" : "available";
    } else if (target.type === "garden-object") {
      const object = this.getInteractiveObjects().find((item) => item.id === target.id.slice("garden-object:".length));
      if (!object) return;
      position = object;
      size = { width: object.radius * 2, height: object.radius * 2 };
      hitbox = { type: "circle", radius: object.radius * 1.6 };
    } else if (target.type === "player") {
      position = { x: this.player.x, y: this.player.y - this.player.height / 2 };
      size = { width: this.player.width * 1.5, height: this.player.height + 8 };
      hitbox = { type: "bounds", width: size.width, height: size.height };
    } else {
      return;
    }
    target.x = position.x;
    target.y = position.y;
    target.position = { x: position.x, y: position.y };
    target.size = size;
    target.hitbox = hitbox;
    if (target !== this.selection) {
      target.selectionStatus = this.selection && this.selection.id === target.id ? "selected" : "unselected";
    } else {
      target.selectionStatus = "selected";
      if (!target.block || !target.block.connected) {
        target.interactionStatus = this.drag ? "dragging" : "selected";
      }
    }
  }

  selectTarget(target) {
    if (target) {
      target.selectionStatus = "selected";
      target.interactionStatus = "selected";
    }
    this.selection = target ? {
      id: target.id,
      type: target.type,
      name: target.name,
      position: { ...target.position },
      size: { ...target.size },
      interactionStatus: "selected",
      selectionStatus: "selected",
      hitbox: { ...target.hitbox }
    } : null;
    this.player.deselect();
    this.jadeObjectsSelectionClear();
    this.polarityPuzzle.blocks.forEach((block) => { block.selected = false; });
    this.pantograph.selectedNode = null;
    if (target && target.type === "jade-block") {
      this.polarityPuzzle.blocks.forEach((block) => { block.selected = block.id === target.block.id; });
    } else if (target && target.type === "pantograph-node") {
      this.pantograph.selectedNode = target.id.slice(-1).toUpperCase();
    } else if (target && target.type === "player") {
      this.player.select();
    } else if (target && target.type === "garden-object") {
      this.onObjectInteract(target.object, "select");
    } else {
      this.polarityPuzzle.blocks.forEach((block) => { block.selected = false; });
      this.pantograph.selectedNode = null;
    }
    this.updateInteractionChange();
  }

  jadeObjectsSelectionClear() {
    this.getInteractiveObjects().forEach((object) => { object.selected = false; });
  }

  onPointerDown(event) {
    if (!this.isPlaying() || event.button !== 0 || this.drag) return;
    event.preventDefault();
    event.stopPropagation();
    this.canvas.focus();
    const point = this.getCanvasPoint(event);
    const target = this.getInteractiveTarget(point);
    this.setHover(target, point);
    if (!target) {
      this.lastTap = null;
      this.selectTarget(null);
      this.onStatus("No interactive object here. Hover a jade object or pantograph node for guidance.");
      return;
    }
    if (target.type !== "pantograph-node" && target.type !== "jade-block") {
      this.lastTap = null;
    }

    if (target.type === "pantograph-node") {
      const pantographNode = target.id.slice(-1).toUpperCase();
      this.pantograph.beginDrag(point);
      this.selectTarget(target);
      if (this.isDoubleTap(target.id, event)) {
        this.pantograph.endDrag();
        this.activateDoubleTap(`node:${pantographNode}`);
        return;
      }
      if (pantographNode === "A") {
        this.drag = {
          type: this.toolMode === "drag" ? "blueprint-trace" : "pantograph",
          pointerId: event.pointerId,
          target,
          startNodeA: { ...this.pantograph.nodeA },
          startX: point.x,
          startY: point.y,
          moved: false
        };
        this.canvas.setPointerCapture(event.pointerId);
        this.canvas.style.cursor = "grabbing";
        this.updateInteractionChange();
        const outputNode = this.pantograph.getOutputNodeId();
        this.onStatus(this.toolMode === "drag"
          ? `Drag Node A and release when Node ${outputNode} aligns with the next blueprint point.`
          : `Node A selected. Hold and pull to move Node ${outputNode} at a ${this.pantograph.getRatioLabel()} scale.`);
        return;
      }
      const outputNode = this.pantograph.getOutputNodeId();
      if (pantographNode !== outputNode) {
        this.onStatus(`Node ${pantographNode} is an intermediate linkage point. Move Node A and use Node ${outputNode} for blueprint placement.`);
        return;
      }
      if (this.toolMode === "drag") {
        this.onStatus(`Drag Node A to move the linkage; release Node ${pantographNode} on a blueprint point to validate it.`);
        return;
      }
      if (this.toolMode === "pull") {
        this.onStatus(`Pull tool selected. Hold and pull Node A to move Node ${outputNode}.`);
        return;
      }
      const outputPosition = this.pantograph.getOutputNode();
      const result = this.onBlueprintAction(
        outputPosition,
        this.pantograph.getEffectiveRatio(),
        this.polarityPuzzle ? this.polarityPuzzle.connections.length : 0
      );
      if (!result || result.type === "idle") {
        this.onStatus(`Node ${outputNode} is the linked output. Drag Node A to move the linkage.`);
      }
      return;
    }

    if (target.type === "jade-block") {
      const block = target.block;
      if (this.isDoubleTap(target.id, event)) {
        this.activateDoubleTap(`block:${block.id}`);
        return;
      }
      if (block.connected) {
        this.selectTarget(target);
        this.onStatus("This jade block is already connected.");
        return;
      }
      if (this.toolMode === "pull") {
        this.onStatus("Pull tool selected. Hold and drag pantograph Node A to pull the linkage.");
        return;
      }
      const blockState = {
        id: block.id,
        x: block.x,
        y: block.y,
        targetX: block.targetX,
        targetY: block.targetY,
        docked: block.docked,
        dockSlot: block.dockSlot,
        connectionPointId: block.connectionPointId,
        selected: block.selected,
        pendingBlockId: this.polarityPuzzle.pendingBlockId
      };
      const selection = this.polarityPuzzle.beginDrag(point);
      if (!selection || selection.type !== "selected") return;
      this.selectTarget(target);
      this.drag = {
        type: "polarity",
        pointerId: event.pointerId,
        target,
        blockState,
        offsetX: block.x - point.x,
        offsetY: block.y - point.y,
        startX: point.x,
        startY: point.y,
        moved: false
      };
      this.canvas.setPointerCapture(event.pointerId);
      this.canvas.style.cursor = "grabbing";
      this.updateInteractionChange();
      this.onStatus(`${target.name} selected. Drag it to a glowing pantograph or bridge connection point.`);
      return;
    }

    if (target.type === "garden-object") {
      if (this.toolMode === "pull") {
        this.onStatus("Pull tool selected. Hold and drag pantograph Node A to pull the linkage.");
        return;
      }
      this.selectTarget(target);
      this.drag = {
        type: "object",
        item: target.object,
        pointerId: event.pointerId,
        target,
        offsetX: target.object.x - point.x,
        offsetY: target.object.y - point.y,
        startObjectX: target.object.x,
        startObjectY: target.object.y,
        startX: point.x,
        startY: point.y,
        moved: false
      };
      this.canvas.setPointerCapture(event.pointerId);
      this.canvas.style.cursor = "grabbing";
      this.updateInteractionChange();
      this.onStatus(`${target.name} selected. Hold and drag to reposition it.`);
      return;
    }

    if (target.type === "player") {
      if (this.toolMode === "pull") {
        this.onStatus("Pull tool selected. Hold and drag pantograph Node A to pull the linkage.");
        return;
      }
      this.selectTarget(target);
      this.drag = {
        type: "player",
        pointerId: event.pointerId,
        target,
        offsetX: this.player.x - point.x,
        offsetY: this.player.y - point.y - this.player.height * .45,
        startPlayerX: this.player.x,
        startPlayerY: this.player.y,
        startX: point.x,
        startY: point.y,
        moved: false
      };
      this.canvas.setPointerCapture(event.pointerId);
      this.canvas.style.cursor = "grabbing";
      this.updateInteractionChange();
      this.onStatus("Explorer selected. Hold and drag to reposition, or use movement and jump controls.");
    }
  }

  onPointerMove(event) {
    const point = this.getCanvasPoint(event);
    if (!this.drag) {
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        this.setHover(this.getInteractiveTarget(point), point);
      }
      return;
    }
    if (event.pointerId !== this.drag.pointerId || !this.isPlaying()) return;
    event.stopPropagation();
    if (Math.hypot(point.x - this.drag.startX, point.y - this.drag.startY) > 3) {
      this.drag.moved = true;
      this.lastTap = null;
    }
    if (!this.drag.moved) return;

    if (this.drag.type === "polarity") {
      this.polarityPuzzle.dragTo(point.x + this.drag.offsetX, point.y + this.drag.offsetY);
    } else if (this.drag.type === "pantograph" || this.drag.type === "blueprint-trace") {
      this.pantograph.dragTo(point.x, point.y);
    } else if (this.drag.type === "object") {
      const { item } = this.drag;
      item.x = Math.max(item.radius, Math.min(this.canvas.clientWidth - item.radius, point.x + this.drag.offsetX));
      item.y = Math.max(item.radius + 32, Math.min(this.canvas.clientHeight - item.radius, point.y + this.drag.offsetY));
    } else {
      this.player.dragTo(
        point.x + this.drag.offsetX,
        point.y + this.drag.offsetY,
        this.canvas.clientWidth,
        this.canvas.clientHeight
      );
    }
    this.setHover(this.drag.target || this.selection, point);
    this.updateInteractionChange();
  }

  onPointerUp(event) {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    const drag = this.drag;
    this.drag = null;
    if (this.canvas.hasPointerCapture(event.pointerId)) {
      this.canvas.releasePointerCapture(event.pointerId);
    }
    if (event.type === "pointercancel") {
      this.cancelDragState(drag);
      return;
    }

    if (drag.type === "polarity") {
      const output = this.pantograph.getOutputNode();
      const result = this.polarityPuzzle.endDrag(
        output,
        this.pantograph.nodeRadius,
        this.canUsePolarityPoint
      );
      this.onPolarityResult(result);
    } else if (drag.type === "pantograph" || drag.type === "blueprint-trace") {
      this.pantograph.endDrag();
      if (drag.type === "blueprint-trace" && drag.moved) {
        this.onBlueprintAction(
          this.pantograph.getOutputNode(),
          this.pantograph.getEffectiveRatio(),
          this.polarityPuzzle ? this.polarityPuzzle.connections.length : 0
        );
      } else {
        const linkedNodes = this.pantograph.fourNodeEnabled
          ? "Nodes B, C, and D follow Node A"
          : this.pantograph.threeNodeEnabled
            ? "Nodes B and C follow Node A"
            : "Node B follows Node A";
        this.onStatus(`Linkage stable. ${linkedNodes} at ${this.pantograph.getRatioLabel()}.`);
      }
    } else if (drag.type === "object") {
      this.onObjectInteract(drag.item, drag.moved ? "drop" : "interact");
      this.player.interact();
      this.onStatus(drag.moved
        ? `${drag.item.label} placed.`
        : `${drag.item.label} examined.`);
    } else {
      if (drag.moved) this.player.releaseDrag();
      this.onStatus(drag.moved ? "Explorer repositioned." : "Explorer selected.");
    }
    this.canvas.style.cursor = this.hover ? "pointer" : "";
    this.updateInteractionChange();
  }

  getCanvasPoint(event) {
    const bounds = this.canvas.getBoundingClientRect();
    const scaleX = bounds.width ? this.canvas.clientWidth / bounds.width : 1;
    const scaleY = bounds.height ? this.canvas.clientHeight / bounds.height : 1;
    return {
      x: Math.max(0, Math.min(this.canvas.clientWidth, (event.clientX - bounds.left) * scaleX)),
      y: Math.max(0, Math.min(this.canvas.clientHeight, (event.clientY - bounds.top) * scaleY))
    };
  }

  cancelDragState(drag) {
    if (drag.type === "pantograph" || drag.type === "blueprint-trace") {
      this.pantograph.endDrag();
      this.pantograph.nodeA = { ...drag.startNodeA };
      this.pantograph.constrainNodeA();
    } else if (drag.type === "polarity") {
      this.polarityPuzzle.cancelDrag(drag.blockState);
    } else if (drag.type === "object") {
      drag.item.x = drag.startObjectX;
      drag.item.y = drag.startObjectY;
    } else if (drag.type === "player") {
      this.player.releaseDrag();
      this.player.x = drag.startPlayerX;
      this.player.y = drag.startPlayerY;
    }
    this.canvas.style.cursor = this.hover ? "pointer" : "";
    this.updateInteractionChange();
  }

  onPointerLeave(event) {
    if (this.drag || event.pointerType !== "mouse") return;
    this.setHover(null, this.lastPoint);
  }

  drawInteractionFeedback(ctx) {
    const target = this.drag && this.selection ? this.selection : this.hover || this.selection;
    if (!target) return;
    let point;
    let radius;
    if (target.type === "pantograph-node") {
      const nodeId = target.id.slice(-1).toUpperCase();
      const node = nodeId === "A" ? this.pantograph.nodeA
        : nodeId === "B" ? this.pantograph.getNodeB()
          : nodeId === "C" ? this.pantograph.getNodeC()
            : this.pantograph.getNodeD();
      if (!node) return;
      point = node;
      radius = this.pantograph.nodeRadius;
    } else if (target.type === "jade-block") {
      const block = this.polarityPuzzle.blocks.find((item) => item.id === target.id.slice("jade-block:".length));
      if (!block) return;
      point = block;
      radius = block.radius;
    } else if (target.type === "garden-object") {
      const object = this.getInteractiveObjects().find((item) => item.id === target.id.slice("garden-object:".length));
      if (!object) return;
      point = object;
      radius = object.radius;
    } else if (target.type === "player") {
      point = { x: this.player.x, y: this.player.y - this.player.height / 2 };
      radius = Math.max(this.player.width, this.player.height) * .55;
    } else {
      return;
    }
    const dragging = Boolean(this.drag);
    ctx.save();
    ctx.shadowColor = dragging ? "rgba(231, 195, 110, .8)" : "rgba(133, 225, 167, .65)";
    ctx.shadowBlur = dragging ? 16 : 10;
    ctx.strokeStyle = dragging ? "rgba(255, 225, 151, .86)" : "rgba(221, 193, 128, .82)";
    ctx.lineWidth = dragging ? 2.5 : 1.5;
    ctx.setLineDash(dragging ? [] : [4, 4]);
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius * (dragging ? 1.55 : 1.4), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawDragShadow(ctx) {
    if (!this.drag || !this.selection) return;
    const target = this.selection;
    let point;
    let radius;
    if (target.type === "pantograph-node") {
      const nodeId = target.id.slice(-1).toUpperCase();
      point = nodeId === "A" ? this.pantograph.nodeA
        : nodeId === "B" ? this.pantograph.getNodeB()
          : nodeId === "C" ? this.pantograph.getNodeC()
            : this.pantograph.getNodeD();
      if (!point) return;
      radius = this.pantograph.nodeRadius;
    } else if (target.type === "jade-block") {
      const block = this.polarityPuzzle.blocks.find((item) => item.id === target.id.slice("jade-block:".length));
      if (!block) return;
      point = block;
      radius = block.radius;
    } else if (target.type === "garden-object") {
      const object = this.getInteractiveObjects().find((item) => item.id === target.id.slice("garden-object:".length));
      if (!object) return;
      point = object;
      radius = object.radius;
    } else if (target.type === "player") {
      point = { x: this.player.x, y: this.player.y - this.player.height / 2 };
      radius = Math.max(this.player.width, this.player.height) * .55;
    } else {
      return;
    }

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, .34)";
    ctx.shadowColor = "rgba(0, 0, 0, .72)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(point.x + 4, point.y + radius * .55 + 4, radius * 1.05, Math.max(4, radius * .42), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
