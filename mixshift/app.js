'use strict';
const $=id=>document.getElementById(id);
const {book,compare}=MixShift;
const a=book(20,6,20),labels=['Outpatient','Inpatient'];
const pp=x=>(x>0?'+':'')+x.toFixed(2)+' pp';
const pct=x=>x.toFixed(2)+'%';
let b,r;
function render(){
  const share=+$('share').value,out=+$('out').value,inside=+$('in').value;
  b=book(share,out,inside);r=compare(a,b);
  $('s').textContent=share+'%';$('o').textContent=out+'%';$('i').textContent=inside+'%';
  $('delta').textContent=pp(r.change);
  $('books').innerHTML=[a,b].map((v,i)=>
    '<div class="row"><strong>Period '+(i?'B':'A')+'</strong><span>'+(v.rows[0].denied+v.rows[1].denied)+' denied · <b>'+pct(v.rate)+'</b></span></div>'+
    '<div class="bar">'+v.rows.map(x=>'<span style="width:'+x.weight+'%">'+(x.weight>=15?x.weight+'%':'')+'</span>').join('')+'</div>').join('');
  $('rates').innerHTML=b.rows.map((x,i)=>'<tr><th>'+labels[i]+'</th><td>'+a.rows[i].rate+'%</td><td>'+x.rate+'%</td><td>'+pp(x.rate-a.rows[i].rate)+'</td></tr>').join('');
  $('story').textContent=r.reversed?'Simpson’s paradox · Both category rates move in the opposite direction to the overall rate.':
    'Compare the overall change with each category. Move the inpatient share to isolate the effect of volume mix.';
  $('breakpoint').textContent=inside===out?'Identical rates make B independent of the mix.':r.crossing===null?'No mix can match A at these rates.':
    'B equals A at '+pct(r.crossing)+' inpatient share. The slider uses whole percentages.';
  const size=Math.max(1,Math.abs(r.mix),Math.abs(r.rate));
  $('effects').innerHTML=[['Claim mix',r.mix],['Denial rates',r.rate]].map(([label,v])=>
    '<div class="effect"><strong>'+label+'</strong><div class="track"><i style="left:'+(50+Math.min(0,v)*50/size)+'%;width:'+Math.abs(v)*50/size+'%;background:'+(v<0?'#197565':'#be502c')+'"></i></div><b>'+pp(v)+'</b></div>').join('');
  $('standard').textContent='At period A’s mix, period B would have a '+pct(r.standardized)+' denial rate ('+pp(r.standardized-a.rate)+' versus A).';
}
for(const el of document.querySelectorAll('input'))el.oninput=render;
$('match').onclick=()=>{$('share').value=20;render();};
$('reset').onclick=()=>{for(const el of document.querySelectorAll('input'))el.value=el.defaultValue;render();};
$('save').onclick=()=>{
  const rows=[['type','claims_a','denied_a','claims_b','denied_b','mix_pp','rate_pp'],
    ...labels.map((name,i)=>[name,a.rows[i].claims,a.rows[i].denied,b.rows[i].claims,b.rows[i].denied,r.parts[i].mix,r.parts[i].rate])];
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([rows.map(x=>x.join(',')).join('\r\n')],{type:'text/csv'}));
  link.download='mixshift.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
};
render();
