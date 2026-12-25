    const sampleEl = id => document.getElementById(id);
    const sampleSource = () => document.querySelector('input[name="sampleSource"]:checked').value;
    const sampleNumber = (n,decimals) => n.toLocaleString(state.lang,{
      minimumFractionDigits:decimals,maximumFractionDigits:decimals
    });
    function samplePercent(x, decimals=4) {
      if (x === null) return '—';
      const unit = 10 ** -decimals;
      if (x>0 && x*100<unit) return '<'+sampleNumber(unit,decimals)+'%';
      if (x<1 && x*100>100-unit) return '>'+sampleNumber(100-unit,decimals)+'%';
      return sampleNumber(100*x,decimals)+'%';
    }
    // Independent workspace. Only the explicit copy action reads the main model.
    const sampleFields={sampleP:'p',sampleSens:'sens',sampleSpec:'spec',sampleEpsilon:'error',sampleQ:'q'};
    const sampleSettings={};
    let copiedRates=null;
    function setSampleValues(values,source) {
      Object.assign(sampleSettings,values,{source});
      for (const [id,key] of Object.entries(sampleFields)) {
        if (key in values) sampleEl(id).value=values[key];
      }
    }
    function resetSample() {
      copiedRates=null;
      const preset=PRESETS.sampleID;
      setSampleValues({p:preset.prev,sens:preset.sensPct,spec:preset.specPct,error:preset.errorPct,q:preset.prev},'sampleDefaults');
      sampleEl('sampleOrigin').value='same';
      sampleEl('sampleShared').checked=true;
      renderSample();
    }
    function renderSample() {
      const t=I18N[state.lang];
      const {p,sens,spec,error,q,source}=sampleSettings;
      const linked=sampleEl('sampleOrigin').value==='same';
      const m=classificationMetrics(p/100,copiedRates ?? percentRates(sens,spec));
      const data=sampleModel(p/100,m,error/100,linked?p/100:q/100);
      setDomText('sampleOriginNote',t[source]);
      sampleEl('sampleCustom').hidden=linked;
      sampleEl('sampleQ').disabled=linked;
      sampleEl('sampleLinked').hidden=!linked;
      setDomText('sampleLinked',t.samplePoolHint.replace('{p}',p.toLocaleString(state.lang,{maximumSignificantDigits:6})));
      const invalid=Object.keys(sampleFields).map(id=>{
        const el=sampleEl(id), bad=!el.disabled && !el.validity.valid;
        el.setAttribute('aria-invalid',String(bad));
        return bad;
      }).some(Boolean);
      sampleEl('sampleFeedback').hidden=!invalid;
      const slider=sampleEl('sampleSlider');
      slider.value=error===0 ? 0 : Math.max(1,Math.round(61+20*Math.log10(error)));
      const frequency=error===0 ? t.sampleZero : t.sampleFreq.replace('{n}',(100/error).toLocaleString(state.lang,{maximumSignificantDigits:4}));
      setDomText('sampleFrequency',frequency);
      slider.setAttribute('aria-valuetext',error.toLocaleString(state.lang,{maximumSignificantDigits:6})+'% · '+frequency);
      for (const [name,key] of [['Se','sens'],['Sp','spec'],['PPV','vpp'],['NPV','vpn']]) {
        setDomText('raw'+name,samplePercent(m[key],3));
        setDomText('eff'+name,samplePercent(data.effective[key],3));
      }
      for (const [name,key] of [['VP','vp'],['FpCount','fp'],['VN','vn'],['FN','fn']]) {
        setDomText('sample'+name,data.effective[key].toLocaleString(state.lang));
      }
      for (const name of ['single','shared','independent','verified']) {
        const {risks,fpMillion}=data[name];
        setDomText(name+'Risk',samplePercent(risks[0]));
        // Remove floating-point noise at decimal ties (e.g. 48.355) for display only.
        const count=Number(fpMillion.toPrecision(12));
        setDomText(name+'FP',count>0 && count<0.01 ? '<'+sampleNumber(.01,2) : sampleNumber(count,2));
      }
      const selected=sampleSource();
      const values=[data.effective.vpp,data.effective.postNegative,...data[selected].risks];
      ['PriorP','PriorN','PP','PN','NP','NN'].forEach((key,i)=>setDomText('sample'+key,samplePercent(values[i])));
      setDomText('sampleAssumption',t.sampleAssumptions[selected]);
      setDomText('sampleFoot',t.sampleFirstRisk+(values.includes(null)?' '+t.seqImpossible:''));
      const label=sampleEl('sample'+selected[0].toUpperCase()+selected.slice(1)+'Label').textContent;
      const status=label+' · '+t.sampleFP+' · '+sampleEl(selected+'FP').textContent+' · '+t.samplePPV+' '+samplePercent(values[2]);
      if (sampleEl('sampleStatus').textContent!==status) setDomText('sampleStatus',status);
    }
    function openSamples() {
      switchTab('sim','samples');
      sampleEl('view-samples').focus({preventScroll:true});
      window.scrollTo?.({top:0,behavior:'instant'});
    }
    function showSampleExample(perfect=false) {
      resetSample();
      if(perfect===true)setSampleValues({sens:100,spec:100},'sampleAdjusted');
      openSamples();
    }
    function setupSample() {
      resetSample();
      sampleEl('sampleOpen').addEventListener('click',openSamples);
      sampleEl('sampleReset').addEventListener('click',resetSample);
      sampleEl('sampleCopy').addEventListener('click',()=>{
        const m=ratesForCurrentModel();
        // Preserve the model's small tail probabilities even when a field displays 100.
        copiedRates={sens:m.sens,spec:m.spec,fnr:m.fnr,fpr:m.fpr};
        setSampleValues({p:state.prevPct,sens:Number((m.sens*100).toFixed(6)),spec:Number((m.spec*100).toFixed(6))},'sampleCopied');
        renderSample();
      });
      sampleEl('sampleOrigin').addEventListener('change',renderSample);
      for(const radio of document.querySelectorAll('input[name="sampleSource"]')) radio.addEventListener('change',renderSample);
      // Position 0 is exact zero, then 20 steps per decade from 0.001% to 100%.
      sampleEl('sampleSlider').addEventListener('input',event=>{
        const step=Number(event.target.value);
        sampleSettings.error=step===0 ? 0 : Number((10**((step-61)/20)).toPrecision(4));
        sampleEl('sampleEpsilon').value=sampleSettings.error;
        renderSample();
      });
      for(const [id,key] of Object.entries(sampleFields)) {
        const field=sampleEl(id);
        const commit=()=>{
          if (field.validity.valid) {
            sampleSettings[key]=field.valueAsNumber;
            if (copiedRates && (key==='sens' || key==='spec')) {
              copiedRates[key]=field.valueAsNumber/100;
              copiedRates[key==='sens'?'fnr':'fpr']=(100-field.valueAsNumber)/100;
            }
            if (['p','sens','spec'].includes(key)) sampleSettings.source='sampleAdjusted';
          }
          renderSample();
        };
        field.addEventListener('input',commit);
        field.addEventListener('change',()=>{
          if (!field.validity.valid) field.value=sampleSettings[key];
          commit();
        });
      }
      sampleEl('sampleGuide').addEventListener('click',()=>openHandbookSection('sampleIdentity','sec-clinical'));
      sampleEl('sampleCalculation').addEventListener('click',()=>{
        sampleEl('sampleMath').open=true;
        openHandbookSection('sampleMath','sec-clinical');
      });
      sampleEl('handbookBody').addEventListener('click',event=>{
        if (event.target.closest('[data-sample-example]')) showSampleExample();
      });
    }

