'use strict';
const $=id=>document.getElementById(id);
const {bookings,optimize}=TurnPlan;
const clock=m=>String(8+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
for(const b of bookings)$('first').add(new Option('Booking '+b.id,b.id));
let selected='B',result;
function inspect(){
  const find=plan=>plan.rows.find(r=>r.id===selected);
  const a=find(result.baseline),b=find(result.best);
  $('detail').textContent=b.id+' · '+b.kit+' kit · '+b.duration+' min · '+clock(a.start)+' → '+clock(b.start)+
    ' · '+(b.delay?b.delay+' min late':'Within target');
  for(const btn of document.querySelectorAll('[data-id]'))
    btn.setAttribute('aria-pressed',btn.dataset.id===selected);
  for(const row of $('rows').children)row.classList.toggle('selected',row.firstChild.textContent===selected);
}
function segment(type,mins,horizon,job){
  if(!mins)return '';
  const width='width:'+100*mins/horizon+'%';
  if(!job)return '<span class="'+type+'" style="'+width+'" title="'+type+' '+mins+' min"></span>';
  return '<button class="'+job.kit+'" style="'+width+'" data-id="'+job.id+'" aria-label="Booking '+job.id+
    ' at '+clock(job.start)+'">'+job.id+'</button>';
}
function timeline(label,plan,horizon){
  const parts=plan.rows.map(r=>segment('Turnover',r.setup,horizon)+segment('Idle',r.wait,horizon)+
    segment(r.kit,r.duration,horizon,r)).join('');
  return '<h3>'+label+' · '+clock(plan.finish)+' finish</h3><div class="track">'+parts+
    '</div><div class="stats">'+plan.changes+' kit changes · '+plan.turnover+' min turnover · '+plan.idle+
    ' min idle · '+plan.late+' min late · Score '+plan.score+'</div>';
}
function delta(n){return n>0?'+'+n:String(n);}
function render(){
  const extra=+$('extra').value,weight=+$('weight').value;
  $('cost').textContent='+'+extra+' min';$('factor').textContent=weight+'×';
  result=optimize(extra,weight,$('first').value);
  const {baseline:a,best:b,checked}=result;
  $('checked').textContent=checked+' orders checked';
  const horizon=Math.max(a.finish,b.finish);
  $('plans').innerHTML=timeline('Original',a,horizon)+timeline('Best score',b,horizon);
  $('summary').textContent='Finish time '+delta(b.finish-a.finish)+' min · Total lateness '+delta(b.late-a.late)+' min';
  $('rows').innerHTML=bookings.map(j=>{
    const old=a.rows.find(r=>r.id===j.id),next=b.rows.find(r=>r.id===j.id);
    return '<tr><th><button data-id="'+j.id+'" class="'+j.kit+'">'+j.id+'</button></th>'+
      [clock(j.ready),clock(j.target),clock(old.start),clock(next.start),next.delay].map(x=>'<td>'+x+'</td>').join('')+'</tr>';
  }).join('');
  inspect();
}
document.addEventListener('click',e=>{
  if(e.target.dataset.id){selected=e.target.dataset.id;inspect();}
});
$('extra').oninput=$('weight').oninput=$('first').onchange=render;
$('reset').onclick=()=>{
  $('extra').value=10;$('weight').value=.25;$('first').value='';selected='B';render();
};
$('save').onclick=()=>{
  const csv=[['order','id','kit','ready','target','duration_min','turnover_min','idle_min','start','finish','late_min','kit_change_min','weight','fixed_first','score']];
  for(const name of ['baseline','best']){
    const plan=result[name];
    for(const r of plan.rows)csv.push([name,r.id,r.kit,clock(r.ready),clock(r.target),r.duration,r.setup,r.wait,
      clock(r.start),clock(r.finish),r.delay,$('extra').value,$('weight').value,$('first').value,plan.score]);
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='turnplan.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
render();
