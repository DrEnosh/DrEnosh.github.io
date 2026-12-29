'use strict';
const $=id=>document.getElementById(id);
const {examples,types,score}=SpanCheck;
const percent=x=>(100*x).toFixed(1)+'%';
let sample,words,pred,rows;
const phrase=([a,b])=>words.slice(a,b).join(' ');
const describe=s=>phrase(s)+' · '+types[s[2]];
function options(id,labels){
  $(id).replaceChildren(...labels.map((s,i)=>new Option(s,i)));
}
function sentence(id,spans){
  $(id).replaceChildren();
  words.forEach((word,i)=>{
    const span=spans.find(([a,b])=>a<=i&&i<b);
    const el=document.createElement(span?'mark':'span');
    el.textContent=word;
    if(span)el.title=types[span[2]];
    $(id).append(el,' ');
  });
}
function render(){
  const current=+$('pick').value,threshold=+$('limit').value/100;
  const result=score(sample.gold,pred,threshold,$('rule').value==='typed');
  $('pct').textContent=Math.round(threshold*100)+'%';
  $('stats').innerHTML=[['Pairs',result.hits+' / '+pred.length],['Precision',percent(result.precision)],
    ['Recall',percent(result.recall)],['F1',percent(result.f1)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
  sentence('preview',[pred[current]]);
  rows=[['example','min_overlap','rule','prediction','predicted_type','reference','reference_type','matched_iou','pred_first','pred_last','ref_first','ref_last']];
  const record=(p,g,v)=>rows.push([sample.name,threshold,$('rule').value,p?phrase(p):'',p?types[p[2]]:'',
    g?phrase(g):'',g?types[g[2]]:'',v,p?p[0]+1:'',p?p[1]:'',g?g[0]+1:'',g?g[1]:'']);
  pred.forEach((p,i)=>{
    const pair=result.pairs.find(r=>r.i===i),g=pair&&sample.gold[pair.j];
    const button=$('audit').children[i];
    button.setAttribute('aria-pressed',i===current);
    const title=document.createElement('strong'),detail=document.createElement('span');
    title.textContent='P'+(i+1)+'   '+describe(p);
    detail.textContent=g?'✓ '+percent(pair.iou)+' → '+describe(g):'× Unmatched prediction';
    detail.className=g?'hit':'miss';
    button.replaceChildren(title,detail);
    record(p,g,pair?.iou??'');
  });
  $('missed').textContent=result.missed.map(j=>describe(sample.gold[j])).join('  /  ')||'All references matched.';
  result.missed.forEach(j=>record(null,sample.gold[j],''));
}
function inspect(){
  const [start,end,type]=pred[+$('pick').value];
  $('start').value=start;$('end').value=end-1;$('type').value=type;render();
}
function load(){
  sample=examples[+$('example').value];
  pred=sample.pred.map(p=>p.slice());words=sample.text.split(' ');
  sentence('gold',sample.gold);
  for(const k of ['start','end'])options(k,words.map((word,i)=>(i+1)+' · '+word));
  options('pick',pred.map((_,i)=>'Prediction '+(i+1)));
  $('audit').replaceChildren(...pred.map((_,i)=>{
    const b=document.createElement('button');
    b.onclick=()=>{$('pick').value=i;inspect();};
    return b;
  }));
  inspect();
}
options('example',examples.map(e=>e.name));options('type',types);
$('example').onchange=load;$('pick').onchange=inspect;
$('rule').onchange=$('limit').oninput=render;
for(const key of ['start','end','type'])$(key).onchange=()=>{
  let a=+$('start').value,b=+$('end').value;
  if(a>b){if(key==='start')b=a;else a=b;}
  pred[+$('pick').value]=[a,b+1,+$('type').value];inspect();
};
$('undo').onclick=()=>{const i=+$('pick').value;pred[i]=sample.pred[i].slice();inspect();};
$('reset').onclick=()=>{$('example').value=0;$('limit').value=100;$('rule').value='typed';load();};
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='spancheck.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
load();
