'use strict';
const $ = id => document.getElementById(id);
const {models,reference,project,scanner,error} = Tomography;
const n=192;
let truth, rows, render, count, frame, showError=false, animation;
$('logo').innerHTML=Array.from({length:9},(_,i)=>
  `<ellipse cx="18" cy="18" rx="16" ry="5" fill="none" stroke="#234ae3" stroke-width="1.6" transform="rotate(${20*i} 18 18)"/>`).join('');
$('rays').innerHTML='<g id="beam">'+Array.from({length:15},(_,i)=>
  `<path d="M${16+12*i} -40v280" stroke="#ff8b58" stroke-width="${i===7?1.3:.6}" opacity="${i===7?1:.54}"/>`).join('')+'</g>';

function paint(canvas,data,height,palette) {
  if(canvas.width!==n || canvas.height!==height) {canvas.width=n;canvas.height=height;}
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(n,height);
  for(let i=0;i<data.length;i++) {
    const v=Math.min(1,Math.max(0,data[i]));
    const offset=4*i;
    const [r,g,b]=palette==='heat' ? [9+265*v,16+156*v*v,29+40*v] :
      palette==='sino' ? [7+235*v*v,18+213*v,38+208*Math.sqrt(v)] :
      [8+240*v,15+237*v,28+225*v];
    image.data[offset]=r;image.data[offset+1]=g;image.data[offset+2]=b;image.data[offset+3]=255;
  }
  ctx.putImageData(image,0,0);
}

function update(t) {
  if (t!==frame) $('match').textContent='Compare all three filters at view '+t+' of '+count+'.';
  frame=t;
  const pixels=render(t), deg=(t-1)*180/count;
  $('theta').textContent=Number(deg.toFixed(2))+'°';
  $('views').textContent=t+' views';
  $('time').value=t;
  $('progress').textContent=t+' / '+count;
  $('beam').setAttribute('transform','rotate('+deg+' 100 100)');
  $('line').style.top='calc('+100*t/count+'% - 2px)';
  $('shade').style.top=100*t/count+'%';
  $('rmse').textContent='RMSE '+error(truth,pixels).toFixed(3);
  $('diff').textContent=showError?'Show slice':'Show error';
  $('diff').setAttribute('aria-pressed',showError);
  $('result').setAttribute('aria-label',showError?'Absolute error map':'Reconstructed slice');
  paint($('result'),showError?pixels.map((v,i)=>Math.abs(v-truth[i])/.4):pixels,n,showError?'heat':'gray');
  if(!animation) $('play').textContent=t===count?'Replay scan':'Resume';
}

function pause() {
  cancelAnimationFrame(animation);
  animation=null;
  $('play').classList.remove('playing');
  $('play').textContent=frame===count?'Replay scan':'Resume';
}

function compute() {
  pause();
  const model=models[$('model').value], mode=$('mode').value, noise=Number($('noise').value);
  count=Number($('count').value);
  $('time').max=count;
  truth=reference(model,n);
  rows=project(model,n,count,noise);
  render=scanner(rows,mode);
  paint($('object'),truth,n,'gray');
  const sino=new Float64Array(n*count);
  rows.forEach((row,i)=>sino.set(row,i*n));
  paint($('sino'),sino,count,'sino');
  $('tip').textContent=mode==='plain'?'Switch to Ram-Lak to see which edges the unfiltered average blurred.':
    noise>0?'Compare the smoothed ramp with Ram-Lak. Watch the noise and fine detail change together.':
    count<=30?'Look for streaks between bright regions. Increase the projection count to 180 and compare the error.':
    'Drop the projection count to 12, then select Show error to see where the slice loses detail.';
  frame=null;
  update(count);
}
$('play').onclick=()=>{
  if(animation) return pause();
  if(frame===count) update(1);
  const start=performance.now(), first=frame;
  $('play').classList.add('playing');
  $('play').textContent='Pause';
  function advance(now) {
    const t=Math.min(count,first+Math.max(0,Math.floor((now-start)*count/6500)));
    if(t!==frame) update(t);
    if(t===count) pause();
    else animation=requestAnimationFrame(advance);
  }
  animation=requestAnimationFrame(advance);
};
$('time').oninput=e=>{pause();update(Number(e.target.value));};
$('diff').onclick=()=>{showError=!showError;update(frame);};
$('guide').onclick=()=>{pause();$('help').showModal();};
$('reset').onclick=()=>{
  for(const el of document.querySelectorAll('select')) el.selectedIndex=0;
  $('count').value='90';showError=false;compute();
};
$('save').onclick=()=>{
  pause();
  const sheet=document.createElement('canvas');
  sheet.width=1272;sheet.height=534;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#f6f6f0';ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.fillStyle='#12202c';ctx.font='bold 23px Arial';
  ctx.fillText('Rayloom  /  Synthetic CT experiment',30,38);
  ctx.font='18px Arial';
  const settings=['model','mode','noise'].map(id=>$(id).selectedOptions[0].text);
  ctx.fillText(settings[0]+'   ·   '+settings[1]+'   ·   Noise '+settings[2]+'   ·   '+frame+'/'+count+' views   ·   '+$('rmse').textContent+'   ·   No clinical use',30,512);
  ['Phantom','Full sinogram',showError?'Absolute error':'Reconstruction'].forEach((name,i)=>{
    ctx.fillText(name,30+i*414,80);
    ctx.drawImage($(['object','sino','result'][i]),30+i*414,92,384,384);
  });
  const link=document.createElement('a');
  link.download='rayloom-'+$('model').value+'-'+frame+'-of-'+count+'.png';
  link.href=sheet.toDataURL();link.click();
};
for(const el of document.querySelectorAll('select')) el.onchange=compute;
$('mode').onchange=()=>{
  pause();
  render=scanner(rows,$('mode').value);
  update(frame);
  $('tip').textContent='Switch filters at the same angle, then compare their errors.';
};
$('compare').onclick=()=>{
  pause();
  const scores=Tomography.compareFilters(rows,truth,frame);
  const labels={ramp:'Ram-Lak',soft:'Smoothed',plain:'Unfiltered'};
  $('match').textContent='RMSE at '+frame+'/'+count+' views · '+
    scores.map(s=>labels[s.mode]+' '+s.rmse.toFixed(3)).join(' · ');
};
compute();
