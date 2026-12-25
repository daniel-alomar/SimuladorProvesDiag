    /* =======================================================================
       PROJECT CONFIGURATION & CENTRAL AUTHORSHIP (MAINTAINED IN THIS SINGLE LOCATION)
       ======================================================================= */
    const PROJECT_CONFIG = {
      authorName: "Daniel Alomar-Claramonte",
      authorUrl: "https://github.com/daniel-alomar",
      coAuthors: "Jordi Piera-Jimenez, Ferran Torres, Laia Humbert-Vidan, Caridad Pontes, Gerard Carot-Sans",
      githubRepoUrl: "https://github.com/daniel-alomar/SimuladorProvesDiag",
      githubIssuesUrl: "https://github.com/daniel-alomar/SimuladorProvesDiag/issues"
    };

    /* App State */
    const state = {
      lang: 'ca',
      family: 'gaussian',
      presetKey: 'troponin',
      activeDemo: null,
      tab: 'sim',
      activeFilter: 'all',
      direction: 'higher', // 'higher' or 'lower'
      cutoff: 50.0,
      meanH: 38.0,
      stdH: 8.0,
      meanD: 62.0,
      stdD: 8.0,
      prevPct: 15, // 15%
      hoverVal: null,
      isDragging: false,
      answers: {}
    };

