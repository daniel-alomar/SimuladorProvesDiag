    function renderSequence(first, t) {
      const relation = document.getElementById('seqRelation');
      const partial = relation.value === 'partial';
      const duplicate = relation.value === 'duplicate';
      const performance = document.getElementById('seqMode');
      if (duplicate && !performance.disabled) {
        performance.dataset.previous = performance.value;
        performance.value = 'same';
      } else if (!duplicate && performance.disabled) {
        performance.value = performance.dataset.previous || 'same';
      }
      performance.disabled = duplicate;
      performance.parentElement.hidden = partial;
      relation.closest('.seq-fields').classList.toggle('is-partial',partial);
      document.getElementById('seqBranches').hidden = !partial;
      const custom = !duplicate && !partial && performance.value === 'custom';
      function readPair(prefix, active) {
        let invalid = false;
        const numbers = ['Sens','Spec'].map(metric => {
          const field = document.getElementById(prefix+metric);
          field.disabled = !active;
          if (prefix === 'seq') field.parentElement.hidden = !active;
          const bad = active && !field.validity.valid;
          field.setAttribute('aria-invalid', String(bad));
          if (bad) invalid = true;
          return field.valueAsNumber;
        });
        if (invalid) return null;
        return active ? percentRates(...numbers) : first;
      }
      const common = readPair('seq',custom);
      const positive = readPair('seqPos',partial);
      const negative = readPair('seqNeg',partial);
      const invalid = !common || !positive || !negative;
      const error = document.getElementById('seqError');
      error.hidden = !invalid;
      if (error.textContent !== (invalid ? t.seqInvalid : '')) error.textContent = invalid ? t.seqInvalid : '';
      let assumption = duplicate ? t.seqIdentical : t.seqIndependent;
      if (partial) {
        const pct = n => (100*n).toLocaleString(state.lang,{maximumFractionDigits:6});
        assumption = positive ? t.seqConditional.replace('{spec}',pct(positive.spec)).replace('{fpr}',pct(positive.fpr)) : '';
      }
      if (partial && !invalid) {
        if (positive.sens === negative.sens && positive.spec === negative.spec) assumption = t.seqEqual;
        if (positive.sens === 1 && positive.spec === 0 && negative.sens === 0 && negative.spec === 1) assumption = t.seqIdentical;
      }
      const hint = document.getElementById('seqAssumption');
      hint.hidden = !assumption;
      if (hint.textContent !== assumption) hint.textContent = assumption;
      const note = document.getElementById('seqRates');
      note.hidden = custom || partial;
      if (!note.hidden) note.textContent = t.lblSensTitle + ' ' + formatProbability(first.sens) + ' · ' + t.lblSpecTitle + ' ' + formatProbability(first.spec);
      const tests = partial ? [positive,negative] : duplicate ? COPY_FIRST : [common,common];
      const results = sequenceRisks(state.prevPct/100, first, ...tests);
      const values = [first.vpp,first.postNegative,...results];
      const impossible = values.slice(0,2).includes(null) ||
        (tests[0] && results.slice(0,2).includes(null)) ||
        (tests[1] && results.slice(2).includes(null));

      ['PriorP','PriorN','PP','PN','NP','NN'].forEach((key,i) => {
        const cell = document.getElementById('seq'+key);
        const value = formatProbability(values[i]);
        if (cell.textContent !== value) cell.textContent = value;
      });
      setDomText('seqFoot',t.seqScope+(impossible ? ' '+t.seqImpossible : ''));
    }

    function resetConditionalRates() {
      for (const [id,value] of Object.entries(PARTIAL_EXAMPLE)) document.getElementById(id).value = value;
    }

    function configureSequence(mode) {
      if (mode === 'partial') resetConditionalRates();
      const performance = document.getElementById('seqMode');
      performance.disabled = false;
      performance.value = mode === 'custom' ? 'custom' : 'same';
      document.getElementById('seqRelation').value = ['partial','duplicate'].includes(mode) ? mode : 'independent';
    }

    function loadSequenceExample(scenario, mode) {
      configureSequence(mode);
      const panel = document.getElementById('sequence');
      applyScenario(scenario);
      panel.open = true;
      renderSequence(ratesForCurrentModel(),I18N[state.lang]);
      switchTab('sim','sequence');
      document.getElementById('seqTitle').focus({preventScroll:true});
      if (innerWidth<760) document.getElementById('sequenceResults').scrollIntoView({block:'start'});
    }

    function setupSequence() {
      const panel = document.getElementById('sequence');
      const refresh = () => renderSequence(ratesForCurrentModel(), I18N[state.lang]);
      document.getElementById('seqMode').addEventListener('change',refresh);
      document.getElementById('seqRelation').addEventListener('change',refresh);
      document.getElementById('seqBiopsy').addEventListener('click', () => openHandbookSection('biopsyExample','sec-clinical'));
      resetConditionalRates();
      document.getElementById('seqIdentity').addEventListener('click', () => openHandbookSection('sampleIdentity','sec-clinical'));
      for (const input of panel.querySelectorAll('input')) input.addEventListener('input',refresh);
      panel.addEventListener('toggle', () => { if (panel.open) refresh(); });
      document.getElementById('seqTheory').addEventListener('click',()=>openHandbookSection('seqExample','sec-bayes'));
      document.getElementById('handbookBody').addEventListener('click', event => {
        if (event.target.closest('[data-partial-example]')) loadSequenceExample(SEQUENCE_EXAMPLE,'partial');
        else if (event.target.closest('[data-sequence-example]')) loadSequenceExample(SEQUENCE_EXAMPLE,'same');
      });
    }

