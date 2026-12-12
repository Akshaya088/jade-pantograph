import { Game } from "./game.js";
import { getLevels } from "./levels.js";
import { SoundManager } from "./sound.js";

const canvas = document.querySelector("#game-canvas");
const interactionTooltip = document.querySelector("#interaction-tooltip");
const status = document.querySelector("#game-status");
const mainMenu = document.querySelector("#main-menu");
const playButton = document.querySelector("#play-game");
const levelButton = document.querySelector("#level-selection");
const howToButton = document.querySelector("#how-to-play");
const audioSettingsButton = document.querySelector("#audio-settings-open");
const soundButton = document.querySelector("#sound-toggle");
const soundState = document.querySelector("#sound-state");
const menuSoundButton = document.querySelector("#menu-sound-toggle");
const menuSoundState = document.querySelector("#menu-sound-state");
const musicButton = document.querySelector("#music-toggle");
const musicState = document.querySelector("#music-state");
const audioSupportNote = document.querySelector("#audio-support-note");
const masterVolume = document.querySelector("#master-volume");
const musicVolume = document.querySelector("#music-volume");
const effectsVolume = document.querySelector("#effects-volume");
const masterVolumeValue = document.querySelector("#master-volume-value");
const musicVolumeValue = document.querySelector("#music-volume-value");
const effectsVolumeValue = document.querySelector("#effects-volume-value");
const jumpButton = document.querySelector("#jump-button");
const restartControl = document.querySelector("#restart-control");
const gameControls = document.querySelector("#game-controls");
const pauseButton = document.querySelector("#pause-button");
const pausePanel = document.querySelector("#pause-panel");
const resumeButton = document.querySelector("#resume-game");
const restartButton = document.querySelector("#restart-game");
const pauseMainMenuButton = document.querySelector("#pause-main-menu");
const pauseMusicButton = document.querySelector("#pause-music-toggle");
const pauseMusicState = document.querySelector("#pause-music-state");
const pauseSoundButton = document.querySelector("#pause-sound-toggle");
const pauseSoundState = document.querySelector("#pause-sound-state");
const pullButton = document.querySelector("#pull-button");
const doubleTapButton = document.querySelector("#double-tap-button");
const dragButton = document.querySelector("#drag-button");
const gameHud = document.querySelector("#game-hud");
const exitButton = document.querySelector("#exit-back");
const menuFeedback = document.querySelector("#menu-feedback");
const panel = document.querySelector("#menu-panel");
const panelTitle = document.querySelector("#panel-title");
const panelBackButton = document.querySelector("#panel-back");
const levelsPanel = document.querySelector("#levels-panel");
const audioPanel = document.querySelector("#audio-panel");
const instructionsPanel = document.querySelector("#instructions-panel");
const tutorialPanel = document.querySelector("#tutorial-panel");
const tutorialButton = document.querySelector("#dismiss-tutorial");
const completionPanel = document.querySelector("#level-complete-panel");
const completionTitle = document.querySelector("#completion-title");
const completionLevelName = document.querySelector("#completion-level-name");
const completionScore = document.querySelector("#completion-score");
const completionTarget = document.querySelector("#completion-target");
const completionObjectives = document.querySelector("#completion-objectives");
const completionCumulative = document.querySelector("#completion-cumulative");
const completionMessage = document.querySelector("#completion-message");
const levelTwoPanel = document.querySelector("#level-two-panel");
const levelTwoStartButton = document.querySelector("#level-two-start");
const levelTwoReturnButton = document.querySelector("#level-two-return");
const levelThreePanel = document.querySelector("#level-three-panel");
const levelThreeStartButton = document.querySelector("#level-three-start");
const levelThreeReturnButton = document.querySelector("#level-three-return");
const levelFailedPanel = document.querySelector("#level-failed-panel");
const levelFailedTitle = document.querySelector("#level-failed-title");
const levelFailedName = document.querySelector("#level-failed-level-name");
const levelFailedCopy = document.querySelector("#level-failed-copy");
const levelFailedScore = document.querySelector("#level-failed-score");
const levelFailedRetryButton = document.querySelector("#level-failed-retry");
const levelFailedMenuButton = document.querySelector("#level-failed-menu");
const levelFourPanel = document.querySelector("#level-four-panel");
const levelFourStartButton = document.querySelector("#level-four-start");
const levelFourMenuButton = document.querySelector("#level-four-menu");
const levelFivePanel = document.querySelector("#level-five-panel");
const levelFiveStartButton = document.querySelector("#level-five-start");
const levelFiveMenuButton = document.querySelector("#level-five-menu");
const finalVictoryPanel = document.querySelector("#final-victory-panel");
const finalLevelScore = document.querySelector("#final-level-score");
const finalLevelTarget = document.querySelector("#final-level-target");
const finalCumulativeScore = document.querySelector("#final-cumulative-score");
const finalCompletedLevels = document.querySelector("#final-completed-levels");
const finalReplayButton = document.querySelector("#final-replay");
const finalMainMenuButton = document.querySelector("#final-main-menu");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Jade Pantograph requires a canvas element with id 'game-canvas'.");
}
if (!(interactionTooltip instanceof HTMLElement) || !(status instanceof HTMLElement) || !(mainMenu instanceof HTMLElement)
  || !(playButton instanceof HTMLButtonElement) || !(levelButton instanceof HTMLButtonElement)
  || !(howToButton instanceof HTMLButtonElement) || !(audioSettingsButton instanceof HTMLButtonElement)
  || !(soundButton instanceof HTMLButtonElement) || !(soundState instanceof HTMLElement)
  || !(menuSoundButton instanceof HTMLButtonElement) || !(menuSoundState instanceof HTMLElement)
  || !(musicButton instanceof HTMLButtonElement) || !(musicState instanceof HTMLElement)
  || !(audioSupportNote instanceof HTMLElement)
  || !(masterVolume instanceof HTMLInputElement) || !(musicVolume instanceof HTMLInputElement)
  || !(effectsVolume instanceof HTMLInputElement) || !(masterVolumeValue instanceof HTMLOutputElement)
  || !(musicVolumeValue instanceof HTMLOutputElement) || !(effectsVolumeValue instanceof HTMLOutputElement)
  || !(jumpButton instanceof HTMLButtonElement) || !(restartControl instanceof HTMLButtonElement)
  || !(gameControls instanceof HTMLElement) || !(pauseButton instanceof HTMLButtonElement)
  || !(pausePanel instanceof HTMLElement) || !(resumeButton instanceof HTMLButtonElement)
  || !(restartButton instanceof HTMLButtonElement) || !(pauseMainMenuButton instanceof HTMLButtonElement)
  || !(pauseMusicButton instanceof HTMLButtonElement) || !(pauseMusicState instanceof HTMLElement)
  || !(pauseSoundButton instanceof HTMLButtonElement) || !(pauseSoundState instanceof HTMLElement)
  || !(pullButton instanceof HTMLButtonElement) || !(doubleTapButton instanceof HTMLButtonElement)
  || !(dragButton instanceof HTMLButtonElement) || !(gameHud instanceof HTMLElement)
  || !(exitButton instanceof HTMLButtonElement)
  || !(menuFeedback instanceof HTMLElement) || !(panel instanceof HTMLElement) || !(panelTitle instanceof HTMLElement)
  || !(panelBackButton instanceof HTMLButtonElement) || !(levelsPanel instanceof HTMLElement)
  || !(audioPanel instanceof HTMLElement)
  || !(instructionsPanel instanceof HTMLElement) || !(tutorialPanel instanceof HTMLElement)
  || !(tutorialButton instanceof HTMLButtonElement) || !(completionPanel instanceof HTMLElement)
  || !(completionTitle instanceof HTMLElement) || !(completionScore instanceof HTMLElement)
  || !(completionTarget instanceof HTMLElement) || !(completionMessage instanceof HTMLElement)
  || !(levelTwoPanel instanceof HTMLElement) || !(levelTwoStartButton instanceof HTMLButtonElement)
  || !(levelTwoReturnButton instanceof HTMLButtonElement) || !(levelThreePanel instanceof HTMLElement)
  || !(levelThreeStartButton instanceof HTMLButtonElement) || !(levelThreeReturnButton instanceof HTMLButtonElement)
  || !(levelFailedPanel instanceof HTMLElement) || !(levelFailedRetryButton instanceof HTMLButtonElement)
  || !(levelFailedTitle instanceof HTMLElement) || !(levelFailedCopy instanceof HTMLElement)
  || !(levelFailedName instanceof HTMLElement) || !(levelFailedScore instanceof HTMLElement)
  || !(completionLevelName instanceof HTMLElement)
  || !(completionObjectives instanceof HTMLElement) || !(completionCumulative instanceof HTMLElement)
  || !(levelFailedMenuButton instanceof HTMLButtonElement) || !(levelFourPanel instanceof HTMLElement)
  || !(levelFourStartButton instanceof HTMLButtonElement) || !(levelFourMenuButton instanceof HTMLButtonElement)
  || !(levelFivePanel instanceof HTMLElement) || !(levelFiveStartButton instanceof HTMLButtonElement)
  || !(levelFiveMenuButton instanceof HTMLButtonElement) || !(finalVictoryPanel instanceof HTMLElement)
  || !(finalLevelScore instanceof HTMLElement) || !(finalLevelTarget instanceof HTMLElement)
  || !(finalCumulativeScore instanceof HTMLElement) || !(finalCompletedLevels instanceof HTMLOListElement)
  || !(finalReplayButton instanceof HTMLButtonElement)
  || !(finalMainMenuButton instanceof HTMLButtonElement)) {
  throw new Error("Jade Pantograph is missing a required menu element.");
}

