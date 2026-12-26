'use strict';
const $=id=>document.getElementById(id);
const {n,field,compare,best}=MaskBench;
const ctx=$('image').getContext('2d');
const percent=v=>(v*100).toFixed(1)+'%';
let data;
function render(searched=false){
  const shift=+$('shift').value,tol=+$('tol').value,cut=+$('cut').value;
  data=field(shift,$('island').checked);
  const {target,scores,scan}=data;
  const raw=scores.map(v=>v>=cut/100);
  const mask=$('clean').checked?MaskBench.largest(raw,n):raw;
  $('removed').textContent=$('clean').checked?raw.filter((v,i)=>v&&!mask[i]).length+' pixels removed after thresholding.':'Showing all predicted regions.';
  const m=compare(target,mask,n,tol);
  $('t').textContent=cut+'%';
  $('x').textContent=shift+' px';
  $('r').textContent=tol+' px';
  $('dice').textContent=percent(m.dice);
  $('surface').textContent=percent(m.surface);
  $('gap').textContent=m.worst.toFixed(1)+' px';
  const frame=ctx.createImageData(n,n),mode=$('view').value;
  scan.forEach((g,i)=>{
    const v=scores[i],color=mode==='Scores'?[24+210*v,29+206*v,70+40*v]:
      mode==='Scan'||(!target[i]&&!mask[i])?[g,g,g]:!target[i]?[255,160,80]:!mask[i]?[252,100,159]:[56,218,192];
    frame.data.set([...color,255],4*i);
  });
  ctx.putImageData(frame,0,0);
  $('legend').innerHTML=mode==='Errors'?'<span>● Shared '+m.hit+'</span><span>● Extra '+m.extra+'</span><span>● Missed '+m.miss+'</span>':
    mode==='Scan'?'Unmarked synthetic slice':'Dark blue · low score to yellow · high score';
  $('image').setAttribute('aria-label',mode+' view. '+m.hit+' shared, '+m.extra+' extra and '+m.miss+' missed pixels.');
  $('tip').textContent=searched?'Best of 17 cutoffs on this slice. Try changing the shift and searching again.':'Toggle the distant patch. Compare the change in Dice with the change in worst gap.';
}
for(const el of document.querySelectorAll('input,select'))el.oninput=()=>render();
$('best').onclick=()=>{$('cut').value=best(data,$('clean').checked).t;render(true);};
$('reset').onclick=()=>{
  for(const el of document.querySelectorAll('input')){el.value=el.defaultValue;el.checked=el.defaultChecked;}
  $('view').selectedIndex=0;render();
};
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.href=$('image').toDataURL();a.download='maskbench-'+$('view').value+'.png';a.click();
};
render();
