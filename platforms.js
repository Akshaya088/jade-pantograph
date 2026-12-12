export function getPlatforms(width, height, levelId = 1) {
  if (levelId === 5) {
    return [
      { id: "final-west-terrace", left: width * .06, right: width * .29, top: height * .8 },
      { id: "final-gate-dais", left: width * .37, right: width * .63, top: height * .73 },
      { id: "final-east-terrace", left: width * .71, right: width * .94, top: height * .8 },
      {
        id: "final-jade-lift-west",
        moving: true,
        baseLeft: width * .1,
        platformWidth: width * .15,
        travelX: width * .18,
        baseTop: height * .66,
        verticalAmplitude: height * .016,
        period: 9.5,
        phase: .4
      },
      {
        id: "final-jade-lift-center",
        moving: true,
        baseLeft: width * .41,
        platformWidth: width * .18,
        travelX: width * .09,
        baseTop: height * .61,
        verticalAmplitude: height * .014,
        period: 11,
        phase: 2.1
      },
      {
        id: "final-jade-lift-east",
        moving: true,
        baseLeft: width * .69,
        platformWidth: width * .15,
        travelX: width * .14,
        baseTop: height * .66,
        verticalAmplitude: height * .016,
        period: 10,
        phase: 3.4
      },
      { id: "final-palace-floor", left: 0, right: width, top: height * .93 }
    ];
  }
  if (levelId === 4) {
    return [
      { id: "stone-hall-west", left: width * .06, right: width * .29, top: height * .8 },
      { id: "stone-hall-dais", left: width * .37, right: width * .63, top: height * .73 },
      { id: "stone-hall-east", left: width * .71, right: width * .94, top: height * .8 },
      {
        id: "clockwork-step-west",
        moving: true,
        baseLeft: width * .12,
        platformWidth: width * .16,
        travelX: width * .16,
        baseTop: height * .66,
        verticalAmplitude: height * .018,
        period: 8,
        phase: .4
      },
      {
        id: "clockwork-step-east",
        moving: true,
        baseLeft: width * .68,
        platformWidth: width * .16,
        travelX: width * .14,
        baseTop: height * .66,
        verticalAmplitude: height * .018,
        period: 8.8,
        phase: 2.4
      },
      { id: "stone-hall-floor", left: 0, right: width, top: height * .93 }
    ];
  }
  if (levelId === 3) {
    return [
      { id: "west-terrace", left: width * .08, right: width * .3, top: height * .79 },
      { id: "imperial-terrace", left: width * .34, right: width * .66, top: height * .73 },
      { id: "east-terrace", left: width * .7, right: width * .92, top: height * .79 },
      {
        id: "jade-lift-west",
        moving: true,
        baseLeft: width * .08,
        platformWidth: width * .18,
        travelX: width * .18,
        baseTop: height * .66,
        verticalAmplitude: height * .012,
        period: 8,
        phase: 0
      },
      {
        id: "jade-lift-center",
        moving: true,
        baseLeft: width * .38,
        platformWidth: width * .16,
        travelX: width * .12,
        baseTop: height * .61,
        verticalAmplitude: height * .01,
        period: 9,
        phase: Math.PI / 2
      },
      {
        id: "jade-lift-east",
        moving: true,
        baseLeft: width * .66,
        platformWidth: width * .16,
        travelX: width * .16,
        baseTop: height * .66,
        verticalAmplitude: height * .012,
        period: 8.5,
        phase: Math.PI
      },
      { id: "imperial-floor", left: 0, right: width, top: height * .93 }
    ];
  }
  if (levelId === 2) {
    return [
      { id: "crystal-west-terrace", left: width * .12, right: width * .34, top: height * .67 },
      { id: "crystal-east-terrace", left: width * .66, right: width * .88, top: height * .67 },
      { id: "courtyard-bridge", left: width * .32, right: width * .68, top: height * .76 },
      { id: "courtyard-floor", left: 0, right: width, top: height * .93 }
    ];
  }
  return [
    { id: "upper-terrace", left: width * .35, right: width * .65, top: height * .668 },
    { id: "lower-terrace", left: width * .12, right: width * .88, top: height * .757 },
    { id: "garden-floor", left: 0, right: width, top: height * .93 }
  ];
}
