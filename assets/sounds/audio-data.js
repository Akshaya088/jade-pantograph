export const MUSIC_THEMES = Object.freeze({
  1: Object.freeze({
    bpm: 58,
    rootMidi: 60,
    scale: [0, 2, 4, 7, 9],
    progression: [[0, 2, 4], [3, 0, 2], [4, 2, 0], [1, 3, 4]],
    melody: [0, null, 2, null, 4, null, 2, null, 1, null, 3, null, 2, null, null, null],
    padWave: "sine",
    melodyWave: "sine"
  }),
  2: Object.freeze({
    bpm: 66,
    rootMidi: 62,
    scale: [0, 3, 5, 7, 10],
    progression: [[0, 2, 4], [3, 1, 4], [2, 4, 1], [0, 3, 2]],
    melody: [0, null, 4, 2, null, 3, null, 1, 4, null, 2, null, 3, 1, null, null],
    padWave: "sine",
    melodyWave: "triangle"
  }),
  3: Object.freeze({
    bpm: 82,
    rootMidi: 57,
    scale: [0, 2, 3, 7, 9],
    progression: [[0, 2, 4], [3, 1, 4], [0, 2, 3], [4, 2, 1]],
    melody: [0, 2, null, 4, 3, null, 2, 1, 4, null, 3, 2, 1, null, 2, 4],
    padWave: "triangle",
    melodyWave: "triangle"
  }),
  4: Object.freeze({
    bpm: 60,
    rootMidi: 50,
    scale: [0, 2, 3, 7, 8],
    progression: [[0, 2, 4], [3, 1, 4], [0, 2, 3], [1, 3, 4]],
    melody: [0, null, null, 3, null, null, 2, null, 4, null, null, 1, null, 2, null, null],
    padWave: "sine",
    melodyWave: "sine"
  }),
  5: Object.freeze({
    bpm: 76,
    rootMidi: 55,
    scale: [0, 2, 4, 7, 9],
    progression: [[0, 2, 4], [3, 4, 1], [4, 2, 0], [1, 3, 4]],
    melody: [0, 2, 4, null, 3, 2, 1, null, 4, 3, 2, null, 1, 2, 4, 2],
    padWave: "triangle",
    melodyWave: "triangle"
  }),
  final: Object.freeze({
    bpm: 88,
    rootMidi: 60,
    scale: [0, 2, 4, 7, 9],
    progression: [[0, 2, 4], [4, 1, 3], [2, 4, 0], [3, 1, 4]],
    melody: [0, 2, 4, 2, 3, null, 4, 3, 2, 4, null, 1, 3, 4, 2, 0],
    padWave: "triangle",
    melodyWave: "sine"
  })
});

