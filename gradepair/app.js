'use strict';
const $=id=>document.getElementById(id);
const names=['Poor','Fair','Good'];
const {presets,analyze,move,interval}=GradePair;
let m,i,j,historyStack=[];
const pct=x=>(100*x).toFixed(1)+'%';
function select(a,b){
  i=a;j=b;
  for(const cell of $('matrix').querySelectorAll('button'))
    cell.setAttribute('aria-pressed',Number(cell.dataset.index)===3*i+j);
  $('choice').textContent='A '+names[i]+' · B '+names[j]+' · '+m[i][j]+' scans';
  [...$('dest').children].forEach((button,k)=>button.disabled=k===j||!m[i][j]);
}
names.forEach((name,k)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{
    historyStack.push({m,i,j});
    m=move(m,i,j,k);
    if(!m[i][j])j=k;
    render();
  };
  $('dest').append(button);
});
function render(){
  const r=analyze(m,$('mode').value);
  $('matrix').innerHTML=['A / B',...names,'Total'].map(x=>'<span>'+x+'</span>').join('')+
    m.map((row,a)=>'<strong>'+names[a]+'</strong>'+row.map((x,b)=>
      '<button data-index="'+(a*3+b)+'" aria-label="A '+names[a]+', B '+names[b]+', '+x+' scans" style="--shade:'+
      (.08+.65*Math.sqrt(x/r.n))+';--rgb:'+(a===b?'66,179,155':'252,164,98')+'">'+x+'</button>').join('')+
      '<span>'+r.rows[a]+'</span>').join('')+['Total',...r.cols,r.n].map(x=>'<span>'+x+'</span>').join('');
  $('kappa').textContent=r.kappa===null?'Undefined':r.kappa.toFixed(3);
  $('scale').firstElementChild.style.left=r.kappa===null?'50%':(r.kappa+1)*50+'%';
  $('scale').firstElementChild.hidden=r.kappa===null;
  $('scores').innerHTML=[['Exact matches',r.exact],['Observed agreement',r.observed],['Expected by chance',r.expected]]
    .map(([label,v])=>'<div class="row">'+label+'<strong>'+pct(v)+'</strong></div>').join('');
  $('ci').textContent='Resample the 100 pairs to explore uncertainty.';
  $('undo').disabled=!historyStack.length;
  select(i,j);
}
$('matrix').onclick=e=>{
  if(e.target.dataset.index===undefined)return;
  const index=Number(e.target.dataset.index);
  select(Math.floor(index/3),index%3);
};
$('undo').onclick=()=>{({m,i,j}=historyStack.pop());render();};
$('sample').onclick=()=>{
  const r=interval(m,$('mode').value);
  $('ci').textContent=(r.count?'95% interval · '+r.low.toFixed(3)+' to '+r.high.toFixed(3):'Undefined interval')+
    ' · '+r.count+' of 1,000 draws defined';
};
function load(){
  m=presets[$('preset').value];historyStack=[];i=0;j=1;render();
}
$('preset').onchange=load;
$('mode').onchange=render;
$('reset').onclick=()=>{$('preset').selectedIndex=$('mode').selectedIndex=0;load();};
$('save').onclick=()=>{
  const rows=[['reviewer_a','reviewer_b','count','penalty'],...m.flatMap((row,a)=>row.map((x,b)=>[names[a],names[b],x,$('mode').value]))];
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  link.download='gradepair.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
};
load();
