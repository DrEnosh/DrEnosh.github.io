'use strict';
const $=id=>document.getElementById(id);
const id=p=>'P'+String(p+1).padStart(2,'0');
let data,mode='visit',selected=0;
function inspect(p){
  selected=p;
  const {folds,predictions}=data[mode],test=Number($('fold').value)-1;
  for(const b of $('map').children)b.setAttribute('aria-pressed',Number(b.dataset.p)===p);
  const lines=[];
  for(let i=p*4;i<p*4+4;i++)if(folds[i]===test){
    const r=predictions[i],n=data.rows[r.neighbor];
    lines.push('<div>Visit '+data.rows[i].visit+' → '+id(n.p)+' / visit '+n.visit+' · '+(n.p===p?'Same patient':'Different patient')+
      ' · Distance '+r.distance.toFixed(3)+' · '+(r.correct?'Correct':'Wrong')+'</div>');
  }
  $('detail').innerHTML='<strong>'+id(p)+' · Label '+data.rows[4*p].y+'</strong>'+
    (lines.join('')||'<div>Training only in this fold. Choose a tile with a purple visit.</div>');
}
function display(){
  for(const k of ['visit','person']){
    const r=data[k],b=$(k);
    b.setAttribute('aria-pressed',k===mode);
    b.querySelector('b').textContent=(r.accuracy*100).toFixed(1)+'%';
    b.querySelector('i').style.setProperty('--pct',r.accuracy*100+'%');
    b.querySelector('span').textContent=r.seen+' / 192 test visits have a patient also in training';
  }
  const test=Number($('fold').value)-1,{folds}=data[mode];
  $('map').innerHTML=Array.from({length:48},(_,p)=>{
    const block=folds.slice(4*p,4*p+4);
    const visits=block.flatMap((v,i)=>v===test?[i+1]:[]);
    return '<button data-p="'+p+'" aria-label="'+id(p)+', test visits '+(visits.join(', ')||'none')+'">'+id(p)+
      '<span>'+block.map(v=>'<i class="'+(v===test?'test':'')+'"></i>').join('')+'</span></button>';
  }).join('');
  inspect(folds.slice(selected*4,selected*4+4).includes(test)?selected:Math.floor(folds.indexOf(test)/4));
}
function run(){
  const noise=Number($('noise').value)/100;
  $('value').textContent=noise.toFixed(2);
  data=FoldGuard.audit(noise,Number($('seed').value));
  const gap=100*(data.visit.accuracy-data.person.accuracy);
  $('gap').textContent='Visit minus patient accuracy · '+gap.toFixed(1)+' percentage points.';
  display();
}
$('map').onclick=e=>{const b=e.target.closest('button');if(b)inspect(Number(b.dataset.p));};
for(const k of ['visit','person'])$(k).onclick=()=>{mode=k;display();};
$('fold').onchange=display;
$('noise').oninput=$('seed').onchange=run;
$('reset').onclick=()=>{
  $('noise').value=15;$('seed').selectedIndex=$('fold').selectedIndex=0;
  selected=0;mode='visit';run();
};
$('save').onclick=()=>{
  const rows=[['split','seed','noise','patient','visit','test_fold','label','neighbor','neighbor_visit','prediction','patient_in_training']];
  for(const k of ['visit','person'])data[k].predictions.forEach((r,i)=>{
    const a=data.rows[i],b=data.rows[r.neighbor];
    rows.push([k,$('seed').value,$('value').textContent,id(a.p),a.visit,data[k].folds[i]+1,a.y,id(b.p),b.visit,b.y,r.seen]);
  });
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='foldguard.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
run();
