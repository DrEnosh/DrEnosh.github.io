'use strict';
const $=id=>document.getElementById(id);
const {generate,traces,summarize,scenario}=PathWeave;
const log=generate();
const clock=m=>[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
const cap=()=>Number($('cap').value);
let visits,edges,key,report,examples,index;
function show(){
  const v=examples[index];
  $('which').textContent=v.id+' · '+v.site+' · '+(index+1)+' / '+examples.length;
  $('trace').innerHTML=v.events.map((e,i)=>{
    const gap=v.gaps[i],active=gap?.key===key;
    const step='<div class="step"><strong>'+e.step+'</strong><span>'+clock(e.start)+' – '+clock(e.end)+'</span></div>';
    return step+(gap?'<div class="wait '+(active?'active':'')+'">'+gap.wait+
      (active?' → '+Math.min(cap(),gap.wait):'')+' min wait</div>':'');
  }).join('');
  $('result').textContent='Visit length · '+v.duration+' → '+v.adjusted+' min ('+v.saved+' saved)';
}
function calculate(){
  report=scenario(visits,key,cap());
  $('limit').textContent=cap()+' min';
  $('before').textContent=report.before+' min';
  $('after').textContent=report.after+' min';
  $('affected').textContent=report.affected+' / '+visits.length;
  $('saved').textContent=report.saved.toLocaleString('en-US')+' min';
  for(const b of $('edges').children)b.setAttribute('aria-pressed',edges[b.dataset.i].key===key);
  examples=report.rows.filter(v=>v.gaps.some(g=>g.key===key)).sort((a,b)=>b.saved-a.saved||a.id.localeCompare(b.id));
  index=0;
  $('focus').textContent=key+' · Largest savings first';
  show();
}
function refresh(){
  const type=$('type').value;
  visits=traces(log,$('site').value).filter(v=>type==='all'||v.repeat===(type==='repeat'));
  edges=summarize(visits);
  key=edges[0].key;
  $('edges').innerHTML=edges.map((e,i)=>'<button data-i="'+i+'"><span class="line">'+e.key+'<strong>'+e.total+' min</strong></span>'+
    '<i style="width:'+100*e.total/edges[0].total+'%"></i>'+e.count+' handoffs · median '+e.median+' min</button>').join('');
  calculate();
}
$('edges').onclick=e=>{
  const b=e.target.closest('button');
  if(b){key=edges[b.dataset.i].key;calculate();}
};
$('prev').onclick=()=>{index=(index+examples.length-1)%examples.length;show();};
$('next').onclick=()=>{index=(index+1)%examples.length;show();};
$('site').onchange=$('type').onchange=refresh;
$('cap').oninput=calculate;
$('reset').onclick=()=>{$('site').selectedIndex=$('type').selectedIndex=0;$('cap').value=15;refresh();};
$('save').onclick=()=>{
  const rows=[['visit','clinic','steps','handoff','limit_min','original_min','adjusted_min','saved_min'],
    ...report.rows.map(v=>[v.id,v.site,v.events.map(e=>e.step).join(' > '),key,cap(),v.duration,v.adjusted,v.saved])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='pathweave.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
refresh();
