import { MUSIC_THEMES, SOUND_EFFECTS } from "./assets/sounds/audio-data.js";

const STORAGE_KEY = "jade-pantograph-audio-v1";
const DEFAULT_SETTINGS = Object.freeze({
  musicEnabled: true,
  effectsEnabled: true,
  masterVolume: 0.7,
  musicVolume: 0.32,
  effectsVolume: 0.55
});
const MUSIC_MODES = new Set([
  "level1", "level2", "level3", "level4", "level5",
  "level2-intro", "level3-intro", "level4-intro", "level5-intro"
]);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const getMusicTheme = (mode, level) => mode === "final-victory"
  ? "final"
  : MUSIC_MODES.has(mode) ? level : null;

function getStorage() {
  try {
    return window.localStorage;
  } catch (error) {
    if (error instanceof DOMException && error.name === "SecurityError") return null;
    throw error;
  }
}

function readSettings() {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_SETTINGS };
  let serialized;
  try {
    serialized = storage.getItem(STORAGE_KEY);
  } catch (error) {
    if (error instanceof DOMException && error.name === "SecurityError") {
      console.warn("Jade Pantograph audio preferences could not be read.", error);
      return { ...DEFAULT_SETTINGS };
    }
    throw error;
  }
  if (!serialized) return { ...DEFAULT_SETTINGS };

  let stored;
  try {
    stored = JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) return { ...DEFAULT_SETTINGS };
    throw error;
  }
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
    return { ...DEFAULT_SETTINGS };
  }

  return {
    musicEnabled: typeof stored.musicEnabled === "boolean" ? stored.musicEnabled : DEFAULT_SETTINGS.musicEnabled,
    effectsEnabled: typeof stored.effectsEnabled === "boolean" ? stored.effectsEnabled : DEFAULT_SETTINGS.effectsEnabled,
    masterVolume: Number.isFinite(stored.masterVolume)
      ? clamp(stored.masterVolume, 0, 1)
      : DEFAULT_SETTINGS.masterVolume,
    musicVolume: Number.isFinite(stored.musicVolume)
      ? clamp(stored.musicVolume, 0, 1)
      : DEFAULT_SETTINGS.musicVolume,
    effectsVolume: Number.isFinite(stored.effectsVolume)
      ? clamp(stored.effectsVolume, 0, 1)
      : DEFAULT_SETTINGS.effectsVolume
  };
}

export class SoundManager {
  constructor(onUnavailable = () => {}) {
    this.settings = readSettings();
    this.AudioContext = window.AudioContext || window.webkitAudioContext || null;
    this.supported = typeof this.AudioContext === "function";
    this.onUnavailable = onUnavailable;
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.musicTimer = null;
    this.musicVoices = new Set();
    this.musicPaused = true;
    this.trackLevel = null;
    this.activeMode = "loading";
    this.beatIndex = 0;
    this.nextBeatTime = 0;
    this.effectTimes = new Map();
  }

  getSettings() {
    return { ...this.settings };
  }

  saveSettings() {
    const storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (error) {
      if (error instanceof DOMException
        && (error.name === "SecurityError" || error.name === "QuotaExceededError")) {
        console.warn("Jade Pantograph audio preferences could not be saved.", error);
        return;
      }
      throw error;
    }
  }

  ensureContext() {
    if (!this.supported) return false;
    if (this.context) {
      this.resumeContext();
      return true;
    }

    try {
      this.context = new this.AudioContext();
    } catch (error) {
      if (error instanceof DOMException
        && (error.name === "NotSupportedError" || error.name === "SecurityError"
          || error.name === "NotAllowedError")) {
        this.supported = false;
        this.onUnavailable();
        return false;
      }
      throw error;
    }

    this.masterGain = this.context.createGain();
    this.musicGain = this.context.createGain();
    this.effectsGain = this.context.createGain();
    this.musicGain.connect(this.masterGain);
    this.effectsGain.connect(this.masterGain);
    this.masterGain.connect(this.context.destination);
    this.updateGains();
    this.resumeContext();
    return true;
  }

