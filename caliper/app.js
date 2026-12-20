'use strict';
const $=id=>document.getElementById(id);
const pct=x=>(x*100).toFixed(1)+'%';
const methods=['model','site','shift'];
const {cohort,evaluate,calibrate}=Caliper;
const train=cohort(34,3000);
const band=i=>10*i+'–'+(10*i+10)+'%';
let results;

function audit(keepBand=false){
  const data=cohort(281,2400,Number($('shift').value));
  const predict=calibrate(train,$('model').value);
  results=['All','North','South'].map(site=>{
    const rows=data.filter(r=>site==='All'||site===r.site);
    return {site,raw:evaluate(rows,r=>r.score),model:evaluate(rows,predict)};
  });
  const {model,raw}=current();
  $('size').textContent=model.n.toLocaleString('en-US')+' visits';
  $('ece').textContent=pct(model.ece);
  $('brier').textContent=model.brier.toFixed(3);
  $('before').textContent='Original scores · ECE '+pct(raw.ece)+' · Brier '+raw.brier.toFixed(3);
  const cap=Math.max(.4,...results.map(r=>r.model.ece));
  $('bars').innerHTML=results.map(r=>`<div class="${r===current()?'current':''}"><div class="row"><span>${r.site==='All'?'Both clinics':r.site}</span><b>${pct(r.model.ece)}</b></div><div class="track"><i style="width:${r.model.ece/cap*100}%"></i></div></div>`).join('');
  const [both,north,south]=results.map(r=>r.model.ece);
  $('note').textContent=both<Math.min(north,south) ?
    'Both clinics have larger errors than the pooled result suggests. Compare North and South to see where opposite errors cancel.' :
    'Switch between pooled and clinic-specific calibration. A smaller Brier score can coexist with a larger calibration error.';
  if(!keepBand) $('band').value=model.bins.reduce((a,b)=>a.n>=b.n?a:b).i;
  plot();
}
function current(){return results.find(r=>r.site===$('site').value);}
function plot(){
  const i=Number($('band').value),{model,raw}=current();
  const x=p=>65+480*p,y=p=>313-288*p;
  let svg=`<rect x="${x(i/10)}" y="25" width="48" height="288" fill="#eef0ff"/>`;
  for(let j=0;j<=5;j++){
    const a=x(j/5),b=y(j/5);
    svg+=`<path d="M65 ${b}H545M${a} 25V313" stroke="#dce1ee"/><text x="55" y="${b+5}" text-anchor="end">${20*j}%</text><text x="${a}" y="338" text-anchor="middle">${20*j}%</text>`;
  }
  svg+='<text x="65" y="16">Observed no-shows</text><text x="305" y="364" text-anchor="middle">Predicted probability</text><path d="M65 313L545 25" stroke="#7584a2" stroke-width="2" stroke-dasharray="6 6"/>';
  for(const [report,color] of [[raw,'#c15c28'],[model,'#354bda']]){
    const bins=report.bins.filter(b=>b.n);
    svg+=`<polyline points="${bins.map(b=>x(b.mean)+','+y(b.rate)).join(' ')}" stroke="${color}" stroke-width="2.6" fill="none"/>`;
    for(const b of bins){
      const r=report===raw?5:3+Math.sqrt(b.n/report.n)*20;
      svg+=`<circle cx="${x(b.mean)}" cy="${y(b.rate)}" r="${r}" fill="${color}" stroke="white" stroke-width="2"/>`;
    }
  }
  for(let j=0;j<10;j++)svg+=`<rect data-band="${j}" x="${x(j/10)}" y="25" width="48" height="288" fill="transparent" cursor="pointer"/>`;
  $('graph').innerHTML=svg;
  const b=model.bins[i];
  $('inspect').textContent=b.n ? `Selected model · ${b.n} appointments · ${pct(b.mean)} mean prediction · ${b.events} observed no-shows (${pct(b.rate)}). 95% Wilson interval for the observed rate · ${pct(b.lower)}–${pct(b.upper)}.` : 'No appointments fall in this band for the selected model.';
}
for(let i=0;i<10;i++)$('band').add(new Option(band(i),i));
for(const id of methods)$(id).onchange=()=>audit(true);
$('band').onchange=plot;
$('graph').onclick=e=>{if(e.target.hasAttribute('data-band')){$('band').value=e.target.dataset.band;plot();}};
$('guide').onclick=()=>$('info').showModal();
$('reset').onclick=()=>{methods.forEach(id=>$(id).selectedIndex=0);audit();};
$('save').onclick=()=>{
  const rows=[['method','shift','site','lower_bound','upper_bound','count','events','mean_prediction','observed_rate','overall_ece','overall_brier','observed_lower_95','observed_upper_95']];
  for(const r of results)for(const key of ['raw','model']){
    const report=r[key];
    for(const b of report.bins)rows.push([key==='raw'?'raw':$('model').value,$('shift').value,r.site,b.i/10,(b.i+1)/10,b.n,b.events,b.mean,b.rate,report.ece,report.brier,b.lower,b.upper]);
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='caliper-audit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
audit();
