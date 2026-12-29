'use strict';
const $=id=>document.getElementById(id);
const {claims,compare}=CoverPath;
const fmt=n=>n.toLocaleString('en-US');
const num=id=>Number($(id).value);
let amounts,selected,plans;
function selectClaim(i){
  selected=i;
  $('amount').value=amounts[i];
  render();
}
function render(){
  const ded=num('ded'),share=num('share'),cap=num('cap');
  $('d').textContent=fmt(ded);$('s').textContent=share+'%';$('c').textContent=fmt(cap);
  plans=compare(amounts,ded,share,cap);
  const active=plans[$('period').value],max=Math.max(...amounts,1);
  $('totals').innerHTML=[['All claims',active.amount],['Member pays',active.member],['Plan pays',active.plan]]
    .map(([k,v])=>'<div>'+k+'<strong>'+fmt(v)+'</strong></div>').join('');
  active.rows.forEach((r,i)=>{
    const btn=$('ledger').children[i];
    const label=claims[i].month+' · '+claims[i].service;
    btn.setAttribute('aria-pressed',i===selected);
    btn.setAttribute('aria-label',label+', amount '+r.amount+', deductible '+r.upfront+
      ', member share '+r.coinsurance+', plan '+r.plan+(r.renewal?', new period':''));
    btn.innerHTML='<span class="line"><b>'+label+(r.renewal?' ↻':'')+'</b>'+fmt(r.amount)+'</span>'+
      '<span class="track">'+[r.upfront,r.coinsurance,r.plan].map(v=>'<i style="width:'+100*v/max+'%"></i>').join('')+'</span>';
  });
  const r=active.rows[selected],claim=claims[selected];
  $('title').textContent=claim.month+' · '+claim.service;
  $('a').textContent=fmt(r.amount);
  $('calc').innerHTML=[['Deductible left before',r.opening],['Applied to deductible',r.upfront],
    [share+'% of '+fmt(r.amount-r.upfront)+' before cap',r.raw],['Share after cap',r.coinsurance],
    ['Member pays',r.member],['Plan pays',r.plan],['Deductible left after',r.remaining],['Cap left after',r.room]]
    .map(([k,v])=>'<div class="line"><span>'+k+'</span><b>'+fmt(v)+'</b></div>').join('');
  $('reason').textContent=(r.renewal?'January resets both balances. ':'')+
    (r.raw>r.coinsurance?'The cap shifts '+fmt(r.raw-r.coinsurance)+' credits to the plan.':
    r.room===0?'The cap is met. Further claims in this period are fully covered.':
    r.remaining?'The deductible still has '+fmt(r.remaining)+' credits to go.':'The deductible is met for this period.');
  $('compare').textContent='With a January reset the member pays '+fmt(plans.january.member)+
    ' credits. One continuous period costs the member '+fmt(plans.continuous.member)+' credits. The reset changes the total by '+
    (plans.difference>0?'+':'')+fmt(plans.difference)+' credits. The ↻ symbol marks a fresh period.';
}
claims.forEach((_,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>selectClaim(i);
  $('ledger').append(b);
});
for(const id of ['ded','share','cap','period'])$(id).oninput=render;
$('amount').oninput=()=>{amounts[selected]=num('amount');render();};
function reset(){
  amounts=claims.map(c=>c.amount);
  for(const id of ['ded','share','cap'])$(id).value=$(id).defaultValue;
  $('period').value='january';
  selectClaim(3);
}
$('reset').onclick=reset;
$('save').onclick=()=>{
  const keys=Object.keys(plans.january.rows[0]);
  const csv=[['scenario','month','service','deductible','share_pct','cap',...keys]];
  for(const name of ['january','continuous'])plans[name].rows.forEach((r,i)=>
    csv.push([name,claims[i].month,claims[i].service,num('ded'),num('share'),num('cap'),...keys.map(k=>r[k])]));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='coverpath.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
reset();
