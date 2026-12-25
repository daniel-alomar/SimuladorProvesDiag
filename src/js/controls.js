    function controlDisplay(key, value) {
      if (state.family !== 'logitNormal' || key === 'prevPct') return value;
      return key === 'cutoff' ? scoreFromLatent(value) : key.startsWith('mean') ? (value-50)/10 : value/10;
    }
    function controlInternal(key, value) {
      if (state.family !== 'logitNormal' || key === 'prevPct') return value;
      return key === 'cutoff' ? latentFromScore(value) : key.startsWith('mean') ? 50+10*value : 10*value;
    }
    const CONTROL_FIELDS = [
      ['threshold', 'cutoff', 5, 95, false, 'lblThreshold'],
      ['meanH', 'meanH', 10, 90, false, 'lblMeanH'],
      ['stdH', 'stdH', 3, 25, false, 'lblStdH'],
      ['meanD', 'meanD', 10, 90, false, 'lblMeanD'],
      ['stdD', 'stdD', 3, 25, false, 'lblStdD'],
      ['prev', 'prevPct', 1, 90, true, 'lblPrevTitle']
    ];

    function syncControls() {
      CONTROL_FIELDS.forEach(([prefix, key, min, max]) => {
        document.getElementById(`${prefix}Slider`).value = state[key];
        const input = document.getElementById(`${prefix}Input`);
        input.min = controlDisplay(key,min); input.max = controlDisplay(key,max);
        input.value = state.family === 'logitNormal' ? Number(controlDisplay(key,state[key]).toFixed(6)) : state[key];
        document.getElementById(`${prefix}Slider`).setAttribute('aria-valuetext', String(controlDisplay(key,state[key]).toFixed(3)));
      });
      document.getElementById('presetSelect').value = state.presetKey;
      for (const [id, direction, className] of [['btnDirHigher', 'higher', 'active-high'], ['btnDirLower', 'lower', 'active-low']]) {
        const button = document.getElementById(id), active = state.direction === direction;
        button.classList.toggle(className, active);
        button.setAttribute('aria-pressed', String(active));
      }
    }

    function markCustom() { ui.modified = true; }

