    /* Synthetic teaching scenarios; AI uses a monotone logit-normal score transform. */
    const PRESETS = {
      // Baseline assay rates for the independent sample workspace.
      sampleID: {prev:5,sensPct:99.9,specPct:99.9,errorPct:0.1},
      radiographyAI: { meanH: 30, stdH: 12, meanD: 62, stdD: 12, cutoff: 50, prev: 1, dir: 'higher', family: 'logitNormal' },
      bayes: {"meanH": 39.7475874756432, "stdH": 8, "meanD": 60.2524125243568, "stdD": 8, "cutoff": 50, "prev": 20, "dir": "higher"},
      troponin: { meanH: 38, stdH: 8, meanD: 62, stdD: 8, cutoff: 50, prev: 15, dir: 'higher' },
      platelets: { meanH: 68, stdH: 7, meanD: 34, stdD: 10, cutoff: 49, prev: 18, dir: 'lower' },
      highSeparation: { meanH: 26, stdH: 5.5, meanD: 74, stdD: 6, cutoff: 49.5, prev: 20, dir: 'higher' },
      highOverlap: { meanH: 46, stdH: 11, meanD: 54, stdD: 11, cutoff: 50, prev: 25, dir: 'higher' },
      unequalVariance: { meanH: 34, stdH: 4.5, meanD: 62, stdD: 16, cutoff: 45, prev: 15, dir: 'higher' },
      ruleOutDdimer: { meanH: 32, stdH: 9, meanD: 64, stdD: 11, cutoff: 42, prev: 12, dir: 'higher' },
      ruleInOnco: { meanH: 42, stdH: 6, meanD: 68, stdD: 10, cutoff: 60, prev: 30, dir: 'higher' },
      rareScreening: {"meanH": 29.368260629795795, "stdH": 5, "meanD": 58.709492338150056, "stdD": 12, "cutoff": 41, "prev": 1, "dir": "higher"}
    };

