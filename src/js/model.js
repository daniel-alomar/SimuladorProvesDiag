    function applyScenario(cfg, presetKey = 'custom') {
      ui.base={...cfg};ui.modified=false;initialSnapshot=null;
      Object.assign(state, { meanH: cfg.meanH, stdH: cfg.stdH, meanD: cfg.meanD, stdD: cfg.stdD,
        family: cfg.family || 'gaussian', cutoff: cfg.cutoff, prevPct: cfg.prev, direction: cfg.dir, presetKey, activeDemo: null, hoverVal: null });
      syncControls();
      setDomText('inputFeedback', '');
      renderSimulation();
    }

    function ratesForCurrentModel() {
      return computeMetrics(state.cutoff,state.meanH,state.stdH,state.meanD,state.stdD,state.direction,state.prevPct);
    }

    let densityFrame = null;
    function scheduleDensityDraw() {
      if (densityFrame !== null) return;
      densityFrame = requestAnimationFrame(() => {
        densityFrame = null;
        drawDensityCanvas(ratesForCurrentModel(), I18N[state.lang]);
      });
    }

