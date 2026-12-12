const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.velocityX = 0;
    this.velocityY = 0;
    this.speed = 235;
    this.gravity = 1550;
    this.jumpStrength = 590;
    this.width = 24;
    this.height = 42;
    this.facing = 1;
    this.energy = 100;
    this.grounded = false;
    this.groundedPlatformId = null;
    this.initialized = false;
    this.selected = false;
    this.dragging = false;
    this.interactionTime = 0;
    this.landingTime = 0;
    this.animationState = "idle";
    this.animationTime = 0;
  }

  resize(width, height) {
    const scale = clamp(Math.min(width / 1200, height / 700), .55, 1.15);
    this.width = 24 * scale;
    this.height = 42 * scale;
  }

  spawn(x, platforms, width, height) {
    this.resize(width, height);
    const platform = platforms.find((surface) => x >= surface.left && x <= surface.right)
      || platforms[platforms.length - 1];
    this.x = clamp(x, this.width / 2, width - this.width / 2);
    this.y = platform.top;
    this.velocityX = 0;
    this.velocityY = 0;
    this.grounded = true;
    this.groundedPlatformId = platform.id;
    this.initialized = true;
    this.selected = false;
    this.dragging = false;
    this.animationState = "idle";
    this.animationTime = 0;
  }

  jump() {
    if (!this.grounded || this.dragging) return false;
    this.velocityY = -this.jumpStrength;
    this.grounded = false;
    this.groundedPlatformId = null;
    this.landingTime = 0;
    this.animationState = "jumping";
    return true;
  }

  select() {
    this.selected = true;
    this.interact();
  }

  deselect() {
    this.selected = false;
  }

  interact() {
    this.interactionTime = .42;
  }

  celebrate() {
    this.animationState = "victory";
    this.animationTime = 0;
    this.interactionTime = 0;
    this.velocityX = 0;
    this.velocityY = 0;
  }

  containsPoint(x, y) {
    const top = this.y - this.height;
    return x >= this.x - this.width * .75
      && x <= this.x + this.width * .75
      && y >= top - 4
      && y <= this.y + 4;
  }

  dragTo(x, y, width, height) {
    this.dragging = true;
    this.grounded = false;
    this.groundedPlatformId = null;
    this.velocityX = 0;
    this.velocityY = 0;
    this.x = clamp(x, this.width / 2, width - this.width / 2);
    this.y = clamp(y + this.height * .45, this.height, height);
  }

  releaseDrag() {
    this.dragging = false;
    this.grounded = false;
    this.groundedPlatformId = null;
  }

  update(delta, width, height, keys, platforms) {
    this.resize(width, height);
    if (!this.initialized) {
      this.spawn(width * .5, platforms, width, height);
    }

    this.interactionTime = Math.max(0, this.interactionTime - delta);
    this.landingTime = Math.max(0, this.landingTime - delta);
    if (this.dragging) {
      this.animationState = "interacting";
      this.animationTime += delta;
      return;
    }

    const supportingPlatform = platforms.find((platform) => platform.id === this.groundedPlatformId);
    if (this.grounded && supportingPlatform) {
      this.x += supportingPlatform.deltaX || 0;
      this.y += supportingPlatform.deltaY || 0;
    }

    const left = keys.has("ArrowLeft") || keys.has("a");
    const right = keys.has("ArrowRight") || keys.has("d");
    const direction = Number(right) - Number(left);
    const running = keys.has("Shift");
    const targetSpeed = this.speed * (running ? 1.55 : 1);
    const acceleration = direction ? 1650 : 2100;
    const targetVelocity = direction * targetSpeed;
    const speedChange = acceleration * delta;
    this.velocityX += clamp(targetVelocity - this.velocityX, -speedChange, speedChange);
    if (direction) this.facing = direction;

    const previousFeet = this.y;
    this.x = clamp(
      this.x + this.velocityX * delta,
      this.width / 2,
      width - this.width / 2
    );
    if (this.x === this.width / 2 || this.x === width - this.width / 2) {
      this.velocityX = 0;
    }

    if (this.grounded) {
      const hasFloor = platforms.some((platform) =>
        this.x + this.width * .35 > platform.left
        && this.x - this.width * .35 < platform.right
        && Math.abs(this.y - platform.top) < 1
      );
      if (!hasFloor) {
        this.grounded = false;
        this.groundedPlatformId = null;
      }
    }

    if (!this.grounded) {
      this.velocityY += this.gravity * delta;
      this.y += this.velocityY * delta;
      if (this.y - this.height < 0) {
        this.y = this.height;
        this.velocityY = Math.max(0, this.velocityY);
      }

      if (this.velocityY >= 0) {
        const landing = platforms
          .filter((platform) =>
            previousFeet <= platform.top
            && this.y >= platform.top
            && this.x + this.width * .4 > platform.left
            && this.x - this.width * .4 < platform.right
          )
          .sort((first, second) => first.top - second.top)[0];
        if (landing) {
          this.y = landing.top;
          this.velocityY = 0;
          this.grounded = true;
          this.groundedPlatformId = landing.id;
          this.landingTime = .2;
        }
      }
    }

    this.y = Math.min(height, this.y);
    if (this.interactionTime > 0) this.animationState = "interacting";
    else if (!this.grounded) this.animationState = "jumping";
    else if (this.landingTime > 0) this.animationState = "landing";
    else if (Math.abs(this.velocityX) > 12) this.animationState = running ? "running" : "walking";
    else this.animationState = "idle";
    this.animationTime += delta;
  }

  draw(ctx, colors, elapsed) {
    const scale = this.height / 42;
    const cycle = this.animationTime * (this.animationState === "running" ? 14 : 9);
    const moving = this.animationState === "walking" || this.animationState === "running";
    const jumpPose = this.animationState === "jumping";
    const interactionPose = this.animationState === "interacting";
    const victoryPose = this.animationState === "victory";
    const stride = moving ? Math.sin(cycle) * (this.animationState === "running" ? 6 : 4) : 0;
    const breathing = this.animationState === "idle" ? Math.sin(elapsed * 2.4) * .8 : 0;
    const crouch = this.animationState === "landing" ? Math.sin((this.landingTime / .2) * Math.PI) * 2 : 0;

    ctx.save();
    ctx.fillStyle = "rgba(8, 24, 17, .3)";
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 2 * scale, 12 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(this.x, this.y + breathing - (victoryPose ? Math.max(0, Math.sin(elapsed * 4)) * 2 * scale : 0));
    ctx.scale(this.facing * scale, scale);
    if (victoryPose) {
      ctx.strokeStyle = `rgba(255, 224, 149, ${.55 + Math.sin(elapsed * 3) * .12})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -20, 19, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (this.selected) {
      ctx.strokeStyle = "rgba(244, 211, 133, .84)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -20, 17, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const legSwing = jumpPose ? -2 : victoryPose ? Math.sin(elapsed * 4) * 1.4 : stride;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#293d32";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-4, -13 + crouch);
    ctx.lineTo(-5 - legSwing, -5 + crouch);
    ctx.lineTo(-5 - legSwing, -1);
    ctx.moveTo(4, -13 + crouch);
    ctx.lineTo(5 + legSwing, -5 + crouch);
    ctx.lineTo(5 + legSwing, -1);
    ctx.stroke();

    ctx.fillStyle = "#493a2d";
    ctx.beginPath();
    ctx.ellipse(-6 - legSwing, -1, 4, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + legSwing, -1, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.gold;
    ctx.fillRect(-8 - legSwing, -3, 5, 1);
    ctx.fillRect(3 + legSwing, -3, 5, 1);

    ctx.fillStyle = "#173f30";
    ctx.fillRect(-12, -28, 7, 15);
    ctx.fillStyle = "#b08a4d";
    ctx.strokeStyle = "#d9b66d";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-13, -28, 9, 14, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#24583f";
    ctx.fillRect(-11, -26, 5, 10);
    ctx.fillStyle = "#dfbd74";
    ctx.fillRect(-9, -23, 2, 4);

    ctx.fillStyle = "#1c6244";
    ctx.beginPath();
    ctx.moveTo(-8, -27);
    ctx.lineTo(7, -27);
    ctx.lineTo(9, -14 + crouch);
    ctx.lineTo(5, -12 + crouch);
    ctx.lineTo(-7, -12 + crouch);
    ctx.lineTo(-10, -15 + crouch);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(159, 205, 145, .76)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#d6b36b";
    ctx.fillRect(-8, -16 + crouch, 16, 2);
    ctx.fillStyle = "#f0d48d";
    ctx.fillRect(-1, -17 + crouch, 3, 4);

    const armSwing = victoryPose ? -10 : jumpPose ? -8 : interactionPose ? -10 : -stride * .65;
    ctx.strokeStyle = "#bb8b63";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-7, -25);
    ctx.lineTo(-10 - armSwing * .2, -18 + armSwing);
    ctx.lineTo(-8 - armSwing * .2, -15 + armSwing);
    ctx.moveTo(7, -25);
    ctx.lineTo(10 + armSwing * .2, -18 - armSwing);
    ctx.lineTo(9 + armSwing * .2, -15 - armSwing);
    ctx.stroke();
    ctx.strokeStyle = "#236143";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-7, -25);
    ctx.lineTo(-10 - armSwing * .2, -20 + armSwing);
    ctx.moveTo(7, -25);
    ctx.lineTo(10 + armSwing * .2, -20 - armSwing);
    ctx.stroke();

    ctx.fillStyle = "#d5a878";
    ctx.beginPath();
    ctx.arc(0, -33, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#302b26";
    ctx.beginPath();
    ctx.arc(0, -36, 6.5, Math.PI, Math.PI * 2);
    ctx.lineTo(6.5, -32);
    ctx.quadraticCurveTo(0, -29, -6.5, -32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = colors.gold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6, -35);
    ctx.quadraticCurveTo(0, -38, 6, -35);
    ctx.stroke();
    ctx.fillStyle = "#e7c879";
    ctx.beginPath();
    ctx.arc(7, -35, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
