'use strict';
const {clinics,origin,network,plan,nearest,optimize}=Relay;
const $=id=>document.getElementById(id);
const clock=t=>String(9+Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const point=v=>[72+93*(v%8)+(v%8>=4?25:0),64+80*Math.floor(v/8)];
let net,delay,order,best,greedy,route,focusLeg=-1,background;

function district(){
  let art='<rect width="820" height="535" fill="#e4e7dc"/>';
  // Build blocks, small courtyards and parks between intersections.
  for(let row=-1;row<=5;row++)for(let col=-1;col<=7;col++){
    if(col===3)continue;
    const x=72+93*col+(col>3?25:0),y=64+80*row;
    const park=(row*5+col+2)%6===0;
    art+=`<g transform="translate(${x} ${y})"><rect x="9" y="9" width="75" height="62" rx="8" fill="${park?'#b7d5a8':'#d8dbd0'}"/>`;
    for(let k=0;k<6;k++){
      const u=14+k%3*23,v=14+Math.floor(k/3)*27;
      if(park||((k+row-col)%7===0))
        art+=`<circle cx="${u+10}" cy="${v+10}" r="${5+k%4}" fill="#8cbb8a"/>`;
      else art+=`<rect x="${u}" y="${v}" width="${14+(k*3+row)%7}" height="${13+(k*2+col)%9}" rx="2" fill="#efeee6" stroke="#c7cfc3"/>`;
    }
    art+='</g>';
  }
  art+='<path d="M409 -5Q372 120 416 265T406 550" stroke="#9cd7e1" stroke-width="64" fill="none"/>';
  for(const e of net.edges){
    const [x,y]=point(e.a),[u,v]=point(e.b);
    art+=`<path d="M${x} ${y}L${u} ${v}" stroke="${e.slow?'#eed3a2':'#fffdf5'}" stroke-width="12" stroke-linecap="round"/>`;
    if(e.bridge){
      art+=`<text x="410" y="${y-22}" text-anchor="middle" font-size="15" font-weight="bold" fill="#305a60">${e.bridge.toUpperCase()}</text>`;
      if(e.closed)art+=`<g transform="translate(410 ${y})"><rect x="-50" y="-8" width="100" height="16" fill="#aa3720"/><path d="M-6 -6L6 6M6 -6L-6 6" stroke="white" stroke-width="4"/></g>`;
    }
  }
  return art;
}

function draw(){
  let art=background;
  const legs=[...route.steps,route.home];
  function path(leg,i){
    const line=leg.path.map(v=>point(v).join(',')).join(' ');
    const dash=i===6?'stroke-dasharray="10 8"':'';
    return `<polyline points="${line}" stroke="${i===6?'#613d95':'#0b6353'}" stroke-width="7" stroke-linejoin="round" fill="none" ${dash}/>`;
  }
  art+='<g opacity="'+(focusLeg===-1?1:.18)+'">'+legs.map(path).join('')+'</g>';
  if(focusLeg!==-1)art+=path(legs[focusLeg],focusLeg);
  const [dx,dy]=point(origin);
  art+=`<g transform="translate(${dx} ${dy})"><rect x="-41" y="-18" width="82" height="36" rx="10" fill="#152c37"/><text y="6" text-anchor="middle" fill="white" font-size="17" font-weight="bold">DEPOT</text></g>`;
  route.steps.forEach((s,i)=>{
    const [x,y]=point(s.at),width=s.name.length*11+16;
    art+=`<g transform="translate(${x} ${y})" text-anchor="middle" font-weight="bold">
      <rect x="${-width/2}" y="-53" width="${width}" height="28" fill="white" rx="6"/>
      <text y="-33" font-size="19" fill="#173e35">${s.name}</text>
      <circle r="20" fill="${s.over?'#b0391c':'#125442'}" stroke="${i===focusLeg?'#ecbd38':'white'}" stroke-width="4"/>
      <text y="7" fill="white" font-size="21">${i+1}</text></g>`;
  });
  $('map').innerHTML=art;
  $('map').setAttribute('aria-label',focusLeg<0?'From depot via '+route.steps.map(s=>s.name).join(', ')+' and back':legDescription());
  $('all').disabled=focusLeg<0;
  $('detail').textContent=focusLeg>=0?legDescription():
    'The solver checks all 720 orders. It prioritizes on-time deliveries, then minutes late, then earliest return.';
  document.querySelectorAll('.leg').forEach((b,i)=>b.setAttribute('aria-pressed',i===focusLeg));
}
function legDescription(){
  const s=route.steps[focusLeg];
  return (focusLeg?route.steps[focusLeg-1].name:'Depot')+' to '+s.name+' · '+s.time+' min drive · Arrival '+clock(s.arrival)+' · Deadline '+clock(s.due);
}
function display(mode){
  focusLeg=-1;
  route=plan(net,order,delay);
  $('mode').textContent=mode;
  $('metrics').innerHTML=[['On time',(6-route.missed)+' / 6'],['Total late',route.late+' min'],['Duration',(route.end-delay)+' min']].map(([label,v])=>`<div>${label}<strong>${v}</strong></div>`).join('');
  $('end').textContent=clock(route.end);
  $('stops').innerHTML=route.steps.map((s,i)=>{
    const arrow=(d,name)=>`<button data-move="${d}" aria-label="Move ${s.name} ${name}" ${i+d<0||i+d>5?'disabled':''}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="${d<0?'M2 11L8 5L14 11':'M2 5L8 11L14 5'}" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`;
    return `<div class="stop" data-index="${i}">
      <button class="leg ${s.over?'late':''}"><b>${i+1}</b><span>${s.name}<small>Due ${clock(s.due)}</small></span>
      <span>${clock(s.arrival)}<small>${s.over?s.over+' min late':'On time'}</small></span></button>
      <div class="arrows">${arrow(-1,'up')}${arrow(1,'down')}</div></div>`;
  }).join('');
  $('scores').innerHTML=[['Current',route],['Nearest first',greedy],['Optimized',best]].map(([name,p])=>
    `<tr><td>${name}</td><td>${6-p.missed} / 6</td><td>${p.late} min</td><td>${p.end-delay} min</td></tr>`).join('');
  const scenarios=Relay.crossings(order,$('traffic').value==='rush',delay);
  const names={none:'None',north:'North',central:'Central',south:'South'};
  $('crossings').innerHTML=scenarios.map(s=>
    `<tr><td><button data-closure="${s.closure}" aria-pressed="${s.closure===$('closure').value}">${names[s.closure]}</button></td><td>${s.onTime} / 6</td><td>${s.late}</td><td>${s.duration} min</td></tr>`).join('');
  const count=scenarios.slice(1).filter(s=>s.onTime<scenarios[0].onTime).length;
  $('impact').textContent='Compared with all bridges open, fewer deliveries arrive on time in '+count+' of 3 scenarios.';
  draw();
}
$('crossings').onclick=e=>{
  const closure=e.target.dataset.closure;
  if(!closure)return;
  $('closure').value=closure;
  load();
  $('crossings').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
};
function load(reset=false){
  net=network($('closure').value,$('traffic').value==='rush');
  background=district();
  delay=Number($('delay').value);
  greedy=plan(net,nearest(net),delay);
  best=optimize(net,delay);
  if(reset)order=greedy.order.slice();
  display(reset?'Nearest first':'Order kept');
}
$('stops').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const i=Number(button.closest('.stop').dataset.index);
  if(button.classList.contains('leg')){
    focusLeg=i===focusLeg?-1:i;draw();return;
  }
  const d=Number(button.dataset.move),j=i+d;
  [order[i],order[j]]=[order[j],order[i]];
  display('Custom');
  const row=$('stops').children[j];
  (row.querySelector('[data-move="'+d+'"]:enabled')||row.querySelector('.leg')).focus({preventScroll:true});
};
$('near').onclick=()=>{order=greedy.order.slice();display('Nearest first');};
$('solve').onclick=()=>{order=best.order.slice();display('Optimized');};
$('all').onclick=()=>{focusLeg=-1;draw();};
$('help').onclick=()=>$('guide').showModal();
const inputs=document.querySelectorAll('select');
inputs.forEach(el=>el.onchange=()=>load());
$('reset').onclick=()=>{inputs.forEach(el=>el.selectedIndex=0);load(true);};
load(true);