const sound = new SoundManager(() => {
  audioSupportNote.textContent = "Audio is unavailable in this browser; the game remains fully playable.";
});
let panelOpener = null;
let previousMode = "loading";

function closePanel(restoreFocus = true) {
  if (panel.hidden) return;
  panel.hidden = true;
  if (restoreFocus && panelOpener instanceof HTMLElement && !panelOpener.hidden) {
    panelOpener.focus();
  }
  panelOpener = null;
}

function openPanel(type, opener) {
  if (type !== "levels" && type !== "instructions" && type !== "audio") {
    throw new Error(`Unknown menu panel: ${type}`);
  }
  panelOpener = opener;
  const isLevels = type === "levels";
  if (isLevels) populateLevels();
  if (type === "audio") syncAudioControls();
  panelTitle.textContent = isLevels ? "Level Selection" : type === "audio" ? "Audio Settings" : "How to Play";
  levelsPanel.hidden = !isLevels;
  audioPanel.hidden = type !== "audio";
  instructionsPanel.hidden = type !== "instructions";
  panel.hidden = false;
  panelBackButton.focus();
}

function populateLevels() {
  levelsPanel.replaceChildren();
  for (const level of getLevels(game.completedLevelCount)) {
    const button = document.createElement("button");
    const number = document.createElement("span");
    const title = document.createElement("span");
    const difficulty = document.createElement("span");
    const description = document.createElement("span");
    const stateRow = document.createElement("span");
    const accessState = document.createElement("span");
    const completionState = document.createElement("span");
    const completed = level.id <= game.completedLevelCount;

    button.type = "button";
    button.className = `level-card${completed ? " is-completed" : ""}`;
    button.disabled = !level.unlocked;
    number.className = "level-number";
    number.textContent = `LEVEL ${String(level.id).padStart(2, "0")}`;
    title.className = "level-title";
    title.textContent = level.title;
    difficulty.className = "level-difficulty";
    difficulty.textContent = level.difficulty;
    description.className = "level-description";
    description.textContent = level.description;
    stateRow.className = "level-state-row";
    accessState.className = "level-access";
    accessState.textContent = level.unlocked ? "UNLOCKED" : "LOCKED";
    completionState.className = "level-state";
    completionState.textContent = completed ? "COMPLETED" : "NOT CLEARED";
    stateRow.append(accessState, completionState);
    button.setAttribute("aria-label", `Level ${level.id}: ${level.title}. ${level.difficulty}. ${level.description} ${accessState.textContent.toLowerCase()}, ${completionState.textContent.toLowerCase()}.`);
    button.append(number, title, difficulty, description, stateRow);

    if (level.unlocked) {
      button.addEventListener("click", () => {
        sound.playEffect("select");
        closePanel(false);
        game.startGame(level.id);
      });
    }

    levelsPanel.append(button);
  }

  const note = document.createElement("p");
  note.className = "level-note";
  note.textContent = "Complete a level to unlock the one that follows.";
  levelsPanel.append(note);
}

