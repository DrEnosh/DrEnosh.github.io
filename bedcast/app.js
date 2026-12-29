'use strict';
const $=id=>document.getElementById(id);
const num=id=>Number($(id).value);
const {fixed,run}=BedCast;
const beds=n=>n+(n===1?' bed':' beds');
const pct=p=>p>0&&p<.0005?'<0.05%':(p*100).toFixed(1)+'%';
let result;
function plot(){
  const svg=$('plot'),w=svg.clientWidth;
  const selected=num('inspect'),capacity=num('capacity');
  const step=(w-40)/result.p.length;
  const top=Math.ceil(Math.max(...result.p)*10)/10;
  const label=(x,y,t,anchor)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="11" fill="#bfd1e9">'+t+'</text>';
  let markup='';
  for(let i=0;i<=4;i++){
    const y=226-i*52;
    markup+=label(30,y+4,Math.round(top*100*i/4)+'%','end')+
      '<path d="M36 '+y+'H'+w+'" stroke="#324964"/>';
  }
  result.p.forEach((p,i)=>{
    const x=36+i*step,height=208*p/top,beds=fixed+i;
    markup+='<rect x="'+(x+1)+'" y="'+(226-height)+'" width="'+(step-2)+'" height="'+height+
      '" rx="2" fill="'+(beds>capacity?'#ffb178':'#6adbd1')+'"/>';
    if(beds===selected)markup+='<rect x="'+x+'" y="12" width="'+step+'" height="216" fill="#ffffff0d" stroke="white" stroke-dasharray="4 3"/>';
    if(i%(w<430?4:2)===0)markup+=label(x+step/2,245,beds,'middle');
  });
  svg.innerHTML=markup;
  $('beds').textContent=selected+' beds';
  $('detail').textContent=pct(result.p[selected-fixed])+' probability · '+(selected>capacity?beds(selected-capacity)+' short':beds(capacity-selected)+' spare');
}
function render(){
  const capacity=num('capacity');
  result=run(capacity,num('slow')/100,num('mix')/100,num('limit')/100);
  $('count').textContent=capacity;$('busy').textContent=num('mix')+'%';$('delay').textContent=num('slow')+'%';
  $('mean').textContent=result.mean.toFixed(2);
  $('risk').textContent=pct(result.overflow);
  $('short').textContent=result.shortfall.toFixed(2);
  $('ordinaryRisk').textContent=pct(result.ordinaryRisk);
  $('busyRisk').textContent=pct(result.busyRisk);
  $('busyShare').textContent=result.busyShare===null?'—':pct(result.busyShare);
  $('severity').textContent=result.severity===null?'—':result.severity.toFixed(2);
  $('explain').textContent=result.busyShare===null?
    'No shortages are possible at this capacity. Conditional results are undefined.':
    'Busy days make up '+num('mix')+'% of all days and '+pct(result.busyShare)+' of shortage days. The two scenario risks above apply even when testing a scenario with zero weight.';
  $('needed').textContent=result.needed+' beds';
  $('advice').textContent=capacity>=result.needed?'This setting meets the risk limit.':
    'Add '+beds(result.needed-capacity)+' to meet the model’s risk limit.';
  plot();
}
$('plot').onclick=e=>{
  const rect=$('plot').getBoundingClientRect();
  $('inspect').value=fixed+Math.floor((e.clientX-rect.left-36)*result.p.length/(rect.width-40));
  plot();
};
$('inspect').oninput=plot;
for(const k of ['capacity','slow','mix','limit'])$(k).oninput=render;
$('apply').onclick=()=>{$('capacity').value=result.needed;render();};
$('reset').onclick=()=>{
  for(const el of document.querySelectorAll('input'))el.value=el.defaultValue;
  $('limit').value=5;render();
};
$('save').onclick=()=>{
  const rows=[['beds','ordinary_probability','busy_probability','mixed_probability','capacity','slowdown_pct','busy_pct','risk_limit_pct','beds_short'],
    ...result.p.map((p,i)=>[i+fixed,result.normal[i],result.busy[i],p,num('capacity'),num('slow'),num('mix'),num('limit'),Math.max(0,i+fixed-num('capacity'))])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='bedcast.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
render();
new ResizeObserver(plot).observe($('plot'));
