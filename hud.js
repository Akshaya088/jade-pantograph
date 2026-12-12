export class GameHUD {
  constructor(root, scoreManager) {
    if (!(root instanceof HTMLElement)) {
      throw new Error("The game HUD requires a valid root element.");
    }
    this.root = root;
    this.scoreManager = scoreManager;
    this.levelElement = root.querySelector("#hud-level");
    this.scaleElement = root.querySelector("#hud-scale");
    this.scoreElement = root.querySelector("#hud-score");
    this.targetElement = root.querySelector("#hud-target");
    this.progressText = root.querySelector("#hud-progress-text");
    this.objectiveElement = root.querySelector("#hud-objective");
    this.completedElement = root.querySelector("#hud-completed");
    this.scoreFeedbackElement = root.querySelector("#hud-score-feedback");
    this.counterweightElement = root.querySelector("#hud-counterweight");
    this.progressBar = root.querySelector("#hud-progressbar");
    this.progressFill = root.querySelector("#hud-progress-fill");
    this.timeElement = root.querySelector("#hud-time");
    this.energyValue = root.querySelector("#hud-energy-value");
    this.energyBar = root.querySelector("#hud-energybar");
    this.energyFill = root.querySelector("#hud-energybar > span");
    this.displayedProgress = 0;
    this.remainingSeconds = null;

    if (![this.levelElement, this.scaleElement, this.scoreElement, this.targetElement, this.progressText,
      this.objectiveElement, this.completedElement, this.scoreFeedbackElement, this.counterweightElement,
      this.progressBar, this.progressFill, this.timeElement, this.energyValue,
      this.energyBar, this.energyFill].every((element) => element instanceof HTMLElement)) {
      throw new Error("The game HUD is missing a required display element.");
    }
  }

  setLevel(levelNumber, title = "") {
    if (!Number.isSafeInteger(levelNumber) || levelNumber < 1) {
      throw new RangeError("The HUD level number must be a positive integer.");
    }
    if (typeof title !== "string") {
      throw new TypeError("The HUD level title must be a string.");
    }
    const levelLabel = `LEVEL ${String(levelNumber).padStart(2, "0")}`;
    this.levelElement.textContent = title.trim()
      ? `${levelLabel} · ${title.trim().toUpperCase()}`
      : levelLabel;
  }

  setScale(label) {
    if (typeof label !== "string" || label.trim().length === 0) {
      throw new TypeError("The HUD scaling label must be a non-empty string.");
    }
    this.scaleElement.textContent = `SCALE ${label}`;
  }

  setObjective(objective) {
    if (typeof objective !== "string" || objective.trim().length === 0) {
      throw new TypeError("The HUD objective must be a non-empty string.");
    }
    this.objectiveElement.textContent = objective.trim().toUpperCase();
  }

  setCompletedObjectives(completedBlueprints, requiredBlueprints, completedConnections, requiredConnections) {
    const values = [completedBlueprints, requiredBlueprints, completedConnections, requiredConnections];
    if (values.some((value) => !Number.isSafeInteger(value) || value < 0)
      || completedBlueprints > requiredBlueprints || completedConnections > requiredConnections) {
      throw new RangeError("Objective progress must contain valid completed and required counts.");
    }
    const text = `OBJECTIVES ${completedBlueprints}/${requiredBlueprints} · BRIDGES ${completedConnections}/${requiredConnections}`;
    if (this.completedElement.textContent !== text) this.completedElement.textContent = text;
  }

  showScoreFeedback(amount, reason, eventId) {
    if (!Number.isSafeInteger(amount) || amount <= 0
      || typeof reason !== "string" || reason.trim().length === 0
      || typeof eventId !== "string" || eventId.trim().length === 0) {
      throw new TypeError("Score feedback requires a positive amount, reason, and event ID.");
    }
    this.scoreFeedbackElement.textContent = `+${amount} ${reason.trim().toUpperCase()}`;
    this.scoreFeedbackElement.dataset.eventId = eventId;
    this.scoreFeedbackElement.classList.remove("is-visible");
    void this.scoreFeedbackElement.offsetWidth;
    this.scoreFeedbackElement.classList.add("is-visible");
  }

  clearScoreFeedback() {
    this.scoreFeedbackElement.classList.remove("is-visible");
    this.scoreFeedbackElement.textContent = "";
    delete this.scoreFeedbackElement.dataset.eventId;
  }

  setCounterweightStatus(message = null, warning = false) {
    if (message !== null && (typeof message !== "string" || message.trim().length === 0)) {
      throw new TypeError("The counterweight status must be a non-empty string or null.");
    }
    if (typeof warning !== "boolean") {
      throw new TypeError("The counterweight warning state must be a boolean.");
    }
    if (this.counterweightElement.hidden !== (message === null)) {
      this.counterweightElement.hidden = message === null;
    }
    const text = message || "";
    if (this.counterweightElement.textContent !== text) {
      this.counterweightElement.textContent = text;
    }
    this.counterweightElement.classList.toggle("is-warning", message !== null && warning);
  }

  setTimer(seconds = null) {
    if (seconds !== null && (!Number.isFinite(seconds) || seconds < 0)) {
      throw new RangeError("The level timer must be a non-negative number of seconds.");
    }
    this.remainingSeconds = seconds;
    this.updateTimer();
  }

  update(delta, energy = 100, cumulativeScore = 0, remainingSeconds = this.remainingSeconds) {
    if (!Number.isFinite(delta) || delta < 0) {
      throw new RangeError("The HUD update delta must be a non-negative number.");
    }
    if (!Number.isFinite(energy)) {
      throw new RangeError("Player energy must be a finite number.");
    }
    if (!Number.isSafeInteger(cumulativeScore) || cumulativeScore < 0) {
      throw new RangeError("The cumulative score must be a non-negative safe integer.");
    }
    if (remainingSeconds !== this.remainingSeconds) {
      this.setTimer(remainingSeconds);
    }

    this.updateScoreDisplay(cumulativeScore, delta);

    const clampedEnergy = Math.max(0, Math.min(100, energy));
    this.energyValue.textContent = `${Math.round(clampedEnergy)}%`;
    this.energyBar.setAttribute("aria-valuenow", String(Math.round(clampedEnergy)));
    this.energyFill.style.transform = `scaleX(${clampedEnergy / 100})`;
  }

  updateScoreDisplay(cumulativeScore, delta = null) {
    if (!Number.isSafeInteger(cumulativeScore) || cumulativeScore < 0) {
      throw new RangeError("The cumulative score must be a non-negative safe integer.");
    }
    const score = this.scoreManager.getScore();
    const target = this.scoreManager.getTargetScore();
    const progress = this.scoreManager.getProgress();
    if (delta === 0) {
      this.displayedProgress = progress;
    } else if (delta !== null) {
      const smoothing = 1 - Math.exp(-delta * 9);
      this.displayedProgress += (progress - this.displayedProgress) * smoothing;
    }
    if (Math.abs(progress - this.displayedProgress) < .001) {
      this.displayedProgress = progress;
    }

    this.scoreElement.textContent = String(score);
    this.targetElement.textContent = String(target);
    this.progressText.textContent = `${score} / ${target}  ·  ${Math.round(progress * 100)}%  ·  TOTAL ${cumulativeScore}`;
    this.progressBar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    this.progressFill.style.transform = `scaleX(${this.displayedProgress})`;
  }

  updateTimer() {
    if (this.remainingSeconds === null) {
      if (this.timeElement.textContent !== "NO TIMER") this.timeElement.textContent = "NO TIMER";
      this.timeElement.classList.remove("is-warning");
      this.timeElement.classList.remove("is-urgent");
      this.timeElement.removeAttribute("aria-label");
      return;
    }
    const seconds = Math.ceil(this.remainingSeconds);
    const minutes = Math.floor(seconds / 60);
    const display = `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    if (this.timeElement.textContent !== display) this.timeElement.textContent = display;
    this.timeElement.classList.toggle("is-warning", this.remainingSeconds <= 30);
    this.timeElement.classList.toggle("is-urgent", this.remainingSeconds <= 10);
    const label = `${seconds} seconds remaining`;
    if (this.timeElement.getAttribute("aria-label") !== label) {
      this.timeElement.setAttribute("aria-label", label);
    }
  }
}
