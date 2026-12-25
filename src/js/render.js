    /* Safe string setter */
    function setDomText(id, text) {
      const el = document.getElementById(id);
      if(el && el.textContent!==String(text))el.textContent=text;
    }

    /* Interactive Simulation & Canvas Graphics Engine */
    const densityCanvas = document.getElementById('densityCanvas');
    const rocCanvas = document.getElementById('rocCanvas');
    const prCanvas = document.getElementById('prCanvas');
    let prCacheKey = '', prCacheArea = null;

    function resizeCanvases() {
      if (!densityCanvas || !rocCanvas) return;

      const dpr = window.devicePixelRatio || 1;
      densityCanvas.width = Math.max(1, Math.round(densityCanvas.getBoundingClientRect().width * dpr));
      densityCanvas.height = Math.max(1, Math.round(densityCanvas.getBoundingClientRect().height * dpr));

      prCanvas.width = Math.max(1, Math.round(prCanvas.getBoundingClientRect().width * dpr));
      prCanvas.height = Math.max(1, Math.round(prCanvas.getBoundingClientRect().height * dpr));

      rocCanvas.width = Math.max(1, Math.round(rocCanvas.getBoundingClientRect().width * dpr));
      rocCanvas.height = Math.max(1, Math.round(rocCanvas.getBoundingClientRect().height * dpr));
    }

    function renderSimulation() {
      const m = ratesForCurrentModel();
      const t = I18N[state.lang];
      updateLearningSummary(m,t);
      if (ui.mode === 'sequence') renderSequence(m,t);
      const cacheKey = [state.meanH,state.stdH,state.meanD,state.stdD,state.direction,state.prevPct].join(',');
      if (cacheKey !== prCacheKey) { prCacheArea = computeAuprc(); prCacheKey = cacheKey; }
      setDomText('chartTitle',state.family==='logitNormal'?t.aiChart:t.chartTitle);
      setDomText('readPrior',formatProbability(state.prevPct/100));
      setDomText('readPPV',formatProbability(m.vpp));
      setDomText('readNeg',formatProbability(m.postNegative));
      renderComparison(m,t);
      setDomText('prAucText', `AUPRC: ${prCacheArea === null ? '—' : numberText(prCacheArea,4)}`);
      setDomText('prSummary', `${t.prXAxis}: ${formatProbability(m.sens)} · ${t.prYAxis}: ${formatProbability(m.vpp)} · ${t.lblPrevTitle} ${state.prevPct}%. ${t.prLesson}`);
      document.getElementById('aiModelNote').hidden = state.family !== 'logitNormal';
      for (const key of ['meanH','meanD']) setDomText('lbl'+key[0].toUpperCase()+key.slice(1), state.family === 'logitNormal' ? t.aiLocation : t['lbl'+key[0].toUpperCase()+key.slice(1)]);
      for (const key of ['stdH','stdD']) setDomText('lbl'+key[0].toUpperCase()+key.slice(1), state.family === 'logitNormal' ? t.aiSpread : t['lbl'+key[0].toUpperCase()+key.slice(1)]);
      setDomText('lblThreshold', state.family === 'logitNormal' ? t.aiThreshold : t.lblThreshold);
      setDomText('lblThresholdHelp', state.family === 'logitNormal' ? t.aiOptimizeNote : t.lblThresholdHelp);
      setDomText('btnOptimizeYouden', state.family === 'logitNormal' ? t.aiOptimize : t.btnOptimizeYouden);
      setDomText('statSensitivity', formatProbability(m.sens));
      setDomText('statSpecificity', formatProbability(m.spec));
      setDomText('thresholdDisplay', numberText(controlDisplay("cutoff", state.cutoff), state.family === "logitNormal" ? 3 : 1));
      ['meanH', 'stdH', 'meanD', 'stdD'].forEach(key => setDomText(`${key}Display`, numberText(controlDisplay(key, state[key]))));
      setDomText('prevDisplay', `${state.prevPct}%`);
      [['VP','vp'],['FP','fp'],['FN','fn'],['VN','vn']].forEach(([suffix,key]) => {
        setDomText(`matrix${suffix}`, m[key].toLocaleString(state.lang));
        setDomText(`matrix${suffix}Pct`, `${numberText(m[key]/10,1)}%`);
      });
      setDomText('vppVal', formatProbability(m.vpp));
      setDomText('vpnVal', formatProbability(m.vpn));
      setDomText('accuracyVal', formatProbability(m.accuracy));
      setDomText('youdenVal', numberText(m.youden,3));
      setDomText('rocAucText', `AUROC: ${m.auc > 0 && m.auc < 0.0001 ? '<0.0001' : m.auc < 1 && m.auc > 0.9999 ? '>0.9999' : numberText(m.auc,4)}`);
      setDomText('lrPlusVal', formatRatio(m.lrPlus));
      setDomText('lrMinusVal', formatRatio(m.lrMinus));
      setDomText('dirBadge', state.direction === 'higher' ? t.dirHigher : t.dirLower);
      const activeTier = m.auc < 0.5 ? 'aucTierReverse' : m.auc >= 0.9 ? 'aucTierExc' : m.auc >= 0.8 ? 'aucTierGood' : m.auc >= 0.7 ? 'aucTierFair' : 'aucTierPoor';
      ['aucTierExc','aucTierGood','aucTierFair','aucTierPoor','aucTierReverse'].forEach(id => {
        document.getElementById(id).classList.toggle('active-tier', id === activeTier);
      });
      renderDotMatrix(m.vp,m.fp,m.fn,m.vn);
      updateNarrative(m,t);
      setDomText('densitySummary', `${t.densitySummaryLabel}: ${t.healthyLabel}, μ=${numberText(state.meanH)}, σ=${numberText(state.stdH)}; ${t.diseasedLabel}, μ=${numberText(state.meanD)}, σ=${numberText(state.stdD)}. ${t.lblThreshold} ${numberText(state.cutoff)}. ${state.direction === 'higher' ? t.dirHigher : t.dirLower}. ${t.lblSensTitle}: ${formatProbability(m.sens)}; ${t.lblSpecTitle}: ${formatProbability(m.spec)}.`);
      if (state.family === 'logitNormal') setDomText('densitySummary', `${t.aiModelNote} ${t.aiThreshold} ${numberText(scoreFromLatent(state.cutoff),3)}. ${t.lblSensTitle} ${formatProbability(m.sens)}; ${t.lblSpecTitle} ${formatProbability(m.spec)}.`);
      setDomText('rocSummary', `${t.rocSummaryLabel}: (0, 0) → (1, 1). AUC = ${numberText(m.auc,6)}. FPR = ${formatProbability(m.fpr)}; TPR = ${formatProbability(m.sens)}; J = ${numberText(m.youden,3)}.`);
      if(state.tab==='sim'&&ui.mode!=='samples'){
        if(densityCanvas.clientWidth)drawDensityCanvas(m,t);
        if(rocCanvas.clientWidth)drawRocCanvas(m,t);
        if(prCanvas.clientWidth)drawPrCanvas(m,t);
      }
    }

    function renderDotMatrix(vp, fp, fn, vn) {
      const key = [vp,fp,fn,vn].join(',');
      const grid = document.getElementById('cohortDotGrid');
      if (grid.dataset.counts === key) return;
      grid.dataset.counts = key;
      const counts = [vp,fp,fn,vn], colors = ['#f59e0b','#f43f5e','#6366f1','#14b8a6'];
      // Keep 100 cells, but split boundary cells proportionally: 1 person = 10% of a cell.
      const boundaries = [0];
      counts.forEach(count => boundaries.push(boundaries[boundaries.length - 1] + count));
      if (grid.children.length !== 100) {
        grid.replaceChildren(...Array.from({ length: 100 }, () => {
          const dot = document.createElement('div'); dot.className = 'cohort-dot'; return dot;
        }));
      }
      for (let i = 0; i < 100; i++) {
        const start = i * 10, end = start + 10, stops = [];
        counts.forEach((_, j) => {
          const left = Math.max(start, boundaries[j]), right = Math.min(end, boundaries[j + 1]);
          if (right > left) stops.push(`${colors[j]} ${(left - start) * 10}% ${(right - start) * 10}%`);
        });
        grid.children[i].style.background = stops.length === 1 ? stops[0].split(' ')[0] : `linear-gradient(to right, ${stops.join(', ')})`;
        const segments = [];
        counts.forEach((_,j) => {
          const left = Math.max(start,boundaries[j]), right = Math.min(end,boundaries[j+1]);
          if (right <= left) return;
          const segment = document.createElement('span');
          segment.className = 'dot-segment pattern-' + ['vp','fp','fn','vn'][j];
          segment.style.left = ((left-start)*10)+'%';
          segment.style.width = ((right-left)*10)+'%';
          segments.push(segment);
        });
        grid.children[i].replaceChildren(...segments);
      }
    }

    function updateNarrative(m, t) {
      const parts = [];
      if (Math.abs(m.youden) < 1e-12 && m.lrPlus !== null && m.lrMinus !== null && Math.abs(m.lrPlus - 1) < 1e-8 && Math.abs(m.lrMinus - 1) < 1e-8) parts.push(t.noInformation);
      if (m.youden < -1e-8) parts.push(t.reversedInformation);
      if (m.vpp === null || m.vpn === null) parts.push(t.undefinedNote);
      parts.push(t.narrativeCaution);
      setDomText('liveClinicalNarrative', parts.join(' '));
    }


    /* Helper: Rounded Rectangle with fallback */