const game = new Game(canvas, (message) => {
  status.textContent = message;
}, (mode) => {
  sound.setMode(mode, game.level.id);
  mainMenu.hidden = mode !== "menu";
  menuSoundButton.hidden = mode !== "menu";
  const showsHud = ["tutorial", "level1", "level2", "level3", "level4", "level5", "paused", "level-complete"].includes(mode);
  gameHud.hidden = !showsHud;
  gameHud.classList.toggle("is-paused", mode === "paused");
  syncAudioControls();
  gameControls.hidden = !["level1", "level2", "level3", "level4", "level5"].includes(mode);
  pausePanel.hidden = mode !== "paused";
  pauseButton.hidden = mode === "paused";
  tutorialPanel.hidden = mode !== "tutorial";
  completionPanel.hidden = mode !== "level-complete";
  levelTwoPanel.hidden = mode !== "level2-intro";
  levelThreePanel.hidden = mode !== "level3-intro";
  levelFailedPanel.hidden = mode !== "level-failed";
  levelFourPanel.hidden = mode !== "level4-intro";
  levelFivePanel.hidden = mode !== "level5-intro";
  finalVictoryPanel.hidden = mode !== "final-victory";
  if (mode === "level-complete") {
    completionTitle.textContent = "LEVEL COMPLETED!";
    completionLevelName.textContent = game.level.title.toUpperCase();
    completionScore.textContent = game.scoreManager.getScore().toLocaleString();
    completionTarget.textContent = game.scoreManager.getTargetScore().toLocaleString();
    completionObjectives.textContent = `OBJECTIVES COMPLETED · BLUEPRINTS ${game.blueprintPuzzle.completedPatterns.size}/${game.level.requiredBlueprints} · BRIDGES ${game.polarityPuzzle.connections.length}/${game.level.requiredPolarityConnections}`;
    completionCumulative.textContent = game.getCumulativeScore().toLocaleString();
    completionMessage.textContent = game.level.id === 1
      ? "Crystal Courtyard is opening…"
      : game.level.id === 2
        ? "Imperial Terrace is opening…"
        : game.level.id === 3
          ? "Cracking Stone Hall is opening…"
          : "Jade Pantograph Finale is opening…";
  }
  if (mode === "level-failed") {
    levelFailedTitle.textContent = "LEVEL FAILED!";
    levelFailedName.textContent = `LEVEL ${String(game.level.id).padStart(2, "0")} · ${game.level.title.toUpperCase()}`;
    levelFailedCopy.textContent = `${game.level.title} is unfinished. Retry to restart its timer, score, and puzzle progress.`;
    levelFailedScore.textContent = game.scoreManager.getScore().toLocaleString();
    levelFailedRetryButton.textContent = `RETRY ${game.level.title.toUpperCase()}`;
  }
  if (mode === "final-victory") {
    finalLevelScore.textContent = game.scoreManager.getScore().toLocaleString();
    finalLevelTarget.textContent = game.scoreManager.getTargetScore().toLocaleString();
    finalCumulativeScore.textContent = game.getCumulativeScore().toLocaleString();
    finalCompletedLevels.replaceChildren(...game.levels.map((level) => {
      const item = document.createElement("li");
      item.textContent = level.title;
      return item;
    }));
  }
  if (!["level1", "level2", "level3", "level4", "level5"].includes(mode)) interactionTooltip.hidden = true;
  pauseButton.setAttribute("aria-label", mode === "paused" ? "Resume game" : "Pause game");
  pauseButton.title = mode === "paused" ? "Resume game" : "Pause game";
  pauseButton.firstElementChild.textContent = mode === "paused" ? "▶" : "Ⅱ";
  syncToolButtons();
  if (mode !== "menu") closePanel(false);
  if (mode === "paused") resumeButton.focus();
  if (mode === "tutorial") tutorialButton.focus();
  if (mode === "level2-intro") levelTwoStartButton.focus();
  if (mode === "level3-intro") levelThreeStartButton.focus();
  if (mode === "level-failed") levelFailedRetryButton.focus();
  if (mode === "level4-intro") levelFourStartButton.focus();
  if (mode === "level5-intro") levelFiveStartButton.focus();
  if (mode === "final-victory") finalReplayButton.focus();
  if ((mode === "level1" || mode === "level2" || mode === "level3" || mode === "level4" || mode === "level5") && previousMode === "paused") canvas.focus();
  if (mode === "menu" && ["tutorial", "level1", "level2", "level3", "level4", "level5", "paused", "level-complete", "level2-intro", "level3-intro", "level4-intro", "level5-intro", "level-failed", "final-victory"].includes(previousMode)) playButton.focus();
  previousMode = mode;
}, gameHud, (effect = "polarity") => sound.playEffect(effect), (interaction) => {
  const { hover, selection, dragging, point } = interaction;
  if (!hover || !["level1", "level2", "level3", "level4", "level5"].includes(game.mode)) {
    interactionTooltip.hidden = true;
    return;
  }
  const state = dragging ? "DRAGGING" : selection && selection.id === hover.id ? "SELECTED" : "";
  interactionTooltip.textContent = [hover.name, state, hover.instruction].filter(Boolean).join(" · ");
  interactionTooltip.hidden = false;
  const frame = canvas.parentElement.getBoundingClientRect();
  const left = point.x + canvas.getBoundingClientRect().left - frame.left + 12;
  const top = point.y + canvas.getBoundingClientRect().top - frame.top + 12;
  interactionTooltip.style.left = `${Math.max(8, Math.min(frame.width - interactionTooltip.offsetWidth - 8, left))}px`;
  interactionTooltip.style.top = `${Math.max(8, Math.min(frame.height - interactionTooltip.offsetHeight - 8, top))}px`;
}, (effect) => sound.playEffect(effect));

