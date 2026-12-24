'use strict';
const $=id=>document.getElementById(id);
const packets=PairLens.packets(), flips=new Set();
const names={both:'Both correct',gain:'B fixed A’s error',loss:'B introduced an error',neither:'Both wrong'};
const label=missing=>missing?'Missing':'Complete';
let report,key='gain',index=0;
function show(){
  const rows=report.groups[key],r=rows[index];
  for(const k of Object.keys(names))$(k).setAttribute('aria-pressed',k===key);
  $('group').textContent=names[key]+' · '+r.type+' · '+r.id;
  $('index').textContent=(index+1)+' / '+rows.length;
  const line=(name,value)=>'<div class="row"><span>'+name+'</span><strong>'+value+'</strong></div>';
  $('case').innerHTML=line('Reference',label(r.reference))+
    line('A · '+r.a+'%',label(r.a>=Number($('cutoff').value)))+
    line('B · '+r.b+'%',label(r.b>=Number($('cutoff').value)));
  $('prev').disabled=$('next').disabled=rows.length<2;
  $('flip').textContent=flips.has(r.id)?'Restore label':'Flip reference';
  $('edits').textContent=flips.size+' of 96 labels changed. '+(flips.size?'Review follows the packet when its group changes.':'Try changing a label to test the effect of a review error.');
}
function costs(){
  const weight=Number($('weight').value);
  for(const model of ['a','b']){
    const r=PairLens.penalty(report.cases,model,Number($('cutoff').value),weight);
    const best=PairLens.bestCutoff(report.cases,model,weight);
    $('cost'+model).textContent='Model '+model.toUpperCase()+' · '+r.missed+' missed · '+r.falseAlarms+' false alarms · '+r.points+' points';
    $('use'+model).textContent='Apply '+best.cutoff+'% for '+model.toUpperCase()+' ('+best.points+' pts)';
    $('use'+model).onclick=()=>{$('cutoff').value=best.cutoff;update();};
  }
}
$('weight').onchange=costs;
function update(follow){
  const cutoff=Number($('cutoff').value);
  report=PairLens.audit(packets,$('source').value,cutoff,flips);
  costs();
  $('value').textContent=cutoff+'%';
  $('cutoff').setAttribute('aria-valuetext',cutoff+' percent');
  for(const k of ['a','b'])$(k).textContent=(100*report[k]).toFixed(1)+'%';
  $('delta').textContent=(report.delta>0?'+':'')+(report.delta*100).toFixed(1)+' pp';
  $('p').textContent=report.p<.001?'<0.001':report.p.toFixed(3);
  $('count').textContent=report.cases.length+' packets';
  for(const [k,rows] of Object.entries(report.groups)){
    $(k).querySelector('b').textContent=rows.length;
    $(k).disabled=!rows.length;
  }
  const n=report.groups.gain.length+report.groups.loss.length;
  const difference=report.groups.gain.length-report.groups.loss.length;
  const result=difference?'Model B gets '+Math.abs(difference)+(difference>0?' more':' fewer')+' correct than A.':'Both models get the same number right.';
  $('explain').textContent=n?'The test uses '+n+' disagreements. '+result+' Change is in percentage points (pp).':'No disagreements. The models made identical calls.';
  const item=report.cases.find(r=>r.id===follow);
  if(item)key=item.key;
  if(!report.groups[key].length)key=Object.keys(names).find(k=>report.groups[k].length);
  index=item?report.groups[key].indexOf(item):0;
  show();
}
for(const k of Object.keys(names))$(k).onclick=()=>{key=k;index=0;show();};
function step(d){
  const n=report.groups[key].length;
  index=(index+d+n)%n;
  show();
}
$('next').onclick=()=>step(1);
$('prev').onclick=()=>step(-1);
$('flip').onclick=()=>{
  const id=report.groups[key][index].id;
  if(flips.has(id))flips.delete(id);else flips.add(id);
  update(id);
};
$('source').onchange=$('cutoff').oninput=()=>update();
$('help').onclick=()=>$('info').showModal();
$('reset').onclick=()=>{
  $('weight').value=1;
  $('cutoff').value=50;$('source').value='All';flips.clear();key='gain';update();
};
$('save').onclick=()=>{
  const rows=[['packet','channel','cutoff_pct','a_pct','b_pct','original','reference','outcome'],
    ...report.cases.map(r=>[r.id,r.type,$('cutoff').value,r.a,r.b,label(r.missing),label(r.reference),r.key])];
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  link.download='pairlens.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
};
update();
