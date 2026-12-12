import { getTargetScore as getConfiguredTargetScore } from "./levels.js";

export const SCORE_REWARDS = Object.freeze({
  polarityConnection: 50,
  blueprintSection: 100,
  bridgeSection: 100,
  blueprintObjective: 150,
  advancedPantographChallenge: 200,
  specialLevelObjective: 250
});

export class ScoreManager {
  constructor(targetScore = getConfiguredTargetScore(1)) {
    if (!Number.isSafeInteger(targetScore) || targetScore <= 0) {
      throw new RangeError("The score target must be a positive safe integer.");
    }
    this.targetScore = targetScore;
    this.score = 0;
    this.cumulativeScore = 0;
    this.completedRewards = new Map();
    this.completedLevelIds = new Set();
  }

  addScore(amount, reason, uniqueId) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new RangeError("Score awards must be positive safe integers.");
    }
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new TypeError("Every score award requires a non-empty reason.");
    }
    if (typeof uniqueId !== "string" || uniqueId.trim().length === 0) {
      throw new TypeError("Every score award requires a unique action ID.");
    }
    const actionId = uniqueId.trim();
    const normalizedReason = reason.trim();
    if (this.completedRewards.has(actionId)) {
      return { awarded: 0, duplicate: true, reason: normalizedReason, uniqueId: actionId, score: this.score };
    }

    const remaining = this.targetScore - this.score;
    const awarded = this.isTargetReached() ? 0 : Math.min(amount, remaining);
    if (!Number.isSafeInteger(this.score + awarded)) {
      throw new RangeError("Level score exceeds the safe integer range.");
    }
    this.score += awarded;
    this.completedRewards.set(actionId, Object.freeze({
      requestedAmount: amount,
      awarded,
      reason: normalizedReason
    }));
    return {
      awarded,
      duplicate: false,
      reason: normalizedReason,
      uniqueId: actionId,
      score: this.score,
      targetReached: this.isTargetReached()
    };
  }

  getScore() {
    return this.score;
  }

  getTargetScore(level = null) {
    if (level !== null) return getConfiguredTargetScore(level);
    return this.targetScore;
  }

  setTargetScore(targetScore, levelId = null) {
    if (!Number.isSafeInteger(targetScore) || targetScore <= 0) {
      throw new RangeError("The score target must be a positive safe integer.");
    }
    if (levelId !== null && getConfiguredTargetScore(levelId) !== targetScore) {
      throw new RangeError(`Level ${levelId} must use its configured score target.`);
    }
    this.targetScore = targetScore;
    this.score = Math.min(this.score, targetScore);
  }

  resetLevelScore() {
    this.score = 0;
    this.completedRewards.clear();
  }

  getProgress() {
    return Math.min(1, this.score / this.targetScore);
  }

  getCumulativeScore() {
    return this.cumulativeScore;
  }

  isTargetReached() {
    return this.score >= this.targetScore;
  }

  recordLevelCompletion(levelId) {
    if (!Number.isSafeInteger(levelId) || levelId < 1) {
      throw new RangeError("A completed level requires a valid level number.");
    }
    if (this.completedLevelIds.has(levelId)) return false;
    if (getConfiguredTargetScore(levelId) !== this.targetScore || !this.isTargetReached()) {
      throw new Error("A level can only add to the cumulative score after reaching its configured target.");
    }
    if (!Number.isSafeInteger(this.cumulativeScore + this.score)) {
      throw new RangeError("Cumulative score exceeds the safe integer range.");
    }
    this.completedLevelIds.add(levelId);
    this.cumulativeScore += this.score;
    return true;
  }

  resetCampaign() {
    this.cumulativeScore = 0;
    this.completedLevelIds.clear();
    this.resetLevelScore();
  }
}
