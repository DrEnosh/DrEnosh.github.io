'use strict';
const {dimensions,generate,evaluate,optimize,release}=Veil;
const $=id=>document.getElementById(id);
const visits=generate();
let result,selected;
const levels=()=>dimensions.map(d=>Number($(d.key).value));
const rule=()=>Number($('k').value);
const minimumTypes=()=>Number($('types').value);
const budget=()=>Number($('budget').value);
$('fields').innerHTML=dimensions.map(d=>`<div><label for="${d.key}">${d.name}</label><select id="${d.key}">${d.labels.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></div>`).join('');
function inspect(i){
  if(selected)selected.setAttribute('aria-pressed','false');
  selected=$('tiles').children[i];
  selected.setAttribute('aria-pressed','true');
  const g=result.classes[i];
  const tally={};
  for(const s of g.services)tally[s]=(tally[s]||0)+1;
  const split=Object.entries(tally).map(([s,n])=>s+' '+n).join(' · ');
  $('inspector').innerHTML=`<div class="row"><strong>${g.key}</strong><span>${g.hidden?'Withheld':'Released'} · ${g.size} visit${g.size===1?'':'s'}</span></div><p>${g.size<result.k?'Below minimum size · ':g.types<minimumTypes()?'Too few services · ':''}${split}</p>`;
}
function refresh(searched=false){
  result=evaluate(visits,levels(),rule(),minimumTypes());
  $('minimum').textContent='k = '+result.k;
  $('kept').textContent=result.retained;
  $('hidden').textContent=result.hidden;
  $('utility').textContent=(100*result.utility).toFixed(1)+'%';
  $('threshold').textContent='Minimum size '+result.k;
  $('title').textContent=result.classes.length+' groups';
  $('tiles').innerHTML=result.classes.map((g,i)=>{
    const uniform=!g.hidden&&new Set(g.services).size===1;
    const state=g.hidden?'Withheld':'Released';
    return `<button data-index="${i}" aria-pressed="false" aria-label="${g.key}, ${g.size} visit${g.size===1?'':'s'}, ${state}${uniform?', one service':''}" class="${g.hidden?'withheld':uniform?'uniform':''}">${g.size}</button>`;
  }).join('');
  $('tiles').scrollTop=0;
  inspect(0);
  $('uniform').textContent='¹ Released groups with just one service type ('+result.uniform+') can reveal that service even when the group meets the minimum size.';
  $('save').disabled=!result.retained;
  const percent=100*result.hidden/visits.length;
  $('status').textContent=searched?'Best utility across 80 settings. Withheld '+percent.toFixed(1)+'% of visits.':
    percent>budget()?'This selection exceeds the search limit. Find settings within the limit.':'Current settings meet the search limit. Try maximizing utility.';
}
function setPolicy(p){
  dimensions.forEach((d,i)=>$(d.key).value=p[i]);
}
function reset(){
  $('types').value=1;setPolicy([2,1,2]);$('k').value=5;$('budget').value=10;refresh();
}
$('best').onclick=()=>{setPolicy(optimize(visits,rule(),budget(),minimumTypes()).levels);refresh(true);};
$('tiles').onclick=e=>{if(e.target.dataset.index!==undefined)inspect(Number(e.target.dataset.index));};
$('reset').onclick=reset;
$('guide').onclick=()=>$('info').showModal();
$('k').oninput=()=>refresh();
for(const el of document.querySelectorAll('select'))el.onchange=()=>refresh();
$('save').onclick=()=>{
  const rows=[['age_band','zone_band','week_band','service'],...release(result)];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='veilgrid-k'+result.k+'-types'+minimumTypes()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
reset();
