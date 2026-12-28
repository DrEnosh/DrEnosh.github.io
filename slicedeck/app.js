'use strict';
const $=id=>document.getElementById(id);
const {axes,size,stack,reference,plane}=SliceDeck;
const names=['x','y','z'],buffer=document.createElement('canvas');
buffer.width=buffer.height=size;
const off=buffer.getContext('2d'),image=off.createImageData(size,size);
let volume;
function draw(index,point,linear){
  const canvas=$('p'+index),ctx=canvas.getContext('2d');
  const [u,v,fixed]=axes[index], result=plane(volume,index,point,linear);
  const error=$('mode').value==='error';
  const values=error?result.errors:result.pixels;
  values.forEach((value,i)=>{
    const j=i*4;
    image.data[j]=value;
    image.data[j+1]=error?value*.52:value;
    image.data[j+2]=error?value*.18:value;
    image.data[j+3]=255;
  });
  off.putImageData(image,0,0);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(buffer,0,0,388,388);
  const x=4*point[u]+2,y=4*point[v]+2;
  ctx.strokeStyle='#4cf6de';ctx.lineWidth=1.7;
  ctx.beginPath();
  ctx.moveTo(0,y);ctx.lineTo(x-6,y);ctx.moveTo(x+6,y);ctx.lineTo(388,y);
  ctx.moveTo(x,0);ctx.lineTo(x,y-6);ctx.moveTo(x,y+6);ctx.lineTo(x,388);
  ctx.stroke();
  $('l'+index).textContent=names[fixed].toUpperCase()+' '+result.level;
  $('m'+index).textContent=names[u].toUpperCase()+' × '+names[v].toUpperCase()+'   /   MAE '+result.mae.toFixed(2);
}
function render(){
  const point=names.map(n=>+$(n).value),linear=$('method').value==='linear';
  names.forEach((n,i)=>{$('v'+n).textContent=point[i];draw(i,point,linear);});
  const estimate=volume.sample(...point,linear),actual=reference(...point);
  $('probe').textContent=volume.count+' slices · At crosshair   /   Reference '+actual+'   /   Estimate '+estimate.toFixed(1)+'   /   Error '+Math.abs(actual-estimate).toFixed(1);
}
function reload(){volume=stack(+$('spacing').value);render();}
axes.forEach(([u,v],i)=>{
  $('p'+i).onclick=e=>{
    const rect=e.currentTarget.getBoundingClientRect();
    const pixel=f=>Math.max(0,Math.min(96,Math.floor(f*size)));
    $(names[u]).value=pixel((e.clientX-rect.left)/rect.width);
    $(names[v]).value=pixel((e.clientY-rect.top)/rect.height);
    render();
  };
});
$('spacing').onchange=reload;
$('method').onchange=$('mode').onchange=render;
for(const n of names)$(n).oninput=render;
$('bead').onclick=()=>{for(const n of names)$(n).value=$(n).defaultValue;render();};
$('reset').onclick=()=>{
  $('spacing').value=6;$('method').value='linear';$('mode').value='scan';
  for(const n of names)$(n).value=$(n).defaultValue;
  reload();
};
reload();
