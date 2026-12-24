'use strict';
const $=id=>document.getElementById(id);
const {fixed,apply,target,experiment}=Align;
const labels='ABCDEF';
let omit=-1,result;
for(const [i,name] of [...labels].entries()){
  $('bad').add(new Option('Point '+name,i));
  const b=document.createElement('button');
  b.onclick=()=>{omit=omit===i?-1:i;render();};
  $('points').append(b);
}
function matrix(t){
  return 'translate('+t.dx+' '+t.dy+') rotate('+t.angle*180/Math.PI+')';
}
function outline(transform,color){
  return '<g transform="'+transform+'" stroke="'+color+'" fill="'+color+'" fill-opacity=".08">'+
    '<ellipse rx="93" ry="109"/><ellipse rx="85" ry="101"/>'+
    '<path d="M-10 -67 Q-70 -85 -70 -8 T-15 70 Q-42 8 -10 -67 M14 -65 Q69 -71 67 6 T17 76 Q36 12 14 -65Z"/>'+
    '<ellipse cx="-9" cy="30" rx="19" ry="24"/><ellipse cx="17" cy="-15" rx="15" ry="25"/></g>';
}
function cross([x,y],color){
  return '<path d="M'+(x-7)+' '+y+'h14 M'+x+' '+(y-7)+'v14" stroke="'+color+'" stroke-width="1.6"/>';
}
function render(){
  const bad=+$('bad').value,deg=+$('turn').value,d=+$('offset').value;
  result=experiment(deg,bad,d,omit);
  const {pose,transform,moving,residuals,error,rms}=result;
  const after=$('view').value==='after';
  const show=p=>after?apply(p,transform):p;
  const cyan='#58eadc',orange='#ffaf67';
  let svg=outline('',cyan)+outline((after?matrix(transform)+' ':'')+matrix(pose),orange);
  fixed.forEach(([x,y],i)=>{
    const [u,v]=show(moving[i]);
    svg+='<g opacity="'+(omit===i ? .45:1)+'"><line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="white" stroke-dasharray="2 2"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+cyan+'"/><circle cx="'+u+'" cy="'+v+'" r="5" stroke="'+orange+'" stroke-width="2" fill="none"/>'+
      '<text x="'+(x-11)+'" y="'+(y-7)+'" fill="white" font-size="10">'+labels[i]+'</text></g>';
    const button=$('points').children[i];
    button.textContent=labels[i]+' · '+residuals[i].toFixed(1);
    button.setAttribute('aria-pressed',omit===i);
  });
  $('slice').innerHTML=svg+cross(target,cyan)+cross(show(apply(target,pose)),orange);
  $('deg').textContent=deg+'°';$('dist').textContent=d+' px';
  $('rms').textContent=rms.toFixed(2)+' px';
  $('error').textContent=error.toFixed(2)+' px';
  $('angle').textContent=(transform.angle*180/Math.PI).toFixed(1)+'°';
  $('note').textContent=(omit<0?'All six points included.':'Point '+labels[omit]+' excluded.')+' Metrics show the fit even in the before view.';
}
for(const el of document.querySelectorAll('input,select'))el.oninput=render;
$('reset').onclick=()=>{
  $('bad').value=1;$('turn').value=18;$('offset').value=24;$('view').value='after';omit=-1;render();
};
$('save').onclick=()=>{
  const rows=[['point','included','fixed_x','fixed_y','moving_x','moving_y','fitted_x','fitted_y','residual_px'],
    ...fixed.map((p,i)=>[labels[i],i!==omit,...p,...result.moving[i],...apply(result.moving[i],result.transform),result.residuals[i]])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='alignlab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
$('reset').click();