function syncToolButtons() {
  pullButton.setAttribute("aria-pressed", String(game.controls.toolMode === "pull"));
  dragButton.setAttribute("aria-pressed", String(game.controls.toolMode === "drag"));
  doubleTapButton.setAttribute("aria-pressed", String(game.controls.doubleTapEnabled));
}

populateLevels();
function syncAudioControls() {
  const preferences = sound.getSettings();
  musicState.textContent = preferences.musicEnabled ? "ON" : "OFF";
  soundState.textContent = preferences.effectsEnabled ? "ON" : "OFF";
  menuSoundState.textContent = preferences.effectsEnabled ? "ON" : "OFF";
  pauseMusicState.textContent = preferences.musicEnabled ? "ON" : "OFF";
  pauseSoundState.textContent = preferences.effectsEnabled ? "ON" : "OFF";
  musicButton.setAttribute("aria-pressed", String(preferences.musicEnabled));
  soundButton.setAttribute("aria-pressed", String(preferences.effectsEnabled));
  menuSoundButton.setAttribute("aria-pressed", String(preferences.effectsEnabled));
  menuSoundButton.setAttribute("aria-label", `Sound effects ${preferences.effectsEnabled ? "on" : "off"}. Toggle sound effects.`);
  pauseMusicButton.setAttribute("aria-pressed", String(preferences.musicEnabled));
  pauseSoundButton.setAttribute("aria-pressed", String(preferences.effectsEnabled));
  masterVolume.value = String(preferences.masterVolume);
  musicVolume.value = String(preferences.musicVolume);
  effectsVolume.value = String(preferences.effectsVolume);
  masterVolumeValue.textContent = `${Math.round(preferences.masterVolume * 100)}%`;
  musicVolumeValue.textContent = `${Math.round(preferences.musicVolume * 100)}%`;
  effectsVolumeValue.textContent = `${Math.round(preferences.effectsVolume * 100)}%`;
  audioSupportNote.textContent = sound.supported
    ? "Original instrumental themes and synthesized sound effects."
    : "Audio is unavailable in this browser; the game remains fully playable.";
}

