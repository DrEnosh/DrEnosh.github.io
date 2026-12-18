'use strict';
const {batch,signals,keys,limit,analyze,suggest,compareReview}=Trace;
const $=id=>document.getElementById(id);
const money=value=>'₹'+value.toLocaleString('en-IN');
const percent=value=>Math.round(value*100)+'%';
let number=1,records,graph,selected,active,positions;
const enabled=()=>keys.filter(k=>$(k).checked);

function layout(full) {
  // Fixed slots for the eight multi-claim groups in the synthetic generator.
  // Compute once per batch so a disabled signal never moves a claim.
  const mobile=window.matchMedia('(max-width:550px)').matches;
  $('web').setAttribute('viewBox',mobile?'0 0 540 680':'0 0 800 480');
  const slots=mobile?[[270,340,107],[112,116,78],[430,116,76],[114,560,78],[420,560,75],
    [265,104,46],[278,558,49],[58,333,48]]:[[400,239,110],[126,128,82],[668,126,81],[128,358,81],
    [668,358,81],[399,56,36],[400,418,49],[223,245,45]];
  const singles=mobile?[[477,267],[480,378],[95,431],[400,434],[160,218],[271,648]]:[[46,242],[259,67],[267,406],[548,70],[540,417],[747,243]];
  const points=[];
  const sorted=full.components.slice().sort((a,b)=>b.length-a.length);
  sorted.forEach((group,i)=>{
    if(group.length===1){ points[group[0]]=singles[i-slots.length];return; }
    const [cx,cy,r]=slots[i];
    const members=group.slice().sort((a,b)=>full.order.indexOf(a)-full.order.indexOf(b));
    if(i===0) points[members.shift()]=[cx,cy];
    members.forEach((id,j)=>{
      const a=j*Math.PI*2/members.length+(i===7?Math.PI/2:i===6?0:i*.43-.35);
      points[id]=[cx+r*Math.cos(a),cy+r*Math.sin(a)];
    });
  });
  // Separate hit areas around neighboring clusters on compact screens.
  const width=mobile?540:800, height=mobile?680:480;
  for(let pass=0;pass<24;pass++) {
    points.forEach((a,i)=>{
      for(const b of points.slice(i+1)){
        const x=a[0]-b[0], y=a[1]-b[1], d=Math.hypot(x,y);
        if(d>=58)continue;
        const push=(58-d)/(2*d);
        a[0]+=push*x;a[1]+=push*y;b[0]-=push*x;b[1]-=push*y;
      }
    });
    for(const p of points){
      p[0]=Math.max(30,Math.min(width-30,p[0]));
      p[1]=Math.max(30,Math.min(height-30,p[1]));
    }
  }
  return points;
}

function drawMap() {
  const node=graph.nodes[active];
  let art='<defs><radialGradient id="glow"><stop stop-color="#ae82ff" stop-opacity=".38"/><stop offset="1" stop-color="#ae82ff" stop-opacity="0"/></radialGradient></defs>';
  const [cx,cy]=positions[active];
  art+='<circle cx="'+cx+'" cy="'+cy+'" r="110" fill="url(#glow)"/>';
  for(const {i,j,key} of graph.edges) {
    const [x,y]=positions[i], [a,b]=positions[j];
    const bend={receipt:.17,account:-.15,device:.06}[key];
    const control=[(x+a)/2+(b-y)*bend,(y+b)/2-(a-x)*bend];
    const selectedEdge=i===active||j===active;
    art+=`<path d="M${x},${y} Q${control.join(',')} ${a},${b}" stroke="${signals[key].color}" stroke-width="${selectedEdge?3.6:2}" opacity="${selectedEdge?1:.64}" fill="none"/>`;
  }
  graph.nodes.forEach((n,i)=>{
    const [x,y]=positions[i], focus=i===active;
    const color=n.score>=7?'#ff987d':n.score>=3?'#ba9dff':n.score?'#54dacc':'#747895';
    const fill=n.score>=7?'#733a39':n.score>=3?'#493771':n.score?'#1b514f':'#292d41';
    const radius=focus?22:window.innerWidth<=550?20:18;
    art+=`<g class="node" transform="translate(${x} ${y})" data-id="${i}" tabindex="0" role="button" aria-label="Inspect claim ${n.id}, ${n.score} points${selected.has(i)?', on review list':''}" aria-pressed="${focus}">
      <title>Claim ${n.id} · ${n.score} points · ${n.neighbors.size} linked</title>
      <circle r="26" fill="transparent"/>
      ${selected.has(i)?'<circle r="26" stroke="#ffd57c" stroke-width="2.5" fill="none"/>':''}
      <circle class="dot" r="${radius}" fill="${fill}" stroke="${focus?'white':color}" stroke-width="${focus?3:1.7}"/>
      <text y="5">${n.id}</text></g>`;
  });
  $('web').innerHTML=art;
  $('summary').textContent=graph.components.filter(c=>c.length>1).length+' groups · '+graph.edges.length+' matches';
}

