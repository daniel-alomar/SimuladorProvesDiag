export default async function({run,view,snap,pause,errors,assert}){
 const act=async s=>{await run('(()=>{'+s+'})()');await pause(45)};
 const click=sel=>act("document.querySelector('"+sel+"').click()");
 const fill=(id,v)=>act("let e=document.getElementById('"+id+"');e.value='"+v+"';for(const name of ['input','change'])e.dispatchEvent(new Event(name,{bubbles:true}))");
 const value=id=>run("document.getElementById('"+id+"').value");
 const visible=id=>run("!!document.getElementById('"+id+"')?.getClientRects().length");
 await click('[data-lang=ca]');
 const issues=[];
 const layout=async name=>{
   await pause(125);const sizes=await run("[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&e.clientWidth&&!e.closest('.sr-only')).map(e=>e.id||e.className).slice(0,4)]");
   if(sizes[1]>sizes[0]+1)issues.push([name,...sizes]);
   await snap(name);
 };
 for(const [w,h] of [[1920,1080],[1366,768],[1100,800],[1024,768],[768,1024],[390,844],[320,640],[1440,900]]){
   await view(w,h);await layout('main'+w);
   assert.equal(await run("document.querySelector('#liveCounts,#pinCounts,#showIntro')===null"),true);
   assert.equal(await run('getComputedStyle(document.body).paddingBottom'),'0px');
   assert.equal(await run('cohortDotGrid.childElementCount'),100);
 }
 await fill('presetSelect','rareScreening');assert.equal(await run('readPPV.innerText'),'48,44%');
 await click('#saveRef');await fill('prevInput',10);
 assert.equal(await run('readPPV.innerText'),'91,18%');assert.equal(await value('presetSelect'),'rareScreening');
 await click('#focusCurves');await layout('pr');await click('#compareToggle');await layout('ref');
 assert.equal(await run('comparisonRows.rows.length'),17);
 await click('#compareToggle');await click('#btnReset');assert.equal(await value('prevInput'),'1');
 await click('#clearRef');
 await click('#modeHelpToggle');await layout('modes');
 assert.ok(await visible('modeHelp'));
 await click('#scenarioGuideLink');assert.ok(await visible('sec-scenarios'));
 await click('#tab-sim');await click('#modeSequence');
 assert.ok(await visible('refScope'));assert.equal(await visible('modeHelp'),false);
 await click('#refHelpToggle');await click('#saveRef');await layout('refHelp');
 assert.ok(await visible('saveRefHelp'));assert.ok(await visible('clearRefHelp'));
 await fill('prevInput',10);await click('#clearRef');
 assert.equal(await value('prevInput'),'10');
 assert.equal(await run('document.activeElement.id'),'saveRef');
 await act("refHelpToggle.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
 assert.equal(await visible('refHelp'),false);
 await click('#modeTest');assert.equal(await visible('refScope'),false);
 await click('#tab-theory');await click('#handbookBody [data-demo=prevalence]');
 assert.equal(await run('document.activeElement.id'),'prevInput');
 await click('#tab-theory');await click('#navBayes');await pause(220);await layout('bayes');
 assert.equal(await run("document.querySelector('.chapter-link.active')?.id"),'navBayes');
 await click('#tab-cases');assert.equal(await run('window.scrollY'),0);
 await click('#quizListToggle');assert.equal(await run("document.querySelectorAll('.challenge-card').length"),33);
 for (const [q,k,v] of [[3,'thresholdInput','40'],[6,'prevInput','5'],[11,'prevInput','5'],[25,'seqPosSpec','70'],[30,'sampleSens','100'],[31,'presetSelect','radiographyAI']]){
  await click('#load-Q'+q);assert.equal(await value(k),v,'Q'+q);assert.ok(await visible(k),'Visible '+q);
  await click('#quizReturn');await pause(150);
  assert.ok(await run("Math.abs(document.getElementById('question-Q"+q+"').getBoundingClientRect().top)<innerHeight"),'return Q'+q);
 }
 await click('#btnFilterPr');await click('#quizModeAssess');await click('#answer-Q31-0');
 assert.equal(await visible('feedback-Q31'),false);await click('#quizSubmit');await layout('assessed');
 assert.ok(await visible('quizResultsHeading'));
 await click('#quizModeLearn');await click('#tab-sim');await click('#modeSequence');
 await fill('seqRelation','partial');await fill('seqPosSpec',72);await layout('sequence');await click('#tabSamplesTitle');
 await click('#sampleReset');assert.equal(await run('sharedFP.innerText'),'48,36');
 await click('#sampleCopy');await fill('sampleP',14);await click('#sampleIndependent');await layout('samples');
 await click('#modeSequence');assert.equal(await value('seqPosSpec'),'72');
 await click('#tabSamplesTitle');assert.equal(await value('sampleP'),'14');await click('#modeTest');
 for(const [width,height,lang] of [[320,640,'es'],[390,844,'ca'],[1024,768,'en'],[1366,768,'ca']]){
  await view(width,height);await click('[data-lang='+lang+']');
  for(const name of ['Overview','Distributions','Probability','Matrix','Curves']){
   if(width<760)await fill('focusPicker',name.toLowerCase());else await click('#focus'+name);await layout(name+width)
  }
  await click('#modeSequence');await layout('seq'+width);await click('#tabSamplesTitle');await layout('samples'+width);await click('#modeTest');
  await click('#tab-theory');await click('#navSamples');await layout('guide'+width);await click('#tab-cases');await layout('quiz'+width);await click('#tab-sim');
 }
 await view(320,640);await click('#tab-cases');await click('#btnFilterAll');
 await click('#answer-Q1-0');assert.ok(await visible('feedback-Q1'));
 await click('#quizModeAssess');await click('#answer-Q1-1');await click('#quizSubmit');await layout('results320');
 await click('#quizReviewToggle');await layout('review320');await click('#quizReviewToggle + button');
 assert.equal(await visible('quizResultsHeading'),false);
 await click('#tab-theory');await act("document.querySelectorAll('#handbookBody details').forEach(e=>e.open=true)");await layout('expanded320');
 await click('#tab-sim');await click('#modeSequence');await click('#resetSecond');await fill('seqSpec',101);
 assert.ok(await visible('seqError'));await fill('seqSpec',98);assert.equal(await visible('seqError'),false);
 await fill('seqRelation','duplicate');assert.ok(await run('seqMode.disabled'));await fill('seqRelation','independent');assert.equal(await value('seqSpec'),'98');
 await click('#modeTest');await fill('presetSelect','troponin');
 await act("thresholdSlider.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}))");
 assert.equal(await value('thresholdInput'),'50.1');
 const bad=await run(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return [...ids.filter((id,i)=>ids.indexOf(id)!==i),...[...document.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby]')].flatMap(e=>['aria-labelledby','aria-controls','aria-describedby'].flatMap(a=>(e.getAttribute(a)||'').split(' ').filter(id=>id&&!ids.includes(id)).map(s=>e.id+'->'+s)))]})()`);
 assert.deepEqual(bad,[]);
 await view(1366,768);await click('#focusOverview');
 await click('#btnDirLower');assert.equal(await run('btnDirLower.getAttribute("aria-pressed")'),'true');
 await click('#btnReset');await click('#btnOptimizeYouden');
 assert.equal(await value('thresholdInput'),'50');
 await fill('thresholdInput',99);assert.equal(await value('thresholdInput'),'50');
 await fill('presetSelect','sampleID');assert.ok(await visible('sampleP'));
 await click('#modeTest');assert.equal(await value('presetSelect'),'troponin');
 await click('#tab-theory');await click('#navSequence');await click('[data-partial-example]');
 assert.equal(await value('seqRelation'),'partial');
 assert.ok(await visible('seqPP'));assert.ok(await visible('seqPosSpec'));
 await click('#modeTest');await click('#focusOverview');await fill('presetSelect','troponin');
 await click('#btnReset');await layout('final');

 await click('#densityDetailsTitle');
 for(const [w,h] of [[1366,768],[1600,900],[1024,768],[390,844],[320,640]]){
   await view(w,h);
   for(const lang of ['ca','es','en']){
     await click('[data-lang='+lang+']');
     await act("document.querySelector('.legend-grid').scrollIntoView({block:'center',behavior:'instant'})");
     await layout('legend-'+lang+w);
     assert.deepEqual(await run(`[...document.querySelectorAll('.legend-item>span:last-child')].filter(el=>el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)+1 || el.scrollWidth>el.clientWidth+1).map(el=>el.textContent)`),[],lang+w);
   }
 }
 await click('[data-lang=ca]');await click('#modeSequence');await click('#modeHelpToggle');await layout('help320');
 await click('#modeHelpToggle');await click('#saveRef');await click('#refHelpToggle');
 for(const lang of ['ca','es','en']){
  await click('[data-lang='+lang+']');await layout('ref320'+lang);
  assert.ok(await run('Math.abs(saveRef.getBoundingClientRect().top-refHelpToggle.getBoundingClientRect().top)<1'));
  assert.ok(await run('saveRefHelp.textContent.length>40 && clearRefHelp.textContent.length>40'));
 }
 await click('#clearRef');await click('#modeTest');
 assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);console.log('PASS');
}
