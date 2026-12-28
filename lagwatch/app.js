'use strict';
const $=id=>document.getElementById(id);
const num=id=>Number($(id).value);
const clock=i=>String(8+Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
const svg=$('plot');
let data,alerts;
function plot(){
  const {rows,truth,center,scale}=data;
  const w=svg.clientWidth;
  const x=i=>12+(w-24)*i/119;
  const y=v=>133-103*v/9;
  const z=v=>270-103*v/Math.max(10,num('h')+4);
  const line=(a,b,c,d,color,dash='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
  const label=(a,b,t,anchor='start')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" font-size="12" fill="#b9cce4">'+t+'</text>';
  let s='<rect x="12" width="'+(x(30)-12)+'" height="270" fill="#1e3047"/>';
  if(truth.some(r=>r.incident))s+='<rect x="'+x(60)+'" width="'+(x(100)-x(60))+'" height="270" fill="#204347"/>';
  for(const i of [0,30,60,90,119]){
    s+=line(x(i),25,x(i),270,'#345067')+label(x(i),290,clock(i),i===0?'start':i===119?'end':'middle');
  }
  const single=center+3*scale;
  s+=label(12,17,'Latency · seconds')+label(w-12,17,'Limit '+single.toFixed(2),'end')+
    label(12,155,'CUSUM')+label(w-12,155,'Limit '+num('h'),'end');
  s+=line(12,y(single),w-12,y(single),'#ffb471','5 4')+line(12,z(num('h')),w-12,z(num('h')),'#c6adff','5 4');
  for(const [key,scaleY,color] of [['seconds',y,'#62e5d1'],['sum',z,'#c6adff']]){
    s+='<polyline fill="none" stroke="'+color+'" stroke-width="1.8" points="'+rows.map(r=>x(r.i)+','+scaleY(r[key])).join(' ')+'"/>';
  }
  for(const r of rows){
    if(r.spike)s+='<circle cx="'+x(r.i)+'" cy="'+y(r.seconds)+'" r="4" fill="#ffb471"/>';
    if(r.signal)s+='<path transform="translate('+x(r.i)+' '+z(r.sum)+')" d="M0 -5L5 0 0 5 -5 0Z" fill="#d9c7ff"/>';
  }
  const r=rows[num('minute')];
  svg.innerHTML=s+line(x(r.i),25,x(r.i),270,'white','2 3');
  const state=r.i<30?'Baseline':truth[r.i].incident?'Incident':'Outside incident';
  $('time').textContent=clock(r.i);
  $('minute').setAttribute('aria-valuetext',clock(r.i));
  $('reading').textContent=state+' · '+r.seconds.toFixed(2)+' s · CUSUM '+r.sum.toFixed(2)+
    (r.spike?' · Single alert':'')+(r.signal?' · CUSUM alert':'');
}
function update(){
  data=LagWatch.run($('pattern').value,num('h'),num('k'));
  $('height').textContent=num('h');
  $('allow').textContent=num('k').toFixed(1);
  $('base').textContent='Baseline median '+data.center.toFixed(2)+' s · Scale '+data.scale.toFixed(2)+' s';
  $('hint').textContent='Try raising the allowance. A larger value removes more of each deviation before it can accumulate.';
  const batch=LagWatch.trials($('pattern').value,num('h'),num('k'));
  $('trials').innerHTML=[['Single',batch.spike],['CUSUM',batch.signal]].map(([name,r])=>{
    const delay=r.medianDelay===null?'—':r.medianDelay+' min';
    return '<tr><th>'+name+'</th><td>'+(r.detected??'—')+'</td><td>'+r.outside+'</td><td>'+delay+'</td></tr>';
  }).join('');
  alerts=[...new Set([...data.signal.alerts,...data.spike.alerts])].sort((a,b)=>a-b);
  $('next').disabled=!alerts.length;
  $('report').innerHTML=[['Single',data.spike],['CUSUM',data.signal]].map(([name,r])=>{
    const wait=r.delay===null?'No incident':r.delay===Infinity?'Missed':r.delay+' min';
    return '<tr><th>'+name+'</th><td>'+wait+'</td><td>'+r.outside+'</td><td>'+r.alerts.length+'</td></tr>';
  }).join('');
  plot();
}
$('next').onclick=()=>{$('minute').value=alerts.find(i=>i>num('minute'))??alerts[0];plot();};
svg.onclick=e=>{
  $('minute').value=Math.round(119*(e.clientX-svg.getBoundingClientRect().left-12)/(svg.clientWidth-24));
  plot();
};
$('minute').oninput=plot;
$('pattern').onchange=$('h').oninput=$('k').oninput=update;
$('reset').onclick=()=>{
  for(const el of document.querySelectorAll('input'))el.value=el.defaultValue;
  $('pattern').selectedIndex=0;update();
};
$('save').onclick=()=>{
  const rows=[['pattern','h','k','time','latency_seconds','incident','cusum','single_alert','cusum_alert'],
    ...data.rows.map(r=>[$('pattern').value,num('h'),num('k'),clock(r.i),r.seconds,data.truth[r.i].incident,r.sum,r.spike,r.signal])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='lagwatch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
update();
new ResizeObserver(plot).observe(svg);