function details(){
  const r=records[active],n=graph.nodes[active];
  $('claim').value=active;
  $('amount').textContent=money(r.amount);
  $('points').textContent=n.score+' / 8 pts';
  $('meta').textContent=r.provider+' · Day '+r.day+' · Claim #'+r.id;
  $('evidence').innerHTML=keys.map(key=>{
    const info=signals[key],matches=n.matches[key]||[],on=$(key).checked;
    return `<div class="signal ${on?'':'off'}" style="--c:${info.color}">
      <div class="row"><strong>${info.name} ${matches.length?'+'+info.weight:''}</strong><code>${r[key]}</code></div>
      <div class="peers">${matches.length?matches.map(i=>`<button data-inspect="${i}">#${records[i].id}</button>`).join(''):on?'No match':'Signal disabled'}</div></div>`;
  }).join('');
  $('links').textContent=n.neighbors.size;
  $('group').textContent=n.component.length+' claim'+(n.component.length===1?'':'s');
  $('add').disabled=!selected.has(active)&&selected.size>=limit;
  $('add').textContent=selected.has(active)?'Remove from review':selected.size>=limit?'Review list full':'+ Add to review';
}

function table(){
  const sorted=graph.order.slice();
  if($('sort').value==='value') sorted.sort((a,b)=>records[b].amount-records[a].amount);
  if($('sort').value==='id') sorted.sort((a,b)=>a-b);
  $('records').innerHTML=sorted.map(i=>{
    const r=records[i];
    return `<tr class="${i===active?'current':''}">
      <td><button data-inspect="${i}">#${r.id}</button></td>
      <td>${money(r.amount)}</td><td>${r.provider}</td>
      ${keys.map(k=>`<td style="color:${graph.nodes[i].matches[k]?signals[k].color:'inherit'}">${r[k]}</td>`).join('')}
      <td>${graph.nodes[i].score}</td>
      <td><button data-toggle="${i}" ${!selected.has(i)&&selected.size>=limit?'disabled':''}>${selected.has(i)?'Remove':'Add'}</button></td>
    </tr>`;
  }).join('');
}
function refresh(){
  drawMap();details();table();
  $('count').textContent=selected.size+' / '+limit;
  $('score').disabled=$('clear').disabled=!selected.size;
  $('suggest').disabled=!graph.edges.length;
  const picks=suggest(graph);
  $('suggest').textContent=picks.length?'Auto-pick '+picks.length:'No matches';
  $('queue').innerHTML=Array.from(selected,i=>`<button data-inspect="${i}">#${records[i].id}</button>`).join('')||
    '<span class="empty">Select a claim on the map or start with the highest scores.</span>';
}
function toggle(i){
  if(selected.has(i))selected.delete(i);
  else if(selected.size<limit)selected.add(i);
  refresh();
}
function load(){
  records=batch(number);
  keys.forEach(key=>$(key).checked=true);
  graph=analyze(records);
  selected=new Set();
  active=graph.order[0];
  positions=layout(graph);
  $('batch').textContent='SYNTHETIC BATCH / '+String(number).padStart(3,'0');
  $('claim').innerHTML=records.map((r,i)=>`<option value="${i}">Claim #${r.id}</option>`).join('');
  refresh();
}
function showResults(){
  const {reviewer,automatic,available}=compareReview(records,graph,selected);
  const {tp,fp,fn,precision,recall}=reviewer;
  const comparison=automatic ? `<section class="comparison" aria-label="Equal review budgets">
    <h3>Same review budget · ${selected.size} selected</h3>
    <table><thead><tr><th>List</th><th>Found</th><th>Precision</th><th>Recall</th></tr></thead>
    <tbody>${[['Yours',reviewer],['Auto',automatic]].map(([label,score])=>
      `<tr><th scope="row">${label}</th><td>${score.tp}</td><td>${percent(score.precision)}</td><td>${percent(score.recall)}</td></tr>`
    ).join('')}</tbody></table>
    <p>Auto uses the highest scores under the current signal settings.</p>
  </section>` : `<p>Only ${available} claims have a positive score with these signals. An equal-size comparison needs ${selected.size}.</p>`;
  const summary=`<div class="metrics"><div><strong>${percent(precision)}</strong>Precision</div><div><strong>${percent(recall)}</strong>Recall</div></div>
    <p>${tp} of ${tp+fn} planted claims found. Your list includes ${fp} ordinary claim${fp===1?'':'s'}. The review budget is ${limit}, so even a perfect shortlist misses at least one.</p>`;
  const exceptions=records.map((r,i)=>{
    if(r.positive===selected.has(i))return '';
    return `<div class="outcome"><b>#${r.id} · ${r.positive?'Missed':'False positive'}</b><p>${r.explanation}</p></div>`;
  }).join('');
  $('results').innerHTML=summary+comparison+exceptions+'<p>These labels were planted for practice. Shared tokens alone cannot establish fraud.</p>';
  $('report').showModal();
  $('report').scrollTop=0;
}
function download(){
  const csv=[['batch','synthetic_id','amount_inr','day','provider',...keys,'enabled_signals','points','direct_links','group_size','review']];
  graph.nodes.forEach((n,i)=>{
    const r=records[i];
    csv.push([number,'C'+r.id,r.amount,r.day,r.provider,...keys.map(k=>r[k]),enabled().join('|'),n.score,n.neighbors.size,n.component.length,selected.has(i)]);
  });
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='ringtrace-batch-'+number+'.csv';
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}

