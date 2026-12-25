'use strict';
const $=id=>document.getElementById(id);
const {run,defaults,optimize}=StockTide;
const fmt=n=>n.toLocaleString('en-US');
let result,day=1;
function settings(){
  return Object.fromEntries(Object.entries(defaults).map(([k,v])=>
    [k,typeof v==='number'?Number($(k).value):$(k).value]));
}
function set(plan){
  for(const k in plan)$(k).value=plan[k];
}
function inspect(d){
  day=d;
  for(const el of $('days').children)el.setAttribute('aria-pressed',Number(el.dataset.day)===day);
  const r=result.days[d-1];
  const incoming=r.delivery;
  const used=r.used.map(x=>x.units+' from '+x.id).join(', ')||'None';
  const lots=r.lots.map(l=>l.id+' × '+l.qty+' (last day '+l.last+')').join(', ')||'Empty';
  const row=(label,value)=>'<div class="line"><span>'+label+'</span><b>'+value+'</b></div>';
  $('detail').innerHTML='<h3>Day '+d+' · '+(r.need-r.missed)+' of '+r.need+' kits supplied</h3>'+
    row('Arrival',incoming?incoming.id+' × '+incoming.qty+' (last day '+incoming.last+')':'None')+
    row('Issued',used)+row('Losses',r.missed+' missed · '+r.waste+' expired')+
    row('On shelf',lots)+row('New order',r.order?r.order+' for day '+(d+settings().lead):'None')+
    row('In transit',r.transit+' kits');
}
function render(message){
  const plan=settings();
  result=run(plan);
  const {costs,worst}=StockTide.stress(plan);
  $('penalties').innerHTML=costs.map((cost,i)=>
    '<div class="row"><span>'+['Typical','Surge','Quiet'][i]+'</span><strong>'+
    fmt(cost)+(cost===worst?' · worst':'')+'</strong></div>').join('');
  $('delay').textContent=plan.lead+(plan.lead===1?' day':' days');
  $('level').textContent=plan.point+' kits';
  $('size').textContent=plan.batch+' kits';
  $('fill').textContent=(result.fill*100).toFixed(1)+'%';
  $('miss').textContent=result.missed;
  $('expired').textContent=result.expired;
  $('cost').textContent=fmt(result.cost);
  $('orders').textContent=result.orders+' orders';
  $('note').textContent=message||'Search both issue rules, reorder points and batch sizes. Demand and delivery time stay fixed.';
  $('days').innerHTML=result.days.map(r=>{
    const desc='Day '+r.day+', '+r.stock+' left, '+r.missed+' missed, '+r.waste+' expired, '+(r.delivery?.qty||0)+' received';
    return '<button data-day="'+r.day+'" aria-label="'+desc+'" title="'+desc+'"><span>'+r.day+
      '</span><b>'+r.stock+'</b><i>'+(r.missed?'●':'')+(r.waste?'<em>◆</em>':'')+
      (r.delivery?'<strong>↓</strong>':'')+'</i></button>';
  }).join('');
  inspect(day);
}
$('days').onclick=e=>{
  const btn=e.target.closest('button');
  if(btn)inspect(Number(btn.dataset.day));
};
for(const k in defaults)$(k).oninput=()=>render();
$('reset').onclick=()=>{day=1;set(defaults);render();};
$('robust').onclick=()=>{
  const plan=settings();
  const before=StockTide.stress(plan).worst;
  const best=optimize(plan,true);
  set(best.plan);
  render('Worst penalty across three months · '+fmt(before)+' → '+fmt(best.worst)+'. The calendar still shows the selected month.');
};
$('best').onclick=()=>{
  const best=optimize(settings());
  set(best.plan);
  render('Best of 510 policies. Penalty '+fmt(result.cost)+' → '+fmt(best.cost)+' points. This search uses the full simulated month.');
};
$('help').onclick=()=>$('info').showModal();
$('save').onclick=()=>{
  const values=settings();
  const rows=[[...Object.keys(values),'day','demand','received','issued','missed','expired','closing','ordered','in_transit'],
    ...result.days.map(r=>[...Object.values(values),r.day,r.need,r.delivery?.qty||0,r.need-r.missed,r.missed,r.waste,r.stock,r.order,r.transit])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='stocktide.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
set(defaults);render();