  resumeContext() {
    if (!this.context || this.context.state !== "suspended") return;
    this.context.resume().catch((error) => {
      if (error.name !== "NotAllowedError") {
        console.warn("Jade Pantograph audio could not be resumed.", error);
      }
    });
  }

  updateGains() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.masterVolume, now, .025);
    this.musicGain.gain.setTargetAtTime(
      this.settings.musicEnabled && !this.musicPaused ? this.settings.musicVolume : 0,
      now,
      .04
    );
    this.effectsGain.gain.setTargetAtTime(
      this.settings.effectsEnabled ? this.settings.effectsVolume : 0,
      now,
      .025
    );
  }

  setMusicEnabled(enabled) {
    if (typeof enabled !== "boolean") throw new TypeError("Music state must be a boolean.");
    this.settings.musicEnabled = enabled;
    this.saveSettings();
    this.updateGains();
    const theme = getMusicTheme(this.activeMode, this.activeLevel);
    if (enabled && theme !== null) this.startMusic(theme);
    if (!enabled) this.pauseMusic();
  }

  setEffectsEnabled(enabled) {
    if (typeof enabled !== "boolean") throw new TypeError("Sound-effects state must be a boolean.");
    this.settings.effectsEnabled = enabled;
    this.saveSettings();
    this.updateGains();
  }

  setVolume(name, value) {
    const settingName = name === "effects" ? "effectsVolume" : `${name}Volume`;
    if (!["masterVolume", "musicVolume", "effectsVolume"].includes(settingName)) {
      throw new TypeError("Audio volume must be master, music, or effects.");
    }
    if (!Number.isFinite(value)) throw new RangeError("Audio volume must be a finite number.");
    this.settings[settingName] = clamp(value, 0, 1);
    this.saveSettings();
    this.updateGains();
  }

  toggle() {
    this.setEffectsEnabled(!this.settings.effectsEnabled);
    return this.settings.effectsEnabled;
  }

  play(name = "ui") {
    return this.playEffect(name);
  }

  playEffect(name = "ui") {
    const effect = SOUND_EFFECTS[name];
    if (!effect) throw new RangeError(`Unknown Jade Pantograph sound effect '${name}'.`);
    if (!this.settings.effectsEnabled || this.settings.masterVolume === 0
      || this.settings.effectsVolume === 0 || !this.ensureContext()) return false;

    const now = this.context.currentTime;
    const lastPlayed = this.effectTimes.has(name) ? this.effectTimes.get(name) : -Infinity;
    if (now - lastPlayed < (effect.cooldown || 0)) return false;
    this.effectTimes.set(name, now);
    for (const note of effect.notes) {
      this.scheduleTone(note, now + (note.delay || 0), this.effectsGain, effect.level || .2);
    }
    return true;
  }

  scheduleTone(note, startAt, output, level) {
    if (!this.context || !output || !Number.isFinite(note.frequency) || note.frequency <= 0) return;
    const duration = Math.max(.035, note.duration || .12);
    const attack = Math.min(note.attack || .012, duration * .45);
    const release = Math.min(note.release || .045, duration * .45);
    const endAt = startAt + duration;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = note.wave || "sine";
    oscillator.frequency.setValueAtTime(note.frequency, startAt);
    if (Number.isFinite(note.sweepTo) && note.sweepTo > 0) {
      oscillator.frequency.exponentialRampToValueAtTime(note.sweepTo, endAt);
    }
    envelope.gain.setValueAtTime(.0001, startAt);
    envelope.gain.linearRampToValueAtTime(level * (note.level || 1), startAt + attack);
    envelope.gain.setValueAtTime(level * (note.level || 1), Math.max(startAt + attack, endAt - release));
    envelope.gain.linearRampToValueAtTime(.0001, endAt);
    oscillator.connect(envelope);
    envelope.connect(output);
    if (output === this.musicGain) {
      this.musicVoices.add(oscillator);
      oscillator.addEventListener("ended", () => this.musicVoices.delete(oscillator), { once: true });
    }
    oscillator.start(startAt);
    oscillator.stop(endAt + .015);
  }

  midiFrequency(midiNote) {
    return 440 * Math.pow(2, (midiNote - 69) / 12);
  }

  scaleNote(theme, degree, octave = 0) {
    const scaleLength = theme.scale.length;
    const octaveOffset = Math.floor(degree / scaleLength);
    const scaleIndex = ((degree % scaleLength) + scaleLength) % scaleLength;
    return this.midiFrequency(theme.rootMidi + theme.scale[scaleIndex] + (octave + octaveOffset) * 12);
  }

  scheduleMusicBeat(theme, beatIndex, startAt) {
    const beatLength = 60 / theme.bpm;
    const barIndex = Math.floor(beatIndex / 4) % theme.progression.length;
    const beatInBar = beatIndex % 4;
    if (beatInBar === 0) {
      const chord = theme.progression[barIndex];
      for (const degree of chord) {
        this.scheduleTone({
          frequency: this.scaleNote(theme, degree, 1),
          duration: beatLength * 4,
          attack: .34,
          release: .45,
          wave: theme.padWave,
          level: .4
        }, startAt, this.musicGain, .045);
      }
      this.scheduleTone({
        frequency: this.scaleNote(theme, chord[0], -1),
        duration: beatLength * 3.8,
        attack: .08,
        release: .3,
        wave: "sine",
        level: .85
      }, startAt, this.musicGain, .09);
    }

    const melodyDegree = theme.melody[beatIndex];
    if (melodyDegree !== null && melodyDegree !== undefined) {
      this.scheduleTone({
        frequency: this.scaleNote(theme, melodyDegree, 2),
        duration: beatLength * .85,
        attack: .025,
        release: .2,
        wave: theme.melodyWave,
        level: .7
      }, startAt, this.musicGain, .035);
    }
  }

  scheduleMusic() {
    if (!this.context || this.trackLevel === null || !this.settings.musicEnabled) return;
    const theme = MUSIC_THEMES[this.trackLevel];
    const beatLength = 60 / theme.bpm;
    const now = this.context.currentTime;
    if (this.nextBeatTime < now - beatLength) {
      const skippedBeats = Math.ceil((now - this.nextBeatTime) / beatLength);
      this.beatIndex = (this.beatIndex + skippedBeats) % 16;
      this.nextBeatTime += skippedBeats * beatLength;
    }
    const horizon = now + .32;
    while (this.nextBeatTime < horizon) {
      this.scheduleMusicBeat(theme, this.beatIndex, this.nextBeatTime);
      this.nextBeatTime += beatLength;
      this.beatIndex = (this.beatIndex + 1) % 16;
    }
  }

  startMusic(level) {
    if (!this.settings.musicEnabled || !this.ensureContext()) return;
    if (!MUSIC_THEMES[level]) throw new RangeError(`No music theme is configured for level ${level}.`);
    if (this.musicTimer !== null && this.trackLevel === level) return;
    if (this.trackLevel !== level) {
      this.pauseMusic();
      this.trackLevel = level;
      this.beatIndex = 0;
    }
    this.musicPaused = false;
    this.updateGains();
    this.nextBeatTime = this.context.currentTime + .06;
    this.scheduleMusic();
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 80);
  }

  stopMusicVoices() {
    const stopAt = this.context ? this.context.currentTime + .06 : 0;
    for (const voice of this.musicVoices) {
      try {
        voice.stop(stopAt);
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== "InvalidStateError") throw error;
      }
    }
    this.musicVoices.clear();
  }

  pauseMusic() {
    this.musicPaused = true;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.stopMusicVoices();
    this.updateGains();
  }

  stopMusic() {
    this.pauseMusic();
    this.trackLevel = null;
    this.beatIndex = 0;
    this.nextBeatTime = 0;
  }

  setMode(mode, level) {
    this.activeMode = mode;
    this.activeLevel = level;
    const theme = getMusicTheme(mode, level);
    if (theme !== null) {
      this.startMusic(theme);
      if (mode === "final-victory") this.playEffect("finalVictory");
      return;
    }
    if (mode === "paused") {
      this.pauseMusic();
      return;
    }

    this.stopMusic();
    if (mode === "level-complete") {
      this.playEffect("victory");
      this.playEffect("transition");
    } else if (mode === "level-failed") {
      this.playEffect("failure");
    }
  }
}