$('filters').innerHTML=keys.map(k=>`<label style="--c:${signals[k].color}"><input id="${k}" type="checkbox" checked>${signals[k].name}</label>`).join('');
$('filters').onchange=()=>{graph=analyze(records,enabled());refresh();};
$('claim').onchange=e=>{active=Number(e.target.value);refresh();};
$('web').onclick=e=>{
  const node=e.target.closest('[data-id]');
  if(node){active=Number(node.dataset.id);refresh();}
};
$('web').onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();active=Number(e.target.dataset.id);refresh();
    $('web').querySelector('[data-id="'+active+'"]').focus();
  }
};
document.addEventListener('click',e=>{
  const {inspect,toggle:index}=e.target.dataset;
  if(inspect!==undefined){
    const wasPeer=!!e.target.closest('#evidence');
    active=Number(inspect);
    refresh();
    if(!wasPeer)document.querySelector('.detail').scrollIntoView({block:'nearest'});
  }
  if(index!==undefined)toggle(Number(index));
});
$('add').onclick=()=>toggle(active);
$('sort').onchange=table;
$('clear').onclick=()=>{selected.clear();refresh();};
$('suggest').onclick=()=>{selected=new Set(suggest(graph));refresh();};
$('score').onclick=showResults;
$('next').onclick=()=>{number++;load();};
$('export').onclick=download;
$('guide').onclick=()=>$('info').showModal();
load();

window.matchMedia('(max-width:550px)').addEventListener('change',()=>{positions=layout(analyze(records));drawMap();});
