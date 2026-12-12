const levels = Object.freeze([
  {
    id: 1,
    title: "Jade Garden",
    difficulty: "Beginner",
    description: "Learn the 2:1 linkage and restore a quiet garden.",
    targetScore: 500,
    timerSeconds: null,
    pantographRatio: 2,
    requiredPolarityConnections: 1,
    requiredBlueprints: 1,
    blueprintRatio: 2
  },
  {
    id: 2,
    title: "Crystal Courtyard",
    difficulty: "Moderate",
    description: "Trace crystal patterns with a three-node linkage.",
    targetScore: 1000,
    timerSeconds: null,
    pantographRatio: 2,
    secondPantographRatio: 1.5,
    nodeCount: 3,
    requiredPolarityConnections: 2,
    requiredBlueprints: 3,
    blueprintRatio: 3,
    blueprintSet: "crystal",
    playerSpeed: 255
  },
  {
    id: 3,
    title: "Imperial Terrace",
    difficulty: "Challenging",
    description: "Cross moving platforms before the timer expires.",
    targetScore: 1500,
    timerSeconds: 300,
    pantographRatio: 2,
    secondPantographRatio: 1.75,
    nodeCount: 3,
    requiredPolarityConnections: 2,
    blueprintRatio: 3.5,
    blueprintSet: "imperial",
    requiredBlueprints: 3,
    playerSpeed: 270
  },
  {
    id: 4,
    title: "Cracking Stone Hall",
    difficulty: "Expert",
    description: "Time your routes around moving stone counterweights.",
    targetScore: 2000,
    timerSeconds: 360,
    pantographRatio: 2,
    secondPantographRatio: 2,
    nodeCount: 3,
    requiredPolarityConnections: 2,
    blueprintRatio: 4,
    blueprintSet: "cracking",
    requiredBlueprints: 3,
    playerSpeed: 280
  },
  {
    id: 5,
    title: "Jade Pantograph Finale",
    difficulty: "Master",
    description: "Master four blueprint designs in the imperial palace.",
    targetScore: 3000,
    timerSeconds: 480,
    pantographRatio: 1.5,
    secondPantographRatio: 1.5,
    thirdPantographRatio: 1.5,
    nodeCount: 4,
    requiredPolarityConnections: 2,
    blueprintRatio: 3.375,
    blueprintSet: "finale",
    requiredBlueprints: 4,
    playerSpeed: 290
  }
]);

export function getLevels(completedLevelCount = 0) {
  return levels.map((level, index) => ({
    ...level,
    unlocked: index === 0 || completedLevelCount >= index
  }));
}

export function getTargetScore(level) {
  const levelId = typeof level === "object" && level !== null ? level.id : level;
  if (!Number.isSafeInteger(levelId) || levelId < 1) {
    throw new RangeError("A valid level number is required to read its score target.");
  }
  const record = levels.find((entry) => entry.id === levelId);
  if (!record) {
    throw new RangeError(`No score target is configured for level ${levelId}.`);
  }
  return record.targetScore;
}
