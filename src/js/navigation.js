const byId=id=>document.getElementById(id);
const ui={mode:'test',focus:'overview',scroll:{},returnId:null,base:PRESETS.troponin,modified:false};
const pageKey=()=>state.tab==='sim'?ui.mode:state.tab;
function rememberQuestion(id){ui.returnId=id;renderReturn()}
function renderReturn(){
  byId('quizReturn').parentElement.hidden=!ui.returnId||state.tab==='cases';
  if(ui.returnId)setDomText('quizReturn', '← '+I18N[state.lang].quizBack+' '+ui.returnId);
}
function refreshWorkspace(){
  const samples=ui.mode==='samples', sequence=ui.mode==='sequence';
  byId('workbench').hidden=samples;
  byId('view-samples').hidden=!samples;
  byId('workbench').dataset.focus=sequence?'sequence':ui.focus;
  byId('focusTools').hidden=sequence;
  byId('sequence').open=sequence;
  byId('focusPicker').value=ui.focus;
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(ui.mode===btn.dataset.mode)));
  document.querySelectorAll('.views button').forEach(btn=>btn.setAttribute('aria-pressed',String(ui.focus===btn.dataset.focus)));
  byId('refScope').hidden=!sequence;
  byId('experimentPrompt').hidden=sequence;
  if(state.tab==='sim'){
    if(samples)renderSample();
    else {resizeCanvases();renderSimulation()}
  }
}
function setMode(mode){
  if(ui.mode!==mode)ui.scroll[pageKey()]=window.scrollY;
  closeHelp('modeHelp');
  closeHelp('refHelp');
  ui.mode=mode;refreshWorkspace();
  window.scrollTo({top:0,behavior:'instant'});
}
function switchTab(tab,focus){
  const previous=state.tab;
  const moveFocus=!!document.activeElement?.closest('.tab-view');
  if(previous!==tab)ui.scroll[pageKey()]=window.scrollY;
  state.tab=tab;
  if(tab==='sim'&&focus){
    ui.mode=['samples','sequence'].includes(focus)?focus:'test';
    if(ui.mode==='test')ui.focus=focus;
    closeHelp('modeHelp');closeHelp('refHelp');
  }
  document.querySelectorAll('.tab-btn').forEach(btn=>{
    const active=btn.dataset.tab===tab;
    btn.classList.toggle('active',active);btn.setAttribute('aria-selected',String(active));btn.tabIndex=active?0:-1;
  });
  document.querySelectorAll('.tab-view').forEach(view=>{
    view.hidden=view.id!=='view-'+tab;view.classList.toggle('active',!view.hidden);
  });
  renderReturn();
  refreshWorkspace();
  if(previous!==tab||focus)window.scrollTo({top:focus?0:(ui.scroll[pageKey()]||0),behavior:'instant'});
  if(moveFocus)byId('view-'+tab).focus({preventScroll:true});
  if(tab==='theory')trackChapter();
}
function navigateTab(tab){
  if(tab==='cases'&&ui.returnId){
    const id=ui.returnId;ui.returnId=null;switchTab('cases');resumeQuiz(id);return;
  }
  if(tab!==state.tab)switchTab(tab);
}
function trackChapter(){
  if(state.tab!=='theory')return;
  const mark=document.querySelector('.app-header').getBoundingClientRect().bottom+40;
  const sections=[...document.querySelectorAll('#handbookBody .theory-section')];
  const active=sections.filter(s=>s.getBoundingClientRect().top<=Math.max(40,mark)).at(-1)||sections[0];
  if(!active)return;
  for(const link of document.querySelectorAll('.chapter-link')){
    const selected=link.dataset.target===active.id;
    link.classList.toggle('active',selected);
    if(selected)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function openHandbookSection(id){
  switchTab('theory');
  const section=byId(id);if(!section)return;
  section.scrollIntoView({block:'start',behavior:'instant'});
  if(!section.hasAttribute('tabindex'))section.tabIndex=-1;
  section.focus({preventScroll:true});trackChapter();
}
function closeHelp(id){
  byId(id).hidden=true;
  byId(id+'Toggle').setAttribute('aria-expanded','false');
}
function toggleSection(button,panel){
  const trigger=byId(button),content=byId(panel);
  trigger.onclick=()=>{
    content.hidden=!content.hidden;trigger.setAttribute('aria-expanded',String(!content.hidden));
    if(panel==='comparePanel')renderSimulation();
  };
}
function startExperiment(focus='overview',target='thresholdInput'){
  switchTab('sim',focus);
  byId(target).focus({preventScroll:true});
  if(byId(target).getBoundingClientRect().bottom>innerHeight)
    byId(target).scrollIntoView({block:'center'});
}
function setupEditorial(){
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>setMode(btn.dataset.mode));
  document.querySelectorAll('.views button').forEach(btn=>btn.onclick=()=>{
    ui.focus=btn.dataset.focus;refreshWorkspace();
  });
  document.querySelectorAll('.chapter-link').forEach(link=>link.onclick=()=>openHandbookSection(link.dataset.target));
  byId('focusPicker').onchange=e=>{ui.focus=e.target.value;refreshWorkspace()};
  byId('scenarioGuideLink').onclick=()=>openHandbookSection('sec-scenarios');
  byId('audienceLink').onclick=()=>openHandbookSection('sec-audience');
  byId('quizReturn').onclick=()=>navigateTab('cases');
  byId('btnReset').onclick=()=>applyScenario(ui.base,state.presetKey);
  byId('resetSecond').onclick=()=>{
    for(const id of ['seqSens','seqSpec'])byId(id).value='95';
    resetConditionalRates();configureSequence('custom');renderSimulation();
  };
  byId('saveRef').onclick=()=>{
    reference=snapshot(ratesForCurrentModel());renderSimulation();
    setDomText('simAnnouncements',I18N[state.lang].refNotice);
  };
  byId('clearRef').onclick=()=>{
    reference=null;renderSimulation();byId('saveRef').focus({preventScroll:true});
    setDomText('simAnnouncements',I18N[state.lang].refCleared);
  };
  toggleSection('modeHelpToggle','modeHelp');
  toggleSection('refHelpToggle','refHelp');
  toggleSection('compareToggle','comparePanel');
  toggleSection('toggleHelp','parameterHelp');
  window.addEventListener('scroll',trackChapter,{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented)return;
    const tip=document.querySelector('.has-tooltip:hover,.has-tooltip:focus-within');
    if(tip){tip.classList.add('tooltip-dismissed');return}
    const panel=e.target.closest('.context-help')||byId(e.target.getAttribute('aria-controls'));
    if(panel?.classList.contains('context-help')&&!panel.hidden){
      closeHelp(panel.id);
      byId(panel.id+'Toggle').focus();
    }
  });
  if(typeof ResizeObserver!=='undefined'){
    const resize=new ResizeObserver(()=>{
      if(state.tab==='sim'&&ui.mode!=='samples'){resizeCanvases();renderSimulation()}
    });
    for(const canvas of [densityCanvas,rocCanvas,prCanvas])resize.observe(canvas);
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-guide-jump],[data-quiz-topic],[data-load-scenario],[data-demo]');
    if(!el)return;
    const {guideJump,quizTopic,loadScenario,demo,guideFocus}=el.dataset;
    if(guideJump)return openHandbookSection(guideJump);
    if(quizTopic){ui.returnId=null;switchTab('cases');openQuizTopic(quizTopic);return}
    if(loadScenario==='sampleID')return showSampleExample();
    if(PRESETS[loadScenario]){applyScenario(PRESETS[loadScenario],loadScenario);startExperiment(guideFocus);return}
    if(demo)loadLearningDemo(demo,guideFocus);
  });
  byId('skipToContent').onclick=event=>{event.preventDefault();byId('view-'+state.tab).focus()};
  const header=document.querySelector('.app-header');
  const updateOffset=()=>document.documentElement.style.setProperty('--header-offset',
    (getComputedStyle(header).position==='sticky'?header.offsetHeight+12:12)+'px');
  updateOffset();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(updateOffset).observe(header);
  else window.addEventListener('resize',updateOffset);
  let printDetails=[];
  window.addEventListener('beforeprint',()=>{
    printDetails=[...document.querySelectorAll('#handbookBody details:not([open])')];
    printDetails.forEach(d=>d.open=true);
  });
  window.addEventListener('afterprint',()=>printDetails.forEach(d=>d.open=false));
  refreshWorkspace();
}