export const SOUND_EFFECTS = Object.freeze({
  ui: Object.freeze({
    level: .12,
    cooldown: .045,
    notes: [
      { frequency: 660, duration: .055, level: .7 },
      { frequency: 880, duration: .075, delay: .045, wave: "triangle" }
    ]
  }),
  select: Object.freeze({
    level: .13,
    cooldown: .08,
    notes: [{ frequency: 540, sweepTo: 760, duration: .11, wave: "triangle" }]
  }),
  menu: Object.freeze({
    level: .12,
    cooldown: .06,
    notes: [{ frequency: 520, sweepTo: 390, duration: .12, wave: "triangle" }]
  }),
  restart: Object.freeze({
    level: .14,
    cooldown: .12,
    notes: [
      { frequency: 360, duration: .085, wave: "triangle" },
      { frequency: 520, duration: .11, delay: .075, wave: "sine" }
    ]
  }),
  replay: Object.freeze({
    level: .16,
    cooldown: .2,
    notes: [
      { frequency: 440, duration: .12, wave: "triangle" },
      { frequency: 587, duration: .14, delay: .09 },
      { frequency: 784, duration: .2, delay: .18, wave: "sine" }
    ]
  }),
  jump: Object.freeze({
    level: .16,
    cooldown: .12,
    notes: [{ frequency: 210, sweepTo: 510, duration: .2, wave: "triangle", release: .08 }]
  }),
  landing: Object.freeze({
    level: .14,
    cooldown: .16,
    notes: [{ frequency: 170, sweepTo: 105, duration: .12, wave: "triangle" }]
  }),
  footstep: Object.freeze({
    level: .08,
    cooldown: .19,
    notes: [{ frequency: 115, sweepTo: 82, duration: .055, wave: "triangle", release: .025 }]
  }),
  pantograph: Object.freeze({
    level: .065,
    cooldown: .16,
    notes: [{ frequency: 420, sweepTo: 510, duration: .075, wave: "sine" }]
  }),
  pull: Object.freeze({
    level: .13,
    cooldown: .1,
    notes: [
      { frequency: 320, sweepTo: 230, duration: .1, wave: "triangle" },
      { frequency: 220, sweepTo: 160, duration: .1, delay: .07, wave: "sine" }
    ]
  }),
  polarity: Object.freeze({
    level: .16,
    cooldown: .1,
    notes: [
      { frequency: 520, duration: .08, wave: "triangle" },
      { frequency: 780, duration: .13, delay: .055, wave: "sine" }
    ]
  }),
  invalid: Object.freeze({
    level: .13,
    cooldown: .16,
    notes: [{ frequency: 240, sweepTo: 155, duration: .2, wave: "triangle" }]
  }),
  trace: Object.freeze({
    level: .1,
    cooldown: .07,
    notes: [{ frequency: 760, sweepTo: 980, duration: .075, wave: "sine" }]
  }),
  bridge: Object.freeze({
    level: .14,
    cooldown: .11,
    notes: [
      { frequency: 440, duration: .08, wave: "triangle" },
      { frequency: 587, duration: .1, delay: .05 },
      { frequency: 784, duration: .14, delay: .1, wave: "sine" }
    ]
  }),
  objective: Object.freeze({
    level: .16,
    cooldown: .12,
    notes: [
      { frequency: 523, duration: .16, wave: "triangle" },
      { frequency: 659, duration: .18, delay: .09 },
      { frequency: 784, duration: .24, delay: .19, wave: "sine" }
    ]
  }),
  counterweight: Object.freeze({
    level: .055,
    cooldown: 3.8,
    notes: [{ frequency: 96, sweepTo: 72, duration: .34, wave: "triangle", release: .1 }]
  }),
  counterweightWarning: Object.freeze({
    level: .1,
    cooldown: .6,
    notes: [
      { frequency: 340, duration: .085, wave: "triangle" },
      { frequency: 275, duration: .1, delay: .11, wave: "triangle" }
    ]
  }),
  victory: Object.freeze({
    level: .17,
    cooldown: .2,
    notes: [
      { frequency: 523, duration: .18, wave: "triangle" },
      { frequency: 659, duration: .2, delay: .12 },
      { frequency: 784, duration: .29, delay: .24, wave: "sine" }
    ]
  }),
  failure: Object.freeze({
    level: .14,
    cooldown: .5,
    notes: [
      { frequency: 330, duration: .18, wave: "triangle" },
      { frequency: 247, duration: .22, delay: .15, wave: "triangle" },
      { frequency: 165, duration: .32, delay: .34, wave: "sine" }
    ]
  }),
  transition: Object.freeze({
    level: .1,
    cooldown: .2,
    notes: [
      { frequency: 392, duration: .16, delay: .28, wave: "triangle" },
      { frequency: 523, duration: .2, delay: .4 },
      { frequency: 659, duration: .28, delay: .52, wave: "sine" }
    ]
  }),
  finalVictory: Object.freeze({
    level: .2,
    cooldown: .4,
    notes: [
      { frequency: 392, duration: .22, wave: "triangle" },
      { frequency: 523, duration: .24, delay: .14 },
      { frequency: 659, duration: .28, delay: .29 },
      { frequency: 784, duration: .36, delay: .46, wave: "sine" },
      { frequency: 1046, duration: .58, delay: .7, wave: "sine", level: .8 }
    ]
  })
});
