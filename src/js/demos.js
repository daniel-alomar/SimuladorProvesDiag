    function updateLearningSummary(m, t) {
      setDomText('activeScenarioName', ui.modified?t.changedStatus:t.initialStatus);
      [['Before', state.prevPct / 100], ['Positive', m.vpp], ['Negative', m.postNegative]].forEach(([suffix, probability]) => {
        setDomText(`risk${suffix}Value`, formatProbability(probability));
        const bar = document.getElementById(`risk${suffix}Bar`);
        bar.style.width = probability === null ? '0%' : `${100 * probability}%`;
      });
      const guideKeys = { threshold: 'experimentThreshold', prevalence: 'experimentPrevalence', bayes: 'experimentBayes', polarity: 'experimentPolarity', crossing: 'experimentCrossing' };
      setDomText('experimentPrompt', state.activeDemo ? t[guideKeys[state.activeDemo]] : '');
    }

    function loadLearningDemo(name,focus) {
      let cfg, presetKey = 'custom';
      if (name === 'threshold') { cfg = PRESETS.troponin; presetKey = 'troponin'; }
      else if (name === 'prevalence') { cfg = PRESETS.rareScreening; presetKey = 'rareScreening'; }
      else if (name === 'polarity') { cfg = PRESETS.platelets; presetKey = 'platelets'; }
      else if (name === 'bayes') { cfg = PRESETS.bayes; presetKey = 'bayes'; }
      else if (name === 'crossing') cfg = { meanH: 50, stdH: 3, meanD: 50, stdD: 25, cutoff: 55, prev: 50, dir: 'higher' };
      else return;
      applyScenario(cfg, presetKey);
      state.activeDemo = name;
      const prior=name==='prevalence'||name==='bayes';
      startExperiment(focus||(name==='bayes'?'probability':'overview'),prior?'prevInput':'thresholdInput');
    }
