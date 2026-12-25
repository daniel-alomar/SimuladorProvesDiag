// Run with Node.js: node tests/verify.mjs. No third-party dependencies.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script); // Validate syntax of the entire application, not only the math module.
const context = vm.createContext({});
vm.runInContext(script.slice(0, script.indexOf('    /* Safe storage helpers */')), context);
vm.runInContext(script.slice(script.indexOf('    const I18N ='), script.indexOf('    function initAuthorship()')), context);
const api = vm.runInContext('({ sampleModel, COPY_FIRST, percentRates, PARTIAL_EXAMPLE, sequenceRisks, buildPrPoints, computeAuprc, scorePdf, scoreFromLatent, latentFromScore, normalCdf, normalSf, normalPdf, computeMetrics, ratesAt, buildRocPoints, optimizeYouden, densityDomain, PRESETS, QUIZ_BANK, I18N, HANDBOOK })', context);
const near = (actual, expected, tolerance = 1e-7) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected} (tolerance ${tolerance})`);
const evaluate = (s, direction = s.dir) => api.computeMetrics(s.cutoff, s.meanH, s.stdH, s.meanD, s.stdD, direction, s.prev);
const continuousPresets = Object.values(api.PRESETS).filter(s => s !== api.PRESETS.sampleID);
const model = s => ({ ...s, direction: s.dir });
let passed = 0;
function test(name, run) { run(); passed++; console.log(`PASS ${name}`); }

test('Gaussian CDF agrees with independent reference values', () => {
  for (const [z,p] of [[-3,0.0013498980316301],[-1,0.1586552539314571],[0,0.5],[1,0.8413447460685429],[1.96,0.9750021048517795],[3,0.9986501019683699]]) near(api.normalCdf(z,0,1),p);
  near(api.normalPdf(0,0,1),1 / Math.sqrt(2*Math.PI),1e-15);
});
test('Gaussian symmetry, finite tails and location-scale invariance', () => {
  for (let z=-8; z<=8; z+=0.125) {
    near(api.normalCdf(z,0,1)+api.normalSf(z,0,1),1,1e-15);
    near(api.normalCdf(50+3*z,50,3),api.normalCdf(z,0,1),1e-14);
  }
  assert.ok(api.normalSf(10,0,1)>0);
  near(api.normalCdf(-Infinity,0,1),0,0); near(api.normalCdf(Infinity,0,1),1,0);
});
test('Default reference result', () => {
  const m=evaluate(api.PRESETS.troponin);
  near(m.sens,0.9331927987311419); near(m.spec,0.9331927987311419);
  near(m.auc,0.9830525732376554); near(m.vpp,0.711401374,2e-7);
  assert.equal(m.vp+m.fn,150); assert.equal(m.vn+m.fp,850);
});
test('Reversing polarity reverses AUC and both classifications', () => {
  for (const s of continuousPresets) {
    const a=evaluate(s,'higher'),b=evaluate(s,'lower');
    near(a.auc+b.auc,1,1e-15); near(a.sens+b.sens,1,1e-15); near(a.spec+b.spec,1,1e-15);
    near(a.youden,-b.youden,1e-15);
  }
  assert.ok(evaluate(api.PRESETS.troponin,'lower').auc<0.02);
});
test('No artificial 0.9999 probability ceiling', () => {
  const m=evaluate({...api.PRESETS.highSeparation,prev:1});
  assert.ok(m.sens>0.9999 && m.spec>0.9999 && m.lrPlus>100000);
  assert.ok(m.vpp>0.999 && m.vpp<1);
});
test('Identical distributions are uninformative at extreme and central cutoffs', () => {
  for(const cutoff of [5,50,95]) {
    const m=evaluate({...api.PRESETS.troponin,meanH:50,meanD:50,cutoff,prev:50});
    near(m.vpp,.5,1e-12); near(m.postNegative,.5,1e-12);
    near(m.lrPlus,1,1e-12); near(m.lrMinus,1,1e-12); near(m.youden,0,1e-12);
  }
});
test('AUC=0.5 permits a crossing ROC with unequal variances', () => {
  const m=api.computeMetrics(55,50,3,50,25,'higher',50);
  near(m.auc,.5,0); assert.ok(m.youden>.37);
});
test('Bayesian odds identities and fixed-distribution prevalence effects', () => {
  for(const s of continuousPresets) {
    for(const prev of [1,15,50,90]) {
      const m=evaluate({...s,prev}),o=prev/(100-prev);
      near(m.vpp,(o*m.lrPlus)/(1+o*m.lrPlus),1e-12);
      near(m.postNegative,(o*m.lrMinus)/(1+o*m.lrMinus),1e-12);
      near(m.vpn+m.postNegative,1,1e-12);
      near(m.sens,evaluate(s).sens,0); near(m.spec,evaluate(s).spec,0);
    }
  }
});
test('Population counts preserve total and disease margins', () => {
  for(const s of continuousPresets) for(const prev of [1,15,50,90]) for(const cutoff of [5,41,50,95]) {
    const m=evaluate({...s,prev,cutoff});
    assert.equal(m.vp+m.fn+m.vn+m.fp,1000);
    assert.equal(m.vp+m.fn,10*prev);
    for(const k of ['vp','fp','fn','vn']) assert.ok(Number.isInteger(m[k]) && m[k]>=0);
  }
});
test('ROC endpoints, monotonicity and numerical area match directional AUC', () => {
  const extra={...api.PRESETS.troponin,meanH:10,stdH:25,meanD:90,stdD:3};
  for(const s of [...continuousPresets,extra]) for(const dir of ['higher','lower']) {
    const points=api.buildRocPoints(model({...s,dir}));
    near(points[0].fpr,0,0); near(points[0].sens,0,0);
    near(points.at(-1).fpr,1,0); near(points.at(-1).sens,1,0);
    let area=0;
    for(let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i];
      assert.ok(b.fpr>=a.fpr && b.sens>=a.sens);
      area+=(b.fpr-a.fpr)*(a.sens+b.sens)/2;
    }
    near(area,evaluate(s,dir).auc,0.0001);
  }
});
test('Density viewport covers six standard deviations and allowed cutoffs', () => {
  const s=model({...api.PRESETS.troponin,meanH:10,stdH:25,meanD:90,stdD:25});
  const d=api.densityDomain(s);
  assert.ok(d.min<=s.meanH-6*s.stdH && d.max>=s.meanD+6*s.stdD);
  assert.ok(d.min<=5 && d.max>=95);
});
test('Youden finds the analytic midpoint for equal variances', () => {
  near(api.optimizeYouden(model(api.PRESETS.troponin)).cutoff,50,1e-12);
  const s={...api.PRESETS.troponin,meanH:30,meanD:70};
  near(api.optimizeYouden(model(s)).cutoff,50,1e-12);
});
test('Youden includes a boundary optimum', () => {
  const s={...api.PRESETS.troponin,dir:'lower'};
  const best=api.optimizeYouden(model(s));
  assert.ok(best.cutoff===5 || best.cutoff===95);
  assert.ok(best.youden>=evaluate({...s,cutoff:50}).youden);
});
test('Invalid model parameters throw rather than manufacture metrics', () => {
  for(const args of [[50,38,0,62,8,'higher',15],[50,38,-1,62,8,'higher',15],[50,38,8,62,8,'higher',101],[NaN,38,8,62,8,'higher',15],[50,38,8,62,8,'invalid',15]]) assert.throws(()=>api.computeMetrics(...args));
});
test('Impossible-result predictive values and zero denominators are explicit', () => {
  const m=api.computeMetrics(1000,38,8,62,8,'higher',50);
  assert.equal(m.vpp,null); assert.equal(m.lrPlus,null); near(m.vpn,.5,1e-15);
  const isolated=api.computeMetrics(50,10,0.01,90,0.01,'higher',50);
  assert.equal(isolated.lrPlus,Infinity); assert.equal(isolated.lrMinus,0);
});
test('Rare-screening preset reproduces the Q9 statement', () => {
  const q=api.QUIZ_BANK.find(q=>q.id==='Q9'),m=evaluate(q.scenario);
  near(m.sens,.93); near(m.spec,.99); near(m.vpp,93/192,1e-6);
  assert.ok(m.fp>m.vp); assert.equal(m.fp,10); assert.equal(m.vp,9);
  near(evaluate(api.PRESETS.rareScreening).vpp,m.vpp,0);
});
test('Q14, Q17 and Q20 load the numbers used in their questions', () => {
  const q=id=>evaluate(api.QUIZ_BANK.find(q=>q.id===id).scenario);
  near(q('Q14').auc,.5,0); near(q('Q17').sens,.9); near(q('Q17').spec,.9);
  near(q('Q17').lrPlus,9,1e-5); near(q('Q20').vpp,9/13,1e-6);
});
test('Sequential cases load the assumptions and answers used in the handbook', () => {
  for (const [id,i,expected] of [['Q21',0,361/460],['Q22',0,19/118],['Q24',2,.01]]) {
    const q=api.QUIZ_BANK.find(q=>q.id===id), m=evaluate(q.scenario);
    const paths=api.sequenceRisks(q.scenario.prev/100,m,...(q.sequenceMode==='duplicate' ? api.COPY_FIRST : [m]));
    near(paths[i],expected,1e-6);
  }
});
test('Conditional rates reproduce both quiz branches and all four joint probabilities', () => {
  const x = api.PARTIAL_EXAMPLE;
  const first = api.percentRates(95,95);
  const pos = api.percentRates(x.seqPosSens,x.seqPosSpec);
  const neg = api.percentRates(x.seqNegSens,x.seqNegSpec);
  // One million people. True cases in the four cells: 9025, 475, 400, 100.
  const expected = [9025/23875,475/35125,400/19210,100/921790];
  const rows = api.sequenceRisks(.01,first,pos,neg);
  expected.forEach((v,i)=>near(rows[i],v,1e-14));
  for (const [id,i] of [['Q25',0],['Q26',2]]) {
    const q=api.QUIZ_BANK.find(q=>q.id===id);
    assert.equal(q.sequenceMode,'partial');
    near(api.sequenceRisks(q.scenario.prev/100,evaluate(q.scenario),pos,neg)[i],expected[i],1e-6);
    near(parseFloat(q.options.en[q.correct])/100,expected[i],.0001);
  }
  for(const lang of ['ca','es','en']) assert.ok(api.HANDBOOK[lang].includes('data-partial-example'));
});
test('Conditional rows vary independently and handle boundaries',()=>{
  const first=api.percentRates(91,93), a=api.percentRates(80,90), b=api.percentRates(60,70);
  const common=api.sequenceRisks(.2,first,a);
  assert.deepEqual(api.sequenceRisks(.2,first,a,a),common);
  assert.deepEqual(api.sequenceRisks(.2,first,a,b).slice(0,2),common.slice(0,2));
  assert.deepEqual(api.sequenceRisks(.2,first,b,a).slice(2),common.slice(2));
  const impossible=api.sequenceRisks(.2,first,api.percentRates(0,100),b);
  assert.equal(impossible[0],null);
  near(impossible[1],.182/(.182+.056));
  for (const p of [0,1]) for (const risk of api.sequenceRisks(p,first,a,b)) assert.equal(risk,p);
});
test('Quiz has balanced, valid correct-answer positions in all languages', () => {
  assert.equal(api.QUIZ_BANK.length,33);
  const positions=[0,0,0];
  for(const q of api.QUIZ_BANK) {
    positions[q.correct]++;
    for(const lang of ['ca','es','en']) { assert.equal(q.options[lang].length,3); assert.ok(q.question[lang] && q.explanation[lang]); }
    if (q.guideTarget) {
      for (const lang of ['ca','es','en']) assert.ok(api.HANDBOOK[lang].includes('id="'+q.guideTarget+'"'));
    } else if (q.sequenceMode==='sample') {
      assert.equal(q.scenario,api.PRESETS.sampleID);
    } else assert.doesNotThrow(()=>evaluate(q.scenario));
  }
  assert.ok(Math.max(...positions)-Math.min(...positions)<=1);
});
test('All languages contain matching keys and twelve handbook sections', () => {
  for(const lang of ['ca','es','en']) {
    assert.deepEqual(Object.keys(api.I18N[lang]).sort(),Object.keys(api.I18N.ca).sort());
    assert.equal((api.HANDBOOK[lang].match(/class="theory-section"/g)||[]).length,12);
  }
});
test('PR baseline, prevalence dependence, undefined no-case population and threshold invariance', () => {
  const neutral={meanH:50,stdH:10,meanD:50,stdD:10,direction:'higher',prevPct:1};
  near(api.computeAuprc(neutral),0.01,1e-12);
  near(api.computeAuprc({...neutral,prevPct:20}),0.2,1e-12);
  assert.equal(api.computeAuprc({...neutral,prevPct:0}),null);
  near(api.computeAuprc({...neutral,prevPct:100}),1,1e-12);
  const ai={...api.PRESETS.radiographyAI,direction:'higher',prevPct:1};
  // 1e-5 tolerance includes the existing Gaussian-tail approximation error.
  // Independent references: Python math.erfc + midpoint quadrature, 200,000 intervals.
  near(api.computeAuprc(ai),0.548303672253414,1e-5);
  near(api.computeAuprc({...ai,prevPct:20}),0.9118498262448719,1e-5);
  near(api.computeAuprc({...ai,cutoff:20}),api.computeAuprc({...ai,cutoff:80}),0);
  const points=api.buildPrPoints(ai);
  near(points.at(-1).recall,1,0);near(points.at(-1).precision,0.01,1e-15);
  for(let i=0;i<points.length;i++) {
    assert.ok(points[i].precision>=0 && points[i].precision<=1);
    if(i) assert.ok(points[i].recall>=points[i-1].recall);
  }
});
test('Logit-normal scores are bounded, invertible, normalized and preserve tail probabilities', () => {
  for(const x of [5,10,30,50,62,90,95]) {
    const score=api.scoreFromLatent(x);assert.ok(score>0 && score<1);
    near(api.latentFromScore(score),x,1e-12);
  }
  const n=100000,step=1/n;
  for(const [mean,sd] of [[30,12],[62,12]]) {
    let total=0,above=0;
    for(let i=0;i<n;i++) {const score=(i+0.5)*step,mass=api.scorePdf(score,mean,sd)*step;total+=mass;if(score>=0.5)above+=mass;}
    near(total,1,1e-8);near(above,api.normalSf(50,mean,sd),2e-7);
  }
  assert.equal(api.scorePdf(0,30,12),0);assert.equal(api.scorePdf(1,30,12),0);
});

test('Two 95% tests at 1% prevalence: all four paths and identical repeats', () => {
  const test = {sens:.95, spec:.95, fpr:.05, fnr:.05};
  const paths = api.sequenceRisks(.01,test,test);
  [361/460,.01,.01,1/35740].forEach((value,i) => near(paths[i],value,1e-14));
  const identical = api.sequenceRisks(.01,test,...api.COPY_FIRST);
  near(identical[0],95/590);
  near(identical[3],5/9410);
  assert.equal(identical[1],null);
  assert.equal(identical[2],null);
});
test('Second test uses the correct conditional branch and handles impossible outcomes', () => {
  const first = {sens:.8,spec:.9,fnr:.2,fpr:.1};
  const second = {sens:.75,spec:.6,fnr:.25,fpr:.4};
  const results = api.sequenceRisks(.2,first,second);
  // 200 cases, 800 controls. First +: 160 and 80. First −: 40 and 720.
  [120/152,40/88,30/318,10/442].forEach((value,i) => near(results[i],value,1e-14));
  const alwaysNegative = {sens:0,spec:1,fpr:0,fnr:1};
  const impossible = api.sequenceRisks(.2,first,alwaysNegative);
  assert.equal(impossible[0],null);
  assert.equal(impossible[2],null);
  near(impossible[1],160/240);
  near(impossible[3],40/760);
  const noFirstPositive = api.sequenceRisks(.2,alwaysNegative,second);
  assert.equal(noFirstPositive[0],null);
  assert.equal(noFirstPositive[1],null);
  const tiny = api.sequenceRisks(.5,{...first,sens:1,fpr:1e-25}, {sens:0,fpr:1,fnr:1,spec:0});
  assert.equal(tiny[0],0);
});

test('Sample identification, scenario 11 and quiz use the same synthetic population',()=>{
  const preset=api.PRESETS.sampleID;
  const assay=api.percentRates(preset.sensPct,preset.specPct);
  near(assay.sens,.999,1e-14);near(assay.spec,.999,1e-14);
  const x=api.sampleModel(preset.prev/100,assay,preset.errorPct/100);
  near(x.effective.sens,.9980519,1e-14); near(x.effective.spec,.9989501,1e-14);
  near(x.single.fpMillion,997.405,1e-9);
  near(x.shared.fpMillion,48.355,1e-9);
  near(x.independent.fpMillion,1.0471755095,1e-9);
  near(x.verified.fpMillion,.997405,1e-9);
  near(x.shared.risks[0],.9990309813430592,1e-14);
  near(x.independent.risks[0],.999978975092693,1e-14);
  for (const id of ['Q28','Q29','Q30']) {
    const q=api.QUIZ_BANK.find(q=>q.id===id);
    assert.equal(q.scenario,preset);assert.equal(q.sequenceMode,'sample');
  }
  for(const lang of Object.keys(api.I18N)) {
    const example=api.HANDBOOK[lang].split('id="sampleIdentity"')[1].split('id="sampleMath"')[0];
    for (const doi of ['10.1136/jclinpath-2011-200519','10.1200/JCO.2010.32.1646']) {
      assert.ok(example.includes('https://doi.org/'+doi));
    }
    assert.match(example,/hipotètic|hipotético|hypothetical/i);
    assert.ok(api.HANDBOOK[lang].includes('data-load-scenario="sampleID"'));
  }
});
test('Enumeration of joint sample status and assay outcomes matches all 12 posteriors',()=>{
  for (const [p,e,q] of [[.23,.035,.61],[.05,0,.2],[.6,1,1],[.21,1,0],[.5,.4,.5],[1,.5,.1],[0,.32,.6]]) {
    const rates=api.percentRates(82,94);
    const x=api.sampleModel(p,rates,e,q);
    for(const mode of ['shared','independent','verified']) {
      const weights=[[0,0,0,0],[0,0,0,0]];
      for(const d of [0,1]) {
        const sources=[[d,1-e],[1,e*q],[0,e*(1-q)]];
        for (const [a,pa] of sources) {
          const second=mode==='shared'?[[a,1]]:mode==='verified'?[[d,1]]:sources;
          for (const [b,pb] of second) {
            for(let i=0;i<4;i++) {
              const ar=a?[.82,.18]:[.06,.94], br=b?[.82,.18]:[.06,.94];
              weights[d][i]+=(d?p:1-p)*pa*pb*ar[Math.floor(i/2)]*br[i%2];
            }
          }
        }
      }
      for(let i=0;i<4;i++) near(x[mode].risks[i],weights[1][i]/(weights[1][i]+weights[0][i]),1e-13);
      near(x[mode].fpMillion,1e6*weights[0][0],1e-8);
    }
    const a=x.effective;
    assert.equal(a.vp+a.fp+a.vn+a.fn,1000);
    near(a.sens+a.fnr,1,1e-14);near(a.spec+a.fpr,1,1e-14);
    near(a.youden,(1-e)*(.82-.06),1e-14);
  }
});
test('Perfect assays retain specimen errors, verified repeats resolve them in the model',()=>{
  const perfect=api.percentRates(100,100);
  const x=api.sampleModel(.5,perfect,.1,.2);
  assert.equal(x.shared.risks[1],null);assert.equal(x.shared.risks[2],null);
  near(x.shared.fpMillion,10000,1e-10);near(x.independent.fpMillion,200,1e-10);
  assert.equal(x.verified.fpMillion,0);
  assert.deepEqual([...x.verified.risks],[1,0,1,0]);
  const y=api.sampleModel(.35,perfect,0);
  for(const mode of ['shared','independent','verified']) assert.deepEqual([...y[mode].risks],[1,null,null,0]);
  for(const bad of [NaN,-.1,1.01,Infinity]) assert.throws(()=>api.sampleModel(.2,perfect,bad));
});

test('Quiz demonstrations start at the values stated in their questions',()=>{
  const questions=new Map(api.QUIZ_BANK.map(q=>[q.id,q.scenario]));
  assert.equal(questions.size,api.QUIZ_BANK.length);
  assert.equal(questions.get('Q3').cutoff,40);
  for(const id of ['Q6','Q11']) assert.equal(questions.get(id).prev,5);
  for(const [id,p] of [['Q31',1],['Q32',10],['Q33',1]]) {
    const s=questions.get(id);
    assert.deepEqual({...s},{...api.PRESETS.radiographyAI,prev:p});
  }
});
test('Guide navigation and scenario buttons work in every language',()=>{
  const targets=Array.from(html.matchAll(/class="chapter-link[^"]*"[^>]*data-target="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(targets).size,12);
  for(const body of Object.values(api.HANDBOOK)){
    for(const id of targets) assert.equal(body.split('id="'+id+'"').length,2,id);
    const scenarios=new Set(Array.from(body.matchAll(/data-load-scenario="([^"]+)"/g),m=>m[1]));
    assert.deepEqual(scenarios,new Set(Object.keys(api.PRESETS)));
  }
});
test('Reference deltas use percentage points, integer counts and safe rounding',()=>{
  const comparison=vm.createContext({state:{lang:'ca'}});
  vm.runInContext(script.slice(script.indexOf('// A snapshot owns'),script.indexOf('const byId=id=>')),comparison);
  const delta=comparison.difference;
  assert.equal(delta(.9118,.4844),'+42,74 pp');
  assert.equal(delta(.1,.100001),'0,00 pp');
  assert.equal(delta(7,11,'count'),'-4');
  assert.equal(delta(.9901,.9900,'area'),'+0,0001');
  for(const value of [Infinity,NaN,null]) assert.equal(delta(1,value),'—');
});

console.log(`\n${passed} regression groups passed.`);