syncAudioControls();

function bindVolumeControl(input, name) {
  input.addEventListener("input", () => {
    sound.setVolume(name, Number(input.value));
    syncAudioControls();
  });
}

bindVolumeControl(masterVolume, "master");
bindVolumeControl(musicVolume, "music");
bindVolumeControl(effectsVolume, "effects");

playButton.addEventListener("click", () => {
  menuFeedback.hidden = true;
  sound.playEffect("ui");
  game.startGame();
});
levelButton.addEventListener("click", () => {
  menuFeedback.hidden = true;
  sound.playEffect("select");
  openPanel("levels", levelButton);
});
howToButton.addEventListener("click", () => {
  menuFeedback.hidden = true;
  sound.playEffect("ui");
  openPanel("instructions", howToButton);
});
audioSettingsButton.addEventListener("click", () => {
  menuFeedback.hidden = true;
  sound.playEffect("ui");
  openPanel("audio", audioSettingsButton);
});
function toggleMusic() {
  sound.setMusicEnabled(!sound.getSettings().musicEnabled);
  syncAudioControls();
}

function toggleSoundEffects() {
  const enabled = !sound.getSettings().effectsEnabled;
  sound.setEffectsEnabled(enabled);
  syncAudioControls();
  status.textContent = `Sound effects ${enabled ? "on" : "off"}.`;
}

