import { Player } from "./player.js";
import { getLevels } from "./levels.js";
import { Controls } from "./controls.js";
import {
  CrackingStoneHall,
  CrystalCourtyard,
  ImperialGarden,
  ImperialTerrace,
  JadePantographFinale
} from "./environment.js";
import { getPlatforms } from "./platforms.js";
import { CounterweightSystem } from "./counterweights.js";
import { ScoreManager, SCORE_REWARDS } from "./score.js";
import { GameHUD } from "./hud.js";
import { TimerManager } from "./timer.js";
import { Pantograph } from "./pantograph.js";
import { PolarityPuzzle } from "./polarity.js";
import {
  BlueprintPuzzle,
  CRACKING_PATTERNS,
  CRYSTAL_PATTERNS,
  FINALE_PATTERNS,
  IMPERIAL_PATTERNS,
  JADE_PATTERNS
} from "./blueprint.js";

const COLORS = {
  gold: "#c9a96a",
  pale: "#f0ead4",
  muted: "#d0d2b9"
};

export class Game {
  constructor(
    canvas,
    onStatus = () => {},
    onModeChange = () => {},
    hudRoot,
    onConnectionSound = () => {},
    onInteractionChange = () => {},
    onAudioEvent = () => {}
  ) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("Jade Pantograph could not create a 2D canvas context.");
    }

    this.onStatus = onStatus;
    this.onModeChange = onModeChange;
    this.onConnectionSound = onConnectionSound;
    this.onAudioEvent = onAudioEvent;
    this.width = 0;
    this.height = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.levelElapsed = 0;
    this.loading = 0;
    this.destroyed = false;
    this.frameRequestId = null;
    this.mode = "loading";
    this.levels = getLevels();
    this.level = this.levels[0];
    this.completedLevelCount = 0;
    this.tutorialSeen = false;
    this.transitionRemaining = 0;
    this.pausedFromMode = null;
    this.scoreManager = new ScoreManager(this.level.targetScore);
    this.hud = new GameHUD(hudRoot, this.scoreManager);
    this.timerManager = new TimerManager(this.level.timerSeconds);
    this.hud.setLevel(this.level.id, this.level.title);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.completedObjectives = new Set();
    this.scoreFeedback = [];
    this.targetReachedFeedback = 0;
    this.player = new Player();
    this.environment = new ImperialGarden();
    this.crystalCourtyard = new CrystalCourtyard();
    this.imperialTerrace = new ImperialTerrace();
    this.crackingStoneHall = new CrackingStoneHall();
    this.jadePantographFinale = new JadePantographFinale();
    this.counterweights = new CounterweightSystem();
    this.counterweightCollisionActive = false;
    this.counterweightWarningActive = false;
    this.counterweightSoundCooldown = 0;
    this.footstepSoundCooldown = 0;
    this.pantographSoundCooldown = 0;
    this.lastPantographSoundPosition = null;
    this.pantograph = new Pantograph(this.level.pantographRatio);
    this.polarityPuzzle = new PolarityPuzzle();
    this.blueprintPuzzle = new BlueprintPuzzle({
      requiredRatio: this.level.blueprintRatio,
      requiredPolarityConnections: this.level.requiredPolarityConnections || 1
    });
    this.platforms = [];
    this.jadeObjects = [
      { id: "jade-reliquary-east", label: "Jade Reliquary", x: 0, y: 0, radius: 15, selected: false },
      { id: "jade-reliquary-west", label: "Jade Reliquary", x: 0, y: 0, radius: 15, selected: false }
    ];
    this.controls = new Controls(
      canvas,
      this.player,
      (message) => this.onStatus(message),
      () => this.isGameplayActive(),
      () => this.startGame(),
      () => this.jump(),
      () => this.jadeObjects,
      (object, action) => this.interactWithObject(object, action),
      this.pantograph,
      this.polarityPuzzle,
      (result) => this.handlePolarityResult(result),
      this.blueprintPuzzle,
      (output, ratio, polarityConnections) => this.handleBlueprintAction(output, ratio, polarityConnections),
      onInteractionChange,
      (station) => this.level.id < 4 || !this.counterweights.getBlockingWeight(station)
    );
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.frame = this.frame.bind(this);
  }

  start() {
    if (this.destroyed) {
      throw new Error("Cannot start a destroyed Jade Pantograph game.");
    }
    this.resizeObserver.observe(this.canvas);
    this.resize();
    this.onStatus("Initializing Jade Pantograph.");
    this.frameRequestId = requestAnimationFrame(this.frame);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.timerManager.stop();
    this.resizeObserver.disconnect();
    this.controls.destroy();
    if (this.frameRequestId !== null) cancelAnimationFrame(this.frameRequestId);
    this.frameRequestId = null;
  }

  startGame(levelId = 1) {
    if (this.mode !== "menu") return false;
    if (levelId === 2) {
      if (this.completedLevelCount < 1) return false;
      this.loadLevelTwoIntro();
      return true;
    }
    if (levelId === 3) {
      if (this.completedLevelCount < 2) return false;
      this.loadLevelThreeIntro();
      return true;
    }
    if (levelId === 4) {
      if (this.completedLevelCount < 3) return false;
      this.loadLevelFourIntro();
      return true;
    }
    if (levelId === 5) {
      if (this.completedLevelCount < 4) return false;
      this.loadLevelFiveIntro();
      return true;
    }
    if (levelId !== 1) return false;
    this.configureLevel(this.levels[0]);
    this.mode = this.tutorialSeen ? "level1" : "tutorial";
    this.resetLevelState();
    this.onModeChange(this.mode);
    if (this.mode === "level1") this.canvas.focus();
    this.onStatus(this.mode === "tutorial"
      ? "Jade Garden tutorial. Review the instructions, then enter the garden."
      : "Jade Garden: connect an opposite-polarity pair and trace the miniature blueprint.");
    return true;
  }

  dismissTutorial() {
    if (this.mode !== "tutorial") return false;
    this.tutorialSeen = true;
    this.mode = "level1";
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Jade Garden: connect an opposite-polarity pair and trace the miniature blueprint.");
    return true;
  }

  loadLevelTwoIntro() {
    this.level = this.levels[1];
    this.timerManager.reset(this.level.timerSeconds);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.transitionRemaining = 0;
    this.mode = "level2-intro";
    this.onModeChange(this.mode);
    this.onStatus("Level 2 unlocked: Crystal Courtyard.");
  }

  startLevelTwo() {
    if (this.mode !== "level2-intro" || this.completedLevelCount < 1) return false;
    this.configureLevel(this.levels[1]);
    this.mode = "level2";
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Crystal Courtyard: complete both polarity bridges, then trace each crystal blueprint with Node C.");
    return true;
  }

  loadLevelThreeIntro() {
    this.level = this.levels[2];
    this.scoreManager.setTargetScore(this.level.targetScore, this.level.id);
    this.scoreManager.resetLevelScore();
    this.completedObjectives.clear();
    this.scoreFeedback = [];
    this.targetReachedFeedback = 0;
    this.hud.setLevel(this.level.id, this.level.title);
    this.timerManager.reset(this.level.timerSeconds === undefined ? null : this.level.timerSeconds);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.hud.setObjective("IMPERIAL TERRACE UNLOCKED · ENTER TO BEGIN");
    this.hud.setCompletedObjectives(0, this.level.requiredBlueprints, 0, this.level.requiredPolarityConnections);
    this.hud.update(0, this.player.energy, this.getCumulativeScore());
    this.transitionRemaining = 0;
    this.mode = "level3-intro";
    this.onModeChange(this.mode);
    this.onStatus("Level 3 unlocked: Imperial Terrace.");
  }

  startLevelThree() {
    if (this.mode !== "level3-intro" || this.completedLevelCount < 2) return false;
    this.configureLevel(this.levels[2]);
    this.mode = "level3";
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Imperial Terrace: complete two polarity bridges and trace all three blueprints before time runs out.");
    return true;
  }

  loadLevelFourIntro() {
    this.level = this.levels[3];
    this.scoreManager.setTargetScore(this.level.targetScore, this.level.id);
    this.scoreManager.resetLevelScore();
    this.completedObjectives.clear();
    this.scoreFeedback = [];
    this.targetReachedFeedback = 0;
    this.hud.setLevel(this.level.id, this.level.title);
    this.timerManager.reset(this.level.timerSeconds === undefined ? null : this.level.timerSeconds);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.hud.setObjective("CRACKING STONE HALL UNLOCKED · ENTER TO BEGIN");
    this.hud.setCompletedObjectives(0, this.level.requiredBlueprints, 0, this.level.requiredPolarityConnections);
    this.hud.update(0, this.player.energy, this.getCumulativeScore());
    this.transitionRemaining = 0;
    this.mode = "level4-intro";
    this.onModeChange(this.mode);
    this.onStatus("Level 4 unlocked: Cracking Stone Hall.");
  }

  startLevelFour() {
    if (this.mode !== "level4-intro" || this.completedLevelCount < 3) return false;
    this.configureLevel(this.levels[3]);
    this.mode = "level4";
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Cracking Stone Hall: connect two opposite-polarity seals and trace all three blueprints. Watch the counterweight paths.");
    return true;
  }

  startLevelFive() {
    if (this.mode !== "level5-intro" || this.completedLevelCount < 4) return false;
    this.configureLevel(this.levels[4]);
    this.mode = "level5";
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Jade Pantograph Finale: complete four palace seals and trace all four imperial blueprints with the Node D output.");
    return true;
  }

  loadLevelFiveIntro() {
    this.level = this.levels[4];
    this.scoreManager.setTargetScore(this.level.targetScore, this.level.id);
    this.scoreManager.resetLevelScore();
    this.completedObjectives.clear();
    this.scoreFeedback = [];
    this.targetReachedFeedback = 0;
    this.hud.setLevel(this.level.id, this.level.title);
    this.timerManager.reset(this.level.timerSeconds === undefined ? null : this.level.timerSeconds);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.hud.setObjective("JADE PANTOGRAPH FINALE UNLOCKED · FOUR-NODE LINKAGE READY");
    this.hud.setCompletedObjectives(0, this.level.requiredBlueprints, 0, this.level.requiredPolarityConnections);
    this.hud.update(0, this.player.energy, this.getCumulativeScore());
    this.transitionRemaining = 0;
    this.mode = "level5-intro";
    this.onModeChange(this.mode);
    this.onStatus("Level 5 unlocked: Jade Pantograph Finale. Enter the final palace.");
  }

  configureLevel(level) {
    this.level = level;
    this.scoreManager.setTargetScore(level.targetScore, level.id);
    this.timerManager.reset(level.timerSeconds === undefined ? null : level.timerSeconds);
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.hud.setLevel(level.id, level.title);
    this.hud.setObjective(level.id === 2
      ? "CONNECT TWO BRIDGE PAIRS · TRACE THE CRYSTAL BLUEPRINT"
      : level.id === 3
        ? "CONNECT TWO BRIDGES · COMPLETE ALL THREE IMPERIAL BLUEPRINTS"
        : level.id === 4
          ? "CONNECT TWO SEALS · WAIT FOR SAFE WINDOWS · COMPLETE THREE BLUEPRINTS"
            : level.id === 5
              ? "CONNECT FOUR PALACE SEALS · TRACE FOUR BLUEPRINTS · WATCH THE COUNTERWEIGHTS"
              : "CONNECT OPPOSITE POLARITIES · TRACE THE BLUEPRINT");
    this.pantograph.setRatios(
      level.pantographRatio || 2,
      level.secondPantographRatio || 1.5,
        level.nodeCount >= 3,
        level.thirdPantographRatio || 1.5,
        level.nodeCount === 4
    );
    this.polarityPuzzle.setAdditionalConnectionPoints(this.getAdditionalConnectionPoints(level.id));
    this.blueprintPuzzle.configure({
      requiredRatio: level.blueprintRatio || 2,
      patterns: level.blueprintSet === "crystal"
        ? CRYSTAL_PATTERNS
        : level.blueprintSet === "imperial"
          ? IMPERIAL_PATTERNS
          : level.blueprintSet === "cracking"
            ? CRACKING_PATTERNS
            : level.blueprintSet === "finale" ? FINALE_PATTERNS : JADE_PATTERNS,
      requiredPolarityConnections: level.requiredPolarityConnections || 1,
      expandedLayout: level.id === 2 || level.id === 4 || level.id === 5,
      outputNodeLabel: level.id === 5 ? "D" : undefined
    });
    this.player.speed = level.playerSpeed || 235;
    this.platforms = getPlatforms(this.width, this.height, level.id);
    const usesCounterweights = level.id >= 4;
    this.counterweights.configure(usesCounterweights ? this.width : 0, usesCounterweights ? this.height : 0, level.id);
    this.hud.setCounterweightStatus(null);
  }

  getAdditionalConnectionPoints(levelId = this.level.id) {
    if (!this.width || !this.height) return [];
    if (levelId === 2) {
      return [{ id: "moon-bridge", label: "MOON BRIDGE", x: this.width * .49, y: this.height * .79 }];
    }
    if (levelId === 3) {
      return [
        { id: "west-bridge", label: "WEST BRIDGE", x: this.width * .2, y: this.height * .76 },
        { id: "east-bridge", label: "EAST BRIDGE", x: this.width * .8, y: this.height * .76 },
        { id: "high-terrace", label: "HIGH TERRACE", x: this.width * .5, y: this.height * .55 }
      ];
    }
    if (levelId === 4) {
      return [
        { id: "west-seal", label: "WEST SEAL", x: this.width * .2, y: this.height * .78 },
        { id: "north-seal", label: "NORTH SEAL", x: this.width * .5, y: this.height * .73 },
        { id: "east-seal", label: "EAST SEAL", x: this.width * .8, y: this.height * .78 },
        { id: "vault-seal", label: "VAULT SEAL", x: this.width * .5, y: this.height * .56 }
      ];
    }
    if (levelId === 5) {
      return [
        { id: "west-palace-seal", label: "WEST PALACE SEAL", x: this.width * .18, y: this.height * .7 },
        { id: "jade-bridge-seal", label: "JADE BRIDGE SEAL", x: this.width * .39, y: this.height * .7 },
        { id: "golden-gate-seal", label: "GOLDEN GATE SEAL", x: this.width * .61, y: this.height * .7 },
        { id: "east-palace-seal", label: "EAST PALACE SEAL", x: this.width * .82, y: this.height * .7 }
      ];
    }
    return [];
  }

  updateMovingPlatforms() {
    for (const platform of this.platforms) {
      if (!platform.moving) continue;
      const previousLeft = Number.isFinite(platform.left) ? platform.left : null;
      const previousTop = Number.isFinite(platform.top) ? platform.top : null;
      const angle = this.levelElapsed * Math.PI * 2 / platform.period + platform.phase;
      platform.left = platform.baseLeft + (0.5 + 0.5 * Math.sin(angle)) * platform.travelX;
      platform.right = platform.left + platform.platformWidth;
      platform.top = platform.baseTop + Math.sin(angle + Math.PI / 2) * platform.verticalAmplitude;
      platform.deltaX = previousLeft === null ? 0 : platform.left - previousLeft;
      platform.deltaY = previousTop === null ? 0 : platform.top - previousTop;
    }
  }

  updatePantographAlignment() {
    const target = this.blueprintPuzzle.getTargetPoint(this.blueprintPuzzle.marks.length);
    if (!target || this.blueprintPuzzle.complete
      || this.polarityPuzzle.connections.length < this.blueprintPuzzle.requiredPolarityConnections) {
      this.pantograph.setAlignmentState("idle");
      return;
    }
    const output = this.pantograph.getOutputNode();
    const error = Math.hypot(target.x - output.x, target.y - output.y);
    if (error <= this.blueprintPuzzle.getTolerance()) {
      this.pantograph.setAlignmentState("aligned");
    } else if (this.blueprintPuzzle.warningTime > 0) {
      this.pantograph.setAlignmentState("misaligned");
    } else {
      this.pantograph.setAlignmentState("idle");
    }
  }

  isGameplayActive() {
    return ["level1", "level2", "level3", "level4", "level5"].includes(this.mode);
  }

  getGameplayMode() {
    return `level${this.level.id}`;
  }

  getScore() {
    return this.scoreManager.getScore();
  }

  getTargetScore(level = this.level.id) {
    return this.scoreManager.getTargetScore(level);
  }

  resetLevelScore() {
    this.scoreManager.resetLevelScore();
    this.completedObjectives.clear();
    this.scoreFeedback = [];
    this.targetReachedFeedback = 0;
    this.hud.clearScoreFeedback();
    this.hud.setCompletedObjectives(
      0,
      this.level.requiredBlueprints,
      0,
      this.level.requiredPolarityConnections
    );
    this.hud.updateScoreDisplay(this.getCumulativeScore(), 0);
  }

  getProgress() {
    return this.scoreManager.getProgress();
  }

  getCumulativeScore() {
    return this.scoreManager.getCumulativeScore();
  }

  isTargetReached() {
    return this.scoreManager.isTargetReached();
  }

  addScore(amount, reason, uniqueId, position = null) {
    if (!this.isGameplayActive()) {
      throw new Error("Score can only be awarded during active gameplay.");
    }
    const result = this.scoreManager.addScore(amount, reason, uniqueId);
    if (result.duplicate || result.awarded === 0) return result;

    const point = position && Number.isFinite(position.x) && Number.isFinite(position.y)
      ? position
      : { x: this.width / 2, y: Math.max(100, this.height * .18) };
    this.scoreFeedback.push({
      amount: result.awarded,
      reason: result.reason,
      x: Math.max(24, Math.min(this.width - 24, point.x)),
      y: Math.max(72, Math.min(this.height - 32, point.y)),
      age: 0,
      duration: 1.15,
      special: /objective|challenge/i.test(result.reason)
    });
    if (this.scoreFeedback.length > 12) this.scoreFeedback.shift();
    this.hud.showScoreFeedback(result.awarded, result.reason, uniqueId);
    this.hud.updateScoreDisplay(this.getCumulativeScore());
    if (result.targetReached) this.targetReachedFeedback = 2.2;
    return result;
  }

  updateScoreFeedback(delta) {
    if (this.mode === "paused") return;
    this.scoreFeedback = this.scoreFeedback.filter((effect) => {
      effect.age += delta;
      return effect.age < effect.duration;
    });
    this.targetReachedFeedback = Math.max(0, this.targetReachedFeedback - delta);
  }

  resetLevelState() {
    this.controls.cancelCurrentDrag();
    this.controls.selectTarget(null);
    this.controls.setHover(null, this.controls.lastPoint);
    this.controls.setToolMode(null);
    this.resetLevelScore();
    this.timerManager.reset(this.level.timerSeconds === undefined ? null : this.level.timerSeconds);
    this.timerManager.start();
    this.hud.setTimer(this.timerManager.getRemainingSeconds());
    this.levelElapsed = 0;
    this.platforms = getPlatforms(this.width, this.height, this.level.id);
    this.updateMovingPlatforms();
    const usesCounterweights = this.level.id >= 4;
    this.counterweights.configure(
      usesCounterweights ? this.width : 0,
      usesCounterweights ? this.height : 0,
      this.level.id
    );
    this.counterweights.update(0);
    this.counterweightCollisionActive = false;
    this.counterweightWarningActive = false;
    this.counterweightSoundCooldown = 0;
    this.footstepSoundCooldown = 0;
    this.pantographSoundCooldown = 0;
    this.hud.setCounterweightStatus(null);
    this.player.spawn(this.width * .5, this.platforms, this.width, this.height);
    this.pantograph.reset();
    this.lastPantographSoundPosition = { ...this.pantograph.nodeA };
    this.polarityPuzzle.reset();
    this.blueprintPuzzle.reset();
    this.jadeObjects.forEach((object, index) => {
      object.x = this.width * (index === 0 ? .24 : .76);
      object.y = this.height * .72;
      object.selected = false;
    });
    this.hud.setCompletedObjectives(
      0,
      this.level.requiredBlueprints,
      0,
      this.level.requiredPolarityConnections
    );
    this.hud.update(0, this.player.energy, this.getCumulativeScore());
  }

  restartLevel() {
    if (!this.isGameplayActive() && this.mode !== "paused" && this.mode !== "level-failed") return false;
    if (this.mode === "paused" && !this.pausedFromMode) return false;
    this.mode = this.mode === "paused" ? this.pausedFromMode : this.getGameplayMode();
    this.pausedFromMode = null;
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus(`Level ${this.level.id} restarted. Score, timer, player, polarity, and blueprint progress have been reset.`);
    return true;
  }

  pause() {
    if (!this.isGameplayActive()) return false;
    this.controls.clearTap();
    this.controls.cancelCurrentDrag();
    this.timerManager.pause();
    this.pausedFromMode = this.mode;
    this.mode = "paused";
    this.controls.keys.clear();
    this.onModeChange(this.mode);
    this.onStatus("Game paused. Resume to continue from this state.");
    return true;
  }

  resume() {
    if (this.mode !== "paused" || !this.pausedFromMode) return false;
    this.mode = this.pausedFromMode;
    this.pausedFromMode = null;
    this.timerManager.resume();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("Game resumed.");
    return true;
  }

  jump() {
    const jumped = this.isGameplayActive() && this.player.jump();
    if (jumped) this.onAudioEvent("jump");
    return jumped;
  }

  interactWithObject(object, action) {
    this.jadeObjects.forEach((item) => { item.selected = item === object; });
    if (action !== "select") this.player.interact();
  }

  handlePolarityResult(result) {
    if (result.type === "blocked") {
      this.hud.setCounterweightStatus("WAIT · BRIDGE STATION BLOCKED", true);
      this.onStatus("A stone counterweight blocks this bridge station. Wait for it to clear before docking the block.");
      return;
    }
    if (result.type === "connected") {
      const objectiveId = `level-${this.level.id}:polarity:${result.id}`;
      if (this.completedObjectives.has(objectiveId)) return;
      this.completedObjectives.add(objectiveId);
      const station = this.polarityPuzzle.getConnectionPoints(this.pantograph.getOutputNode())
        .find((point) => point.id === result.connectionPointId);
      const position = station || this.pantograph.getOutputNode();
      let pointsAwarded = this.addScore(
        SCORE_REWARDS.polarityConnection,
        "Opposite polarity",
        `${objectiveId}:connection`,
        position
      ).awarded;
      if (result.bridge) {
        pointsAwarded += this.addScore(
          SCORE_REWARDS.bridgeSection,
          "Bridge section",
          `${objectiveId}:bridge`,
          position
        ).awarded;
      }
      this.onConnectionSound(result.bridge ? "bridge" : "polarity");
      this.hud.setCompletedObjectives(
        this.blueprintPuzzle.completedPatterns.size,
        this.level.requiredBlueprints,
        this.polarityPuzzle.connections.length,
        this.level.requiredPolarityConnections
      );
      if (this.mode === "level-complete" || this.mode === "final-victory") return;
      this.completeLevelIfReady();
      if (this.mode === "level-complete" || this.mode === "final-victory") return;
      this.onStatus(`${result.stationLabel} polarity bridge complete.${pointsAwarded ? ` +${pointsAwarded} points.` : ""}`);
      return;
    }
    if (result.type === "mismatch") {
      this.onAudioEvent("invalid");
      this.onStatus("Polarity mismatch. Connect a positive block to a negative block. No score awarded.");
    } else if (result.type === "docked") {
      const stationLabel = result.stationLabel || (result.stationId === "pantograph"
        ? `Node ${this.level.id > 1 ? "C" : "B"}`
        : "bridge station");
      this.onStatus(`Block docked at ${stationLabel}. Drop the opposite polarity there.`);
    } else if (result.type === "station-mismatch") {
      this.onStatus("Finish this opposite-polarity pair at the same bridge point.");
    } else if (result.type === "station-occupied") {
      this.onStatus("That bridge point is already complete. Use the other connection point.");
    } else if (result.type === "released") {
      this.onStatus("Block released. Drop it inside a glowing pantograph or bridge connection ring.");
    }
  }

  handleBlueprintAction(output, ratio, polarityConnections) {
    if (this.level.id >= 4) {
      const target = this.blueprintPuzzle.getTargetPoint(this.blueprintPuzzle.marks.length);
      const blocker = this.counterweights.getBlockingWeight(target);
      if (blocker) {
        this.hud.setCounterweightStatus("WAIT · TRACING POINT BLOCKED", true);
        this.onStatus("A stone counterweight is crossing the tracing point. Wait for a clear window, then try again.");
        return { type: "obstructed", counterweightId: blocker.id };
      }
    }
    const result = this.blueprintPuzzle.tryStamp(output, ratio, polarityConnections);
    let pointsAwarded = 0;
    if (result.type === "point" || result.type === "blueprint-complete") {
      this.onAudioEvent("trace");
      this.pantograph.setAlignmentState("aligned");
      this.pantograph.pulseNode(this.pantograph.getOutputNodeId());
      const patternId = this.blueprintPuzzle.pattern.id;
      const sectionIndex = result.type === "point" ? result.index : this.blueprintPuzzle.marks.length;
      const sectionId = `level-${this.level.id}:blueprint-section:${patternId}:${sectionIndex}`;
      if (!this.completedObjectives.has(sectionId)) {
        this.completedObjectives.add(sectionId);
        pointsAwarded += this.addScore(
          SCORE_REWARDS.blueprintSection,
          "Blueprint section",
          sectionId,
          output
        ).awarded;
      }
    }
    if (result.type === "blueprint-complete") {
      const objectiveId = `level-${this.level.id}:blueprint-objective:${result.id}`;
      if (!this.completedObjectives.has(objectiveId)) {
        this.completedObjectives.add(objectiveId);
        pointsAwarded += this.addScore(
          SCORE_REWARDS.blueprintObjective,
          "Blueprint objective",
          objectiveId,
          output
        ).awarded;
        if (this.level.nodeCount >= 3) {
          const challengeId = `level-${this.level.id}:advanced-pantograph`;
          if (!this.completedObjectives.has(challengeId)) {
            this.completedObjectives.add(challengeId);
            pointsAwarded += this.addScore(
              SCORE_REWARDS.advancedPantographChallenge,
              "Pantograph challenge",
              challengeId,
              output
            ).awarded;
          }
        }
        const completedBlueprints = this.blueprintPuzzle.completedPatterns.size;
        if (completedBlueprints >= this.level.requiredBlueprints) {
          const specialId = `level-${this.level.id}:special-objective`;
          if (!this.completedObjectives.has(specialId)) {
            this.completedObjectives.add(specialId);
            pointsAwarded += this.addScore(
              SCORE_REWARDS.specialLevelObjective,
              "Level objective",
              specialId,
              output
            ).awarded;
          }
        }
        this.onConnectionSound("objective");
        this.hud.setCompletedObjectives(
          completedBlueprints,
          this.level.requiredBlueprints,
          this.polarityPuzzle.connections.length,
          this.level.requiredPolarityConnections
        );
        if (this.mode === "level-complete" || this.mode === "final-victory") return result;
        this.onStatus(`${result.name} blueprint complete at ${result.accuracy}% accuracy.${pointsAwarded ? ` +${pointsAwarded} points.` : ""}`);
        this.completeLevelIfReady();
      }
    } else if (result.type === "polarity-required") {
      this.onStatus(`Blueprint locked. Complete ${result.required} opposite-polarity bridge connections first.`);
    } else if (result.type === "miss") {
      this.onAudioEvent("invalid");
      this.pantograph.setAlignmentState("misaligned");
      const outputName = `Node ${this.pantograph.getOutputNodeId()}`;
      this.onStatus(`${outputName} is ${Math.round(result.error)} pixels from the next point. Move Node A to align it, then click ${outputName}.`);
    } else if (result.type === "ratio") {
      this.onStatus(`This blueprint requires a ${result.requiredRatio}:1 pantograph ratio.`);
    } else if (result.type === "point") {
      this.onStatus(`Blueprint point ${result.index} of ${result.total} traced.${pointsAwarded ? ` +${pointsAwarded} points.` : ""} Move Node A to the next glowing point.`);
    } else if (result.type === "all-complete") {
      this.onStatus(`All ${this.blueprintPuzzle.patterns.length} blueprints are complete. The giant wall is fully constructed.`);
    } else if (result.type === "already-complete") {
      this.onStatus("This blueprint is complete. The next design is being prepared.");
    }
    return result;
  }

  completeLevelIfReady() {
    if (!this.isGameplayActive()
      || !this.isTargetReached()
      || this.blueprintPuzzle.completedPatterns.size < this.level.requiredBlueprints
      || this.polarityPuzzle.connections.length < this.level.requiredPolarityConnections) {
      return false;
    }
    return this.completeLevel();
  }

  completeLevel() {
    if (!this.isGameplayActive()
      || !this.isTargetReached()
      || this.blueprintPuzzle.completedPatterns.size < this.level.requiredBlueprints
      || this.polarityPuzzle.connections.length < this.level.requiredPolarityConnections) return false;
    this.completedLevelCount = Math.max(this.completedLevelCount, this.level.id);
    this.scoreManager.recordLevelCompletion(this.level.id);
    this.hud.updateScoreDisplay(this.getCumulativeScore());
    const finalLevel = this.level.id === 5;
    this.transitionRemaining = finalLevel ? 0 : 3;
    this.player.celebrate();
    this.controls.keys.clear();
    this.controls.cancelCurrentDrag();
    this.controls.setToolMode(null);
    this.mode = finalLevel ? "final-victory" : "level-complete";
    this.timerManager.stop();
    this.hud.update(0, this.player.energy, this.getCumulativeScore());
    this.onModeChange(this.mode);
    this.onStatus(finalLevel
      ? "Jade Pantograph mastered! All five levels are complete."
      : `Level ${this.level.id} completed! ${this.levels[this.level.id].title} will open shortly.`);
    return true;
  }

  advanceToNextLevel() {
    if (this.mode !== "level-complete" || this.transitionRemaining > 0) return false;
    const nextLevel = this.levels[this.level.id];
    if (!nextLevel) return false;
    this.configureLevel(nextLevel);
    this.mode = `level${nextLevel.id}`;
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus(`${nextLevel.title}: the next jade challenge begins.`);
    return true;
  }

  failLevel() {
    if (!this.isGameplayActive()) return false;
    this.timerManager.stop();
    this.controls.keys.clear();
    this.controls.cancelCurrentDrag();
    this.controls.setToolMode(null);
    this.mode = "level-failed";
    this.onModeChange(this.mode);
    this.onStatus(`Time expired. Retry ${this.level.title} or return to the menu.`);
    return true;
  }

  returnToMenu() {
    if (this.mode === "menu") {
      this.onStatus("You are already at the main menu.");
      return;
    }
    if (!["tutorial", "level1", "level2", "level3", "level4", "level5", "paused", "level-complete", "level-failed", "final-victory", "level2-intro", "level3-intro", "level4-intro", "level5-intro"].includes(this.mode)) return;
    this.controls.cancelCurrentDrag();
    this.timerManager.stop();
    this.pausedFromMode = null;
    this.mode = "menu";
    this.controls.keys.clear();
    this.controls.setToolMode(null);
    this.onModeChange(this.mode);
    this.onStatus("Returned to the main menu.");
  }

  replayCampaign() {
    if (this.mode !== "final-victory") return false;
    this.scoreManager.resetCampaign();
    this.tutorialSeen = true;
    this.configureLevel(this.levels[0]);
    this.mode = "level1";
    this.resetLevelState();
    this.onModeChange(this.mode);
    this.canvas.focus();
    this.onStatus("A new campaign begins in Jade Garden.");
    return true;
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const previousWidth = this.width;
    const previousHeight = this.height;
    this.width = bounds.width;
    this.height = bounds.height;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.platforms = getPlatforms(this.width, this.height, this.level.id);
    this.updateMovingPlatforms();
    const usesCounterweights = this.level.id >= 4;
    this.counterweights.configure(
      usesCounterweights ? this.width : 0,
      usesCounterweights ? this.height : 0,
      this.level.id
    );
    this.counterweights.update(this.levelElapsed);
    this.pantograph.resize(this.width, this.height);
    this.polarityPuzzle.resize(this.width, this.height);
    this.polarityPuzzle.setAdditionalConnectionPoints(this.getAdditionalConnectionPoints());
    this.blueprintPuzzle.resize(this.width, this.height);
    if (previousWidth && previousHeight) {
      this.jadeObjects.forEach((object) => {
        object.x *= this.width / previousWidth;
        object.y *= this.height / previousHeight;
      });
    } else {
      this.jadeObjects[0].x = this.width * .24;
      this.jadeObjects[0].y = this.height * .72;
      this.jadeObjects[1].x = this.width * .76;
      this.jadeObjects[1].y = this.height * .72;
    }
    this.player.resize(this.width, this.height);
  }

  frame(timestamp) {
    if (this.destroyed) return;
    const delta = this.lastTime ? Math.min((timestamp - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = timestamp;
    if (this.mode !== "paused") this.elapsed += delta;
    this.updateScoreFeedback(delta);
    if (this.mode === "loading") {
      this.loading = Math.min(1, this.loading + delta * 1.7);
      if (this.loading === 1) {
        this.mode = "menu";
        this.onModeChange(this.mode);
        this.onStatus("Jade Pantograph is ready. Select Play Game to enter the garden.");
      }
    }
    if (this.isGameplayActive()) {
      const timerUpdate = this.timerManager.update(delta);
      this.hud.update(delta, this.player.energy, this.getCumulativeScore(), timerUpdate.remainingSeconds);
      if (timerUpdate.warning30) {
        this.onStatus(`${this.level.title} warning: 30 seconds remain.`);
      }
      if (timerUpdate.warning10) {
        this.onStatus(`${this.level.title} warning: 10 seconds remain.`);
      }
      if (timerUpdate.expired) {
        this.failLevel();
      } else {
        this.levelElapsed += delta;
        this.counterweightSoundCooldown = Math.max(0, this.counterweightSoundCooldown - delta);
        this.footstepSoundCooldown = Math.max(0, this.footstepSoundCooldown - delta);
        this.pantographSoundCooldown = Math.max(0, this.pantographSoundCooldown - delta);
        this.updateMovingPlatforms();
        if (this.level.id >= 4) {
          this.counterweights.update(this.levelElapsed);
          const warningActive = this.counterweights.isWarningActive();
          if (warningActive && !this.counterweightWarningActive) {
            this.onAudioEvent("counterweightWarning");
          }
          this.counterweightWarningActive = warningActive;
          if (this.counterweightSoundCooldown === 0 && this.counterweights.weights.length > 0) {
            this.onAudioEvent("counterweight");
            this.counterweightSoundCooldown = 3.8;
          }
        } else {
          this.counterweightWarningActive = false;
        }
        const previousAnimationState = this.player.animationState;
        this.player.update(delta, this.width, this.height, this.controls.keys, this.platforms);
        if (this.player.animationState === "landing" && previousAnimationState !== "landing") {
          this.onAudioEvent("landing");
        }
        if (this.player.animationState === "walking" || this.player.animationState === "running") {
          if (this.footstepSoundCooldown === 0) {
            this.onAudioEvent("footstep");
            this.footstepSoundCooldown = this.player.animationState === "running" ? .3 : .43;
          }
        } else {
          this.footstepSoundCooldown = 0;
        }
        const counterweightCollision = this.level.id >= 4
          && this.counterweights.resolvePlayerCollision(this.player);
        if (counterweightCollision && !this.counterweightCollisionActive) {
          this.onStatus("A stone counterweight blocks the path. It will push you clear; wait for its warning cycle before crossing.");
        }
        this.counterweightCollisionActive = Boolean(counterweightCollision);
        this.hud.setScale(this.pantograph.getRatioLabel());
        this.pantograph.update(delta);
        const nodePosition = this.pantograph.nodeA;
        const previousNodePosition = this.lastPantographSoundPosition;
        if (previousNodePosition
          && this.pantographSoundCooldown === 0
          && Math.hypot(nodePosition.x - previousNodePosition.x, nodePosition.y - previousNodePosition.y) > 3) {
          this.onAudioEvent("pantograph");
          this.pantographSoundCooldown = .16;
        }
        this.lastPantographSoundPosition = { ...nodePosition };
        this.polarityPuzzle.update(delta, this.pantograph.getOutputNode(), this.pantograph.nodeRadius);
        if (this.blueprintPuzzle.update(delta)) {
          this.polarityPuzzle.reset();
          this.onStatus(this.level.id === 2
            ? `Next crystal design ready. Complete ${this.level.requiredPolarityConnections} opposite-polarity bridges to begin tracing.`
            : this.level.id === 3
              ? "Next Imperial blueprint ready. Complete both polarity bridges to unlock tracing."
              : "Next blueprint ready. Connect a fresh positive and negative pair to begin tracing.");
        }
        this.updatePantographAlignment();
        const blueprintCount = this.blueprintPuzzle.completedPatterns.size;
        this.hud.setCompletedObjectives(
          blueprintCount,
          this.level.requiredBlueprints,
          this.polarityPuzzle.connections.length,
          this.level.requiredPolarityConnections
        );
        const expectedPoint = this.level.id >= 4
          ? this.blueprintPuzzle.getTargetPoint(this.blueprintPuzzle.marks.length)
          : null;
        const blockedPoint = expectedPoint && this.counterweights.getBlockingWeight(expectedPoint);
        this.hud.setCounterweightStatus(
          this.level.id >= 4
            ? blockedPoint ? "WAIT · TRACING POINT BLOCKED" : this.counterweights.getWarningLabel()
            : null,
          this.level.id >= 4 && (Boolean(blockedPoint) || this.counterweights.isWarningActive())
        );
        this.hud.setObjective(this.level.id === 2
          ? `BRIDGE SEALS ${this.polarityPuzzle.connections.length}/${this.level.requiredPolarityConnections} · ${this.blueprintPuzzle.pattern.name}`
          : this.level.id === 3
            ? `BLUEPRINT ${blueprintCount}/3 · BRIDGES ${this.polarityPuzzle.connections.length}/${this.level.requiredPolarityConnections} · ${this.blueprintPuzzle.pattern.name}`
            : this.level.id === 4
              ? `BLUEPRINT ${blueprintCount}/3 · SEALS ${this.polarityPuzzle.connections.length}/${this.level.requiredPolarityConnections} · ${this.blueprintPuzzle.pattern.name}`
              : this.level.id === 5
                ? `BLUEPRINT ${blueprintCount}/4 · PALACE SEALS ${this.polarityPuzzle.connections.length}/${this.level.requiredPolarityConnections} · ${this.blueprintPuzzle.pattern.name}`
              : `TRACE ${this.blueprintPuzzle.pattern.name} · CONNECT AN OPPOSITE PAIR`);
      }
    }
    if (this.mode === "level-complete") {
      this.hud.updateScoreDisplay(this.getCumulativeScore(), delta);
      this.transitionRemaining = Math.max(0, this.transitionRemaining - delta);
      if (this.transitionRemaining === 0) {
        this.advanceToNextLevel();
      }
    }
    this.draw();
    this.frameRequestId = requestAnimationFrame(this.frame);
  }

  draw() {
    const ctx = this.context;
    const { width, height } = this;
    if (!width || !height) return;

    ctx.clearRect(0, 0, width, height);
    const activeEnvironment = this.level.id === 5
      ? this.jadePantographFinale
      : this.level.id === 4
        ? this.crackingStoneHall
        : this.level.id === 3
        ? this.imperialTerrace
        : this.level.id === 2 ? this.crystalCourtyard : this.environment;
    if (this.level.id === 5) {
      activeEnvironment.draw(ctx, width, height, this.elapsed, this.mode === "final-victory");
    } else {
      activeEnvironment.draw(ctx, width, height, this.elapsed);
    }
    if (this.mode === "menu") this.drawMenu(ctx, width, height);
    if (this.level.id >= 3
      && ["level3", "level4", "level5", "paused", "level-complete"].includes(this.mode)) {
      this.drawMovingPlatforms(ctx);
    }
    if (this.mode === "tutorial" || this.isGameplayActive() || this.mode === "paused" || this.mode === "level-complete") {
      this.controls.drawDragShadow(ctx);
      this.blueprintPuzzle.draw(ctx, this.elapsed, this.pantograph.getEffectiveRatio(), this.polarityPuzzle.connections.length);
      if (this.level.id >= 4) this.counterweights.draw(ctx, this.elapsed);
      this.pantograph.draw(ctx, this.elapsed);
      this.polarityPuzzle.draw(ctx, this.pantograph.getOutputNode(), this.pantograph.nodeRadius, this.elapsed);
      this.drawJadeObjects(ctx, width, height);
      this.drawGardenHeading(ctx, width, height);
      this.player.draw(ctx, COLORS, this.elapsed);
      this.controls.drawInteractionFeedback(ctx);
      if (this.mode === "level-complete") this.drawCompletionCelebration(ctx, width, height);
    }
    if (this.mode === "final-victory") this.drawCompletionCelebration(ctx, width, height);
    if (this.mode === "final-victory") this.player.draw(ctx, COLORS, this.elapsed);
    if (this.mode === "loading") this.drawLoading(ctx, width, height);
    this.drawScoreFeedback(ctx);
  }

  drawMovingPlatforms(ctx) {
    const scale = Math.min(this.width / 1200, this.height / 700);
    for (const platform of this.platforms) {
      if (!platform.moving) continue;
      const platformHeight = Math.max(8, 12 * scale);
      ctx.save();
      ctx.fillStyle = "rgba(4, 17, 15, .3)";
      ctx.fillRect(platform.left + 3 * scale, platform.top + platformHeight, platform.right - platform.left, 5 * scale);
      const stone = ctx.createLinearGradient(0, platform.top, 0, platform.top + platformHeight);
      stone.addColorStop(0, "#88aa8b");
      stone.addColorStop(.35, "#506f5a");
      stone.addColorStop(1, "#263e34");
      ctx.fillStyle = stone;
      ctx.strokeStyle = "rgba(231, 205, 137, .88)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.beginPath();
      ctx.roundRect(platform.left, platform.top, platform.right - platform.left, platformHeight, 4 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(236, 218, 164, .9)";
      for (const direction of [-1, 1]) {
        const x = direction < 0 ? platform.left + 9 * scale : platform.right - 9 * scale;
        ctx.beginPath();
        ctx.moveTo(x + direction * 3 * scale, platform.top - 5 * scale);
        ctx.lineTo(x - direction * 2 * scale, platform.top - 5 * scale);
        ctx.lineTo(x, platform.top - 8 * scale);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawMenu(ctx, width, height) {
    const scale = Math.min(width / 1200, height / 700);
    const left = width * .055;
    if (height < 360) {
      ctx.save();
      const shade = ctx.createLinearGradient(0, 0, width, 0);
      shade.addColorStop(0, "rgba(7, 24, 18, .9)");
      shade.addColorStop(1, "rgba(7, 24, 18, .5)");
      ctx.fillStyle = shade;
      ctx.fillRect(width * .035, height * .06, width * .93, height * .37);
      ctx.strokeStyle = "rgba(225, 195, 126, .42)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.beginPath();
      ctx.moveTo(width * .055, height * .06);
      ctx.lineTo(width * .77, height * .06);
      ctx.stroke();
      ctx.fillStyle = COLORS.gold;
      ctx.font = `${Math.max(8, 10 * scale)}px 'DM Mono', Consolas, monospace`;
      ctx.fillText("G0993  /  THE IMPERIAL GARDENS", width * .06, height * .17);
      ctx.fillStyle = COLORS.pale;
      ctx.font = `600 ${Math.max(19, Math.min(31, width * .075))}px Manrope, 'Segoe UI', sans-serif`;
      ctx.fillText("Jade Pantograph", width * .055, height * .3);
      ctx.fillStyle = COLORS.gold;
      ctx.font = `${Math.max(8, 9 * scale)}px 'DM Mono', Consolas, monospace`;
      ctx.fillText("THE ANCIENT ART OF SCALING", width * .06, height * .39);
      ctx.restore();
      return;
    }

    const panelWidth = width * .55;
    const top = height * .12;
    const panelHeight = height * .77;
    ctx.save();
    const shade = ctx.createLinearGradient(left, top, left + panelWidth, top);
    shade.addColorStop(0, "rgba(7, 24, 18, .92)");
    shade.addColorStop(.78, "rgba(7, 24, 18, .75)");
    shade.addColorStop(1, "rgba(7, 24, 18, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(left - 20 * scale, top, panelWidth, panelHeight);
    ctx.strokeStyle = "rgba(225, 195, 126, .42)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left + panelWidth * .78, top);
    ctx.stroke();

    ctx.fillStyle = COLORS.gold;
    ctx.font = `${Math.max(9, 11 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText("G0993   /   THE IMPERIAL GARDENS", left, height * .3);
    ctx.fillStyle = COLORS.pale;
    ctx.font = `600 ${Math.max(26, Math.min(66, width * .06))}px Manrope, 'Segoe UI', sans-serif`;
    ctx.fillText("Jade", left - 2, height * .42);
    ctx.fillText("Pantograph", left - 2, height * .51);
    ctx.fillStyle = COLORS.gold;
    ctx.font = `500 ${Math.max(10, Math.min(13, width * .012))}px 'DM Mono', Consolas, monospace`;
    ctx.fillText("THE ANCIENT ART OF SCALING", left, height * .57);
    ctx.fillStyle = COLORS.muted;
    ctx.font = `${Math.max(10, Math.min(14, width * .013))}px Manrope, 'Segoe UI', sans-serif`;
    ctx.fillText("Trace new designs beneath the palace lanterns.", left, height * .605);
    const ruleY = height * .65;
    ctx.strokeStyle = "rgba(225, 195, 126, .56)";
    ctx.beginPath();
    ctx.moveTo(left, ruleY);
    ctx.lineTo(left + Math.min(250 * scale, width * .35), ruleY);
    ctx.stroke();
    ctx.restore();
  }

  drawGardenHeading(ctx, width, height) {
    const scale = Math.min(width / 1200, height / 700);
    ctx.save();
    ctx.fillStyle = "rgba(8, 25, 18, .72)";
    ctx.fillRect(width * .025, height * .035, Math.min(width * .56, 410 * scale), 35 * scale);
    ctx.fillStyle = "#f0ead4";
    ctx.font = `500 ${Math.max(10, 13 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText(`LEVEL ${String(this.level.id).padStart(2, "0")}  /  ${this.level.title.toUpperCase()}`, width * .045, height * .078);
    ctx.fillStyle = "rgba(8, 25, 18, .65)";
    ctx.fillRect(width * .025, height * .91, Math.min(width * .76, 550 * scale), 24 * scale);
    ctx.fillStyle = "#e5d6ae";
    ctx.font = `${Math.max(9, 10 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText("A/D OR ARROWS: MOVE   ·   SPACE: JUMP   ·   SHIFT: RUN", width * .045, height * .945);
    ctx.restore();
  }

  drawScoreFeedback(ctx) {
    const scale = Math.min(this.width / 1200, this.height / 700);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const effect of this.scoreFeedback) {
      const progress = effect.age / effect.duration;
      ctx.globalAlpha = 1 - progress;
      ctx.shadowColor = effect.special ? "#fff0a8" : "#f4d786";
      ctx.shadowBlur = (effect.special ? 22 : 14) * scale;
      ctx.fillStyle = effect.special ? "#fff0a8" : "#fff1bd";
      ctx.font = `700 ${Math.max(14, (effect.special ? 25 : 21) * scale)}px 'DM Mono', Consolas, monospace`;
      const y = effect.y - progress * 42 * scale;
      ctx.fillText(`+${effect.amount}`, effect.x, y);
      ctx.shadowBlur = 5 * scale;
      ctx.fillStyle = "#bfe2a7";
      ctx.font = `600 ${Math.max(8, 9 * scale)}px 'DM Mono', Consolas, monospace`;
      ctx.fillText(effect.reason.toUpperCase(), effect.x, y + 15 * scale);
    }

    if (this.targetReachedFeedback > 0) {
      const progress = this.targetReachedFeedback / 2.2;
      const pulse = .94 + Math.sin(this.elapsed * 9) * .06;
      const alpha = Math.min(1, progress * 1.8);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "#f4d786";
      ctx.shadowBlur = 28 * scale;
      ctx.fillStyle = "#ffe6a0";
      ctx.font = `700 ${Math.max(16, 25 * scale * pulse)}px 'DM Mono', Consolas, monospace`;
      ctx.fillText("TARGET REACHED!", this.width / 2, this.height * .19);
    }
    ctx.restore();
  }

  drawCompletionCelebration(ctx, width, height) {
    ctx.save();
    const finale = this.mode === "final-victory";
    for (let index = 0; index < 36; index += 1) {
      const progress = (this.elapsed * .32 + index / 36) % 1;
      const angle = index * 2.399;
      const radius = 12 + progress * Math.min(width, height) * .5;
      const x = width * .5 + Math.cos(angle) * radius;
      const y = height * .46 + Math.sin(angle) * radius * .55 + progress * height * .16;
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = finale
        ? index % 3 === 0 ? "#fff0bc" : index % 2 ? "#f2cd72" : "#d9a83e"
        : index % 3 === 0 ? "#fff0bc" : index % 2 ? "#e7c46e" : "#92dba3";
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (index % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawJadeObjects(ctx, width, height) {
    const scale = this.player.height / 42;
    for (const object of this.jadeObjects) {
      const { x, y, radius } = object;
      const glowRadius = radius * (object.selected ? 2.4 : 1.8);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
      glow.addColorStop(0, "rgba(132, 235, 181, .28)");
      glow.addColorStop(1, "rgba(132, 235, 181, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(x, y + Math.sin(this.elapsed * 2 + x) * 2 * scale);
      ctx.rotate(Math.sin(this.elapsed * .8 + x) * .08);
      const gem = ctx.createLinearGradient(-radius, -radius, radius, radius);
      gem.addColorStop(0, "#daf3b3");
      gem.addColorStop(.42, "#71c79b");
      gem.addColorStop(1, "#278466");
      ctx.fillStyle = gem;
      ctx.strokeStyle = object.selected ? "#f2d58f" : "rgba(221, 246, 190, .9)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(radius * .72, -radius * .25);
      ctx.lineTo(radius * .48, radius);
      ctx.lineTo(-radius * .48, radius);
      ctx.lineTo(-radius * .72, -radius * .25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(234, 255, 215, .72)";
      ctx.lineWidth = Math.max(.7, scale * .7);
      ctx.beginPath();
      ctx.moveTo(0, -radius + 2 * scale);
      ctx.lineTo(0, radius - 2 * scale);
      ctx.moveTo(-radius * .54, -radius * .17);
      ctx.lineTo(radius * .54, -radius * .17);
      ctx.stroke();
      ctx.restore();

      if (object.selected) {
        ctx.save();
        ctx.fillStyle = "#f4e3b5";
        ctx.font = `${Math.max(9, 10 * scale)}px 'DM Mono', Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.fillText(object.label.toUpperCase(), x, y + radius + 16 * scale);
        ctx.restore();
      }
    }
  }

  drawLoading(ctx, width, height) {
    const scale = Math.min(width / 1200, height / 700);
    const x = width * .07;
    const y = height * .86;
    const barWidth = Math.min(180 * scale, width * .35);
    ctx.save();
    ctx.fillStyle = "rgba(7, 24, 18, .72)";
    ctx.fillRect(x - 12 * scale, y - 28 * scale, barWidth + 26 * scale, 48 * scale);
    ctx.fillStyle = COLORS.pale;
    ctx.font = `${Math.max(10, 12 * scale)}px 'DM Mono', Consolas, monospace`;
    ctx.fillText("PREPARING THE GARDEN", x, y - 10 * scale);
    ctx.fillStyle = "rgba(201, 169, 106, .35)";
    ctx.fillRect(x, y, barWidth, Math.max(2, 3 * scale));
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(x, y, barWidth * this.loading, Math.max(2, 3 * scale));
    ctx.restore();
  }
}
