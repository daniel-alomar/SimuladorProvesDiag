// A snapshot owns its model, analytical metrics and areas. Editing never mutates it.
let reference=null, initialSnapshot=null;
function snapshot(m) {
  return {...m, prev:state.prevPct/100, cutoff:controlDisplay('cutoff',state.cutoff),
    family:state.family, preset:state.presetKey, area:prCacheArea, direction:state.direction};
}
function numberText(value,places=2) {
  return value.toLocaleString(state.lang,{minimumFractionDigits:places,maximumFractionDigits:places,useGrouping:false});
}
function difference(value,baseline,kind='prob') {
  if(!Number.isFinite(value)||!Number.isFinite(baseline))return '—';
  const scale=kind==='prob'?100:1;
  const digits=kind==='count'?0:kind==='prob'?2:4;
  const delta=Number(((value-baseline)*scale).toFixed(digits))||0;
  return (delta>0?'+':'')+numberText(delta,digits)+(kind==='prob'?' pp':'');
}
function renderComparison(m,t) {
  const now=snapshot(m);
  if(!initialSnapshot)initialSnapshot=now;
  const base=reference||initialSnapshot;
  const sameScale=base.family===now.family;
  const amount=difference(now.vpp,base.vpp);
  setDomText('quickDelta',(reference?t.refSaved:t.refStart)+' · '+formatProbability(base.vpp)+'   '+(Math.abs(now.vpp-base.vpp)<.00005?'':' · '+amount));
  setDomText('refKey',reference?(sameScale?t.refLegend:t.refOther):'');
  byId('clearRef').hidden=!reference;
  for(const [suffix,prop] of Object.entries({Sens:'sens',Spec:'spec',Prev:'prev',PPV:'vpp',Neg:'postNegative'})){
    setDomText('delta'+suffix,reference?difference(now[prop],base[prop]):'');
  }
  if(byId('comparePanel').hidden)return;
  setDomText('refDescription',t.refName+' · '+t.presetOptions[base.preset]+' · '+(base.direction==='higher'?t.dirHigher:t.dirLower));
  const rows=[
    ['cutoff',t.referenceCut,'score'],['prev',t.priorLabel],['sens',t.lblSensTitle],['spec',t.lblSpecTitle],
    ['vpp',t.posLabel],['postNegative',t.negLabel],['vpn',t.lblVPN],['accuracy',t.lblAccuracy],
    ...['VP','FP','FN','VN'].map(id=>[id.toLowerCase(),t['live'+id+'Label'],'count']),
    ['lrPlus',t.lblLRPlus,'ratio'],['lrMinus',t.lblLRMinus,'ratio'],['youden','Youden J','area'],['auc','AUROC','area'],['area','AUPRC','area']
  ];
  const fragment=document.createDocumentFragment();
  for(const [key,label,kind='prob'] of rows){
    const row=document.createElement('tr');
    const format=x=>x==null?'—':kind==='prob'?formatProbability(x):kind==='ratio'?formatRatio(x):numberText(x,kind==='count'?0:kind==='score'?3:4);
    const diff=key==='cutoff'&&!sameScale?'—':difference(now[key],base[key],kind);
    [label,format(base[key]),format(now[key]),diff].forEach((value,i)=>{
      const cell=document.createElement(i?'td':'th');
      if(!i)cell.scope='row';
      cell.textContent=value;row.append(cell);
    });
    fragment.append(row);
  }
  byId('comparisonRows').replaceChildren(fragment);
}
function referenceLine(ctx,x,top,bottom,dpr) {
  if(!reference||reference.family!==state.family||!Number.isFinite(x))return;
  ctx.save();ctx.strokeStyle='#e2e8f0';ctx.lineWidth=2*dpr;ctx.setLineDash([2*dpr,4*dpr]);
  ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.restore();
}
function referencePoint(ctx,x,y,dpr){
  ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=1.8*dpr;ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(x,y,8*dpr,0,Math.PI*2);ctx.stroke();ctx.restore();
}
