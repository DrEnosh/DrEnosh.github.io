'use strict';
const {hz,seconds,generate,analyze}=Pulse;
const $=id=>document.getElementById(id);
const num=id=>Number($(id).value);
const names={basic:'Smoothing only',cancel:'Motion cancellation'};
let data,runs,errors,nextIndex=0,highlight=null;
function plot(){
  const el=$('plot'),width=el.clientWidth,height=el.clientHeight;
  const span=num('span'),start=num('start'),end=start+span;
  const first=Math.round(start*hz),last=Math.round(end*hz);
  const current=runs[$('method').value];
  const x=i=>12+(width-24)*(i-first)/(last-first);
  const lane=(height-24)/3;
  const y=(k,v)=>lane*(k+.59)-v*(lane*.33)/[3,1.5,3][k];
  const inside=i=>i>=first&&i<last;
  $('time').textContent=start.toFixed(1)+' – '+end.toFixed(1)+' s';
  $('start').setAttribute('aria-valuetext',$('time').textContent);
  let svg='';
  const step=span===24?6:span/4;
  for(let t=start;t<=end+.001;t+=step){
    const px=x(t*hz),label=Number(t.toFixed(1));
    svg+=`<path d="M${px} 0V${height-24}" stroke="#223044"/><text x="${px}" y="${height-6}" font-size="11" fill="#9db1c9" text-anchor="${t===start?'start':t>end-.001?'end':'middle'}">${label}s</text>`;
  }
  const tracks=[['Optical input',data.raw,'#adcaff'],['Motion reference',data.motion,'#b6a0ff'],['Processed signal',current.signal,'#88ecd3']];
  tracks.forEach(([label,values,color],k)=>{
    const points=values.slice(first,last).map((v,i)=>x(first+i).toFixed(2)+','+y(k,v).toFixed(2)).join(' ');
    svg+=`<path d="M0 ${lane*(k+1)}H${width} M10 ${y(k,0)}H${width-10}" stroke="#27354c"/>
      <polyline fill="none" points="${points}" stroke="${color}" stroke-width="1.65" stroke-linejoin="round"/>
      <text x="11" y="${k*lane+16}" font-size="12" fill="${color}">${label}</text>`;
  });
  svg+=`<path d="M10 ${y(2,num('threshold'))}H${width-10}" stroke="#b6a0ff" stroke-dasharray="5 4"/>`;
  for(const i of current.matched.filter(inside))svg+=`<circle cx="${x(i)}" cy="${y(2,current.signal[i])}" r="3.6" fill="#88ecd3" stroke="#09202c"/>`;
  for(const i of current.extra.filter(inside))svg+=`<rect x="${x(i)-4}" y="${y(2,current.signal[i])-4}" width="8" height="8" fill="#ffb579"/>`;
  for(const i of current.missed.filter(inside))svg+=`<path transform="translate(${x(i)},${lane*2.87})" d="M0 -5L5 0 0 5 -5 0Z" fill="none" stroke="#fb8ea9" stroke-width="2"/>`;
  if(highlight&&inside(highlight.i))svg+=`<path d="M${x(highlight.i)} 0V${height-24}" stroke="#fff" opacity=".7" stroke-dasharray="2 3"/>`;
  el.innerHTML=svg;
  const counts=['matched','extra','missed'].map(k=>current[k].filter(inside).length+' '+k).join(' · ');
  $('window').textContent=highlight ? highlight.name+' at '+(highlight.i/hz).toFixed(2)+' s · '+counts : 'In view · '+counts;
  el.setAttribute('aria-label','Three signal channels from '+start+' to '+end+' seconds. '+counts);
}
function update(){
  const method=$('method').value;
  data=generate(num('rate'),num('motion'));
  runs={};highlight=null;nextIndex=0;
  $('scores').innerHTML=Object.entries(names).map(([key,name])=>{
    const r=runs[key]=analyze(data,key,num('threshold'));
    return `<tr class="${key===method?'active':''}"><td>${name}</td><td>${r.matched.length}</td><td>${r.extra.length}</td><td>${r.missed.length}</td><td>${r.f1.toFixed(3)}</td></tr>`;
  }).join('');
  const current=runs[method];
  errors=[...current.extra.map(i=>({i,name:'Extra peak'})),...current.missed.map(i=>({i,name:'Missed beat'}))].sort((a,b)=>a.i-b.i);
  $('next').disabled=!errors.length;
  $('next').textContent=errors.length?'Next error':'No errors';
  $('bpm').textContent=num('rate')+' bpm';
  $('level').textContent=num('threshold').toFixed(2);
  $('strength').textContent=num('motion').toFixed(2)+'×';
  $('timing').textContent='Mean absolute timing error for matched beats · '+Object.entries(names).map(([key,name])=>{
    const value=runs[key].mae;
    return name+' '+(value===null?'—':value.toFixed(1)+' ms');
  }).join(' · ');
  $('total').textContent=data.beats.length+' reference beats · Matches allow ±100 ms · Scores use the full trace.';
  $('tip').textContent=method==='basic'?'Switch to motion cancellation and look for fewer orange markers between 6 and 12 seconds.':'Inspect 10.82 seconds. This disturbance has no motion counterpart, so cancellation can leave a false peak.';
  plot();
}
$('next').onclick=()=>{
  highlight=errors[nextIndex++%errors.length];
  $('start').value=Math.min(seconds-num('span'),Math.max(0,highlight.i/hz-num('span')/2)).toFixed(1);
  plot();
};
function resizeWindow(){
  $('start').max=seconds-num('span');
  $('start').disabled=num('span')===seconds;
  highlight=null;plot();
}
$('span').onchange=resizeWindow;
$('start').oninput=()=>{highlight=null;plot();};
for(const id of ['motion','rate','threshold','method'])$(id).oninput=update;
$('reset').onclick=()=>{
  $('method').value='basic';$('span').value=8;
  $('start').max=16;$('start').disabled=false;
  for(const input of document.querySelectorAll('input'))input.value=input.defaultValue;
  update();
};
$('help').onclick=()=>$('guide').showModal();
$('download').onclick=()=>{
  const rows=[['rate_bpm','movement','threshold','method','event','seconds','reference_seconds','offset_ms']];
  for(const [key,run] of Object.entries(runs)){
    for(const type of ['matched','extra','missed']){
      run[type].forEach((i,j)=>{
        const pair=type==='matched'?run.pairs[j]:null;
        const reference=pair?pair.reference/hz:type==='missed'?i/hz:'';
        rows.push([num('rate'),num('motion'),num('threshold'),key,type,i/hz,reference,pair?.offsetMs??'']);
      });
    }
  }
  const link=document.createElement('a');
  link.download='pulsepatch-events.csv';
  link.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
};
update();
new ResizeObserver(plot).observe($('plot'));
