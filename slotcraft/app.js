'use strict';
const {slots,requests,solve,fits}=SlotCraft;
const $=id=>document.getElementById(id);
const time=h=>String(h).padStart(2,'0')+':00';
const closed=new Set();
let selected=0,pin=null,current;
$('list').innerHTML=requests.map(r=>'<tr><td>'+r.id+'</td><td>'+r.minutes+'</td><td>'+time(r.first)+'–'+time(r.last)+'</td><td>'+r.wait+' d</td></tr>').join('');
function inspect(j){
  selected=j;
  const s=slots[j],blocked=closed.has(j);
  for(const b of $('board').children)b.setAttribute('aria-pressed',Number(b.dataset.slot)===j);
  $('time').textContent=time(s.hour)+' · '+s.minutes+' min';
  $('capacity').textContent=blocked?'Closed to bookings':'Open for one request';
  $('close').textContent=blocked?'Reopen slot':'Close slot';
  $('choices').innerHTML=blocked?'':requests.map((r,i)=>{
    if(!fits(r,s))return '';
    const locked=pin&&pin[0]===i&&pin[1]===j;
    return '<button data-request="'+i+'" aria-pressed="'+Boolean(locked)+'"><strong>'+r.id+' · '+r.minutes+' min</strong><span>'+r.wait+' days waiting</span></button>';
  }).join('');
  $('clear').disabled=!pin;
}
function render(){
  const open=slots.length-closed.size;
  const best=solve([...closed],pin),first=solve([...closed],pin,true);
  current=$('mode').value==='best'?best:first;
  $('first').textContent=first.count+' / '+open;
  $('best').textContent=best.count+' / '+open;
  $('used').textContent=current.used+' min';
  $('wait').textContent=current.wait;
  $('board').innerHTML=slots.map((s,j)=>{
    const r=requests[current.plan.indexOf(j)];
    const status=closed.has(j)?'Closed':r?r.id:'Free';
    const locked=pin&&pin[1]===j;
    return '<button data-slot="'+j+'"><strong>'+time(s.hour)+'</strong><span class="bar" style="--usage:'+(r?100*r.minutes/s.minutes:0)+'%">'+status+(locked?' · Locked':'')+'</span><span>'+(r?r.minutes:0)+' / '+s.minutes+' min</span></button>';
  }).join('');
  const waiting=requests.filter((r,i)=>current.plan[i]===-1).map(r=>r.id);
  $('note').textContent=(pin?requests[pin[0]].id+' locked at '+time(slots[pin[1]].hour)+'. ':'')+'Still waiting · '+waiting.join(', ');
  inspect(selected);
}
$('board').onclick=e=>{
  const b=e.target.closest('button');
  if(b)inspect(Number(b.dataset.slot));
};
$('choices').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const i=Number(b.dataset.request);
  pin=[i,selected];render();
  $('choices').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('mode').onchange=render;
$('close').onclick=()=>{
  if(closed.has(selected))closed.delete(selected);
  else{
    closed.add(selected);
    if(pin&&pin[1]===selected)pin=null;
  }
  render();
};
$('clear').onclick=()=>{pin=null;render();$('close').focus();};
$('reset').onclick=()=>{closed.clear();selected=0;pin=null;$('mode').selectedIndex=0;render();};
$('save').onclick=()=>{
  const rows=[['method','request','minutes','wait_days','earliest','latest','assigned','locked'],
    ...requests.map((r,i)=>[ $('mode').value,r.id,r.minutes,r.wait,time(r.first),time(r.last),
      current.plan[i]<0?'waiting':time(slots[current.plan[i]].hour),pin?.[0]===i])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='slotcraft.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
render();