musicButton.addEventListener("click", toggleMusic);
pauseMusicButton.addEventListener("click", toggleMusic);
soundButton.addEventListener("click", toggleSoundEffects);
pauseSoundButton.addEventListener("click", toggleSoundEffects);
menuSoundButton.addEventListener("click", toggleSoundEffects);
jumpButton.addEventListener("click", () => {
  if (!game.jump()) status.textContent = "Land on a terrace before jumping again.";
  canvas.focus();
});
pauseButton.addEventListener("click", () => {
  sound.playEffect("ui");
  if (game.mode === "paused") game.resume();
  else game.pause();
});
resumeButton.addEventListener("click", () => {
  sound.playEffect("ui");
  game.resume();
});
function restartCurrentLevel() {
  sound.playEffect("restart");
  game.restartLevel();
}

restartButton.addEventListener("click", restartCurrentLevel);
restartControl.addEventListener("click", restartCurrentLevel);
tutorialButton.addEventListener("click", () => {
  sound.playEffect("ui");
  game.dismissTutorial();
});
levelTwoReturnButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
levelTwoStartButton.addEventListener("click", () => {
  sound.playEffect("select");
  game.startLevelTwo();
});
levelThreeReturnButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
levelThreeStartButton.addEventListener("click", () => {
  sound.playEffect("select");
  game.startLevelThree();
});
levelFailedRetryButton.addEventListener("click", () => {
  sound.playEffect("restart");
  game.restartLevel();
});
levelFailedMenuButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
levelFourMenuButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
levelFourStartButton.addEventListener("click", () => {
  sound.playEffect("select");
  game.startLevelFour();
});
levelFiveMenuButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
levelFiveStartButton.addEventListener("click", () => {
  sound.playEffect("select");
  game.startLevelFive();
});
finalReplayButton.addEventListener("click", () => {
  sound.playEffect("replay");
  game.replayCampaign();
});
finalMainMenuButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
pauseMainMenuButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
});
pullButton.addEventListener("click", () => {
  game.controls.setToolMode(game.controls.toolMode === "pull" ? null : "pull");
  sound.playEffect("pull");
  syncToolButtons();
  status.textContent = game.controls.toolMode === "pull"
    ? "Pull tool ready. Hold and drag Node A to pull the pantograph linkage."
    : "Pull tool released.";
  canvas.focus();
});
doubleTapButton.addEventListener("click", () => {
  game.controls.setDoubleTapEnabled(!game.controls.doubleTapEnabled);
  sound.playEffect("ui");
  syncToolButtons();
  status.textContent = `Double-tap interaction ${game.controls.doubleTapEnabled ? "enabled" : "disabled"}.`;
  canvas.focus();
});
dragButton.addEventListener("click", () => {
  game.controls.setToolMode(game.controls.toolMode === "drag" ? null : "drag");
  sound.playEffect("ui");
  syncToolButtons();
  status.textContent = game.controls.toolMode === "drag"
    ? "Drag tool ready. Hold and move jade blocks, or drag Node A and release to validate a blueprint point."
    : "Drag tool released.";
  canvas.focus();
});
exitButton.addEventListener("click", () => {
  sound.playEffect("menu");
  game.returnToMenu();
  if (game.mode === "menu") {
    menuFeedback.textContent = "You are already at the main menu.";
    menuFeedback.hidden = false;
  }
});
panelBackButton.addEventListener("click", () => {
  sound.playEffect("ui");
  closePanel();
});
panel.addEventListener("click", (event) => {
  if (event.target === panel) closePanel();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || event.repeat) return;
  if (!panel.hidden) {
    event.preventDefault();
    closePanel();
  } else if (["level1", "level2", "level3", "level4", "level5"].includes(game.mode)) {
    event.preventDefault();
    game.pause();
  } else if (game.mode === "paused") {
    event.preventDefault();
    game.resume();
  } else if (game.mode === "tutorial") {
    event.preventDefault();
    game.dismissTutorial();
  } else if (game.mode === "level2-intro") {
    event.preventDefault();
    game.returnToMenu();
  } else if (game.mode === "level3-intro") {
    event.preventDefault();
    game.returnToMenu();
  } else if (game.mode === "level4-intro" || game.mode === "level5-intro" || game.mode === "level-failed" || game.mode === "final-victory") {
    event.preventDefault();
    game.returnToMenu();
  }
});

syncToolButtons();
game.start();
