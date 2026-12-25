    function setupInteractions() {
      setupSequence();
      setupSample();
      CONTROL_FIELDS.forEach(([prefix, key, min, max, integer, labelId]) => {
        const slider = document.getElementById(`${prefix}Slider`), input = document.getElementById(`${prefix}Input`);
        const population = key.endsWith('H') ? 'lblPopHealthy ' : key.endsWith('D') ? 'lblPopDiseased ' : '';
        slider.setAttribute('aria-labelledby', population + labelId);
        input.setAttribute('aria-labelledby', population + labelId);
        input.setAttribute('aria-describedby', 'inputFeedback');
        // Numeric fields accept calibrated scenarios; sliders keep a convenient keyboard increment.
        input.step = integer ? '1' : 'any';
        slider.step = integer ? '1' : 'any';
        const commit = value => {
          state[key] = value;
          markCustom();
          syncControls();
          setDomText('inputFeedback', '');
          renderSimulation();
        };
        slider.addEventListener('input', () => commit(Number(Number(slider.value).toFixed(1))));
        slider.addEventListener('keydown', e => {
          if (!['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(e.key)) return;
          e.preventDefault();
          const delta = ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 1;
          const step = integer ? 1 : (key === 'cutoff' ? 0.1 : 0.5);
          commit(Math.max(min, Math.min(max, Number((state[key] + delta * step).toFixed(10)))));
        });
        input.addEventListener('change', () => {
          const value = controlInternal(key, input.valueAsNumber);
          if (!Number.isFinite(value) || value < min - 1e-5 || value > max + 1e-5 || (integer && !Number.isInteger(value))) {
            input.value = controlDisplay(key,state[key]);
            const t = I18N[state.lang];
            setDomText('inputFeedback', `${document.getElementById(labelId).textContent}: ${t.inputInvalid} ${controlDisplay(key,min).toFixed(3)}–${controlDisplay(key,max).toFixed(3)}${integer ? ` (${t.integerOnly})` : ''}. ${t.valueRestored}`);
            return;
          }
          commit(Math.max(min,Math.min(max,value)));
        });
      });

      ['Higher', 'Lower'].forEach(suffix => document.getElementById(`btnDir${suffix}`).addEventListener('click', () => {
        state.direction = suffix === 'Higher' ? 'higher' : 'lower';
        markCustom(); syncControls(); renderSimulation();
      }));
      document.getElementById('btnOptimizeYouden').addEventListener('click', () => {
        state.cutoff = optimizeYouden().cutoff;
        markCustom(); syncControls(); renderSimulation();
      });
      document.getElementById('presetSelect').addEventListener('change', e => {
        if (e.target.value==='sampleID') {
          e.target.value=state.presetKey;
          return showSampleExample();
        }
        if (PRESETS[e.target.value]) applyScenario(PRESETS[e.target.value], e.target.value);
      });
      const valueFromPointer = e => {
        const rect = densityCanvas.getBoundingClientRect();
        const domain = densityDomain();
        const ratio = (e.clientX - rect.left - 64) / (rect.width - 64 - 28);
        return state.family === 'logitNormal' ? latentFromScore(Math.max(0.000001,Math.min(0.999999,ratio))) : domain.min + ratio * (domain.max - domain.min);
      };
      const dragCutoff = e => {
        state.cutoff = Number(Math.max(5, Math.min(95, valueFromPointer(e))).toFixed(1));
        markCustom(); syncControls(); renderSimulation();
      };
      let touchStart=null;
      densityCanvas.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0) return;
        if(e.pointerType==='touch'){touchStart=e.clientX;return}
        state.isDragging = true; state.hoverVal = null;
        densityCanvas.setPointerCapture(e.pointerId);
        dragCutoff(e);
      });
      densityCanvas.addEventListener('pointermove', e => {
        if(e.pointerType==='touch'&&!state.isDragging){
          if(touchStart===null||Math.abs(e.clientX-touchStart)<6)return;
          state.isDragging=true; densityCanvas.setPointerCapture(e.pointerId);
        }
        if (state.isDragging) { dragCutoff(e); return; }
        const v = valueFromPointer(e), domain = densityDomain();
        state.hoverVal = v >= domain.min && v <= domain.max ? v : null;
        scheduleDensityDraw();
      });
      const stopDrag = () => { touchStart=null; state.isDragging = false; state.hoverVal = null; scheduleDensityDraw(); };
      densityCanvas.addEventListener('pointerup', stopDrag);
      densityCanvas.addEventListener('pointercancel', stopDrag);
      densityCanvas.addEventListener('lostpointercapture', stopDrag);
      densityCanvas.addEventListener('pointerleave', () => { if (!state.isDragging) { state.hoverVal = null; scheduleDensityDraw(); } });

      document.querySelectorAll('.lang-btn').forEach(btn=>btn.onclick=()=>setLanguage(btn.dataset.lang));
      const tabs = [...document.querySelectorAll('.tab-btn')];
      tabs.forEach((btn, index) => {
        btn.addEventListener('click', () => navigateTab(btn.dataset.tab));
        btn.addEventListener('keydown', e => {
          let target;
          if (e.key === 'ArrowRight') target = (index + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') target = 0;
          else if (e.key === 'End') target = tabs.length - 1;
          else return;
          e.preventDefault(); tabs[target].focus(); navigateTab(tabs[target].dataset.tab);
        });
      });
      document.querySelectorAll('.has-tooltip').forEach(trigger => {
        const tooltip = trigger.querySelector('.tooltip-box');
        if (!tooltip) return;
        trigger.tabIndex = 0;
        trigger.addEventListener('click',()=>trigger.focus({preventScroll:true}));
        trigger.setAttribute('aria-describedby', tooltip.id);
        tooltip.setAttribute('role', 'tooltip');
        trigger.addEventListener('keydown', e => { if (e.key === 'Escape') trigger.classList.add('tooltip-dismissed'); });
        trigger.addEventListener('blur', () => trigger.classList.remove('tooltip-dismissed'));
        trigger.addEventListener('mouseleave', () => trigger.classList.remove('tooltip-dismissed'));
      });
      window.addEventListener('resize', () => { if (state.tab === 'sim') { resizeCanvases(); renderSimulation(); } });
      setupEditorial();
      syncControls();
    }

