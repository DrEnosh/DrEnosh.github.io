'use strict';
const $=id=>document.getElementById(id);
const {months,run}=ClaimLag;
const fmt=x=>Math.round(x).toLocaleString('en-IN');
const money=x=>'₹'+fmt(x)+'k';
let result,shown=false,cohort=7;
function inspect(i){
  cohort=i;
  document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.i)===i));
  const row=result.rows[i],curve=result.projections[i];
  $('title').textContent=months[i]+' · Payment path';
  $('summary').textContent=money(row.at(-1))+' observed → '+money(curve[5])+' estimated final';
  $('path').innerHTML=result.links.map(({factor,pairs},j)=>{
    const known=j+1<row.length;
    return '<div><span>M'+j+' → M'+(j+1)+'</span><span>'+(known?'Actual':'× '+factor.toFixed(3)+' · '+pairs+' pair'+(pairs===1?'':'s'))+'</span><strong>'+fmt(curve[j+1])+'</strong></div>';
  }).join('');
  $('hint').textContent=shown?'Final paid for '+months[i]+' was '+money(result.full[i][5])+'.':'Select a month in the grid to trace its calculation. A pair is a row with both months observed.';
}
function historyTable(){
  $('history').hidden=!shown;
  $('headings').replaceChildren();
  $('runs').replaceChildren();
  if(!shown)return;
  const cut=Number($('cut').value);
  const metrics=ClaimLag.backtest($('pattern').value==='slow',cut);
  $('headings').innerHTML='<tr><th>Pairs</th>'+months.slice(5,cut).map(m=>'<th>'+m+'</th>').join('')+'<th>MAE</th></tr>';
  $('runs').innerHTML=metrics.map(r=>
    '<tr class="'+(r.window===Number($('window').value)?'chosen':'')+'"><th scope="row">'+
    (r.window===8?'All':r.window)+'</th>'+r.errors.map(e=>'<td>'+e.toFixed(1)+'</td>').join('')+
    '<td>'+r.mae.toFixed(1)+'</td></tr>').join('');
}
function render(){
  historyTable();
  result=run($('pattern').value==='slow',+$('cut').value,+$('window').value);
  const {paid,pending,ultimate,rows,projections,error}=result;
  $('paid').textContent=money(paid);
  $('pending').textContent=money(pending);
  $('check').innerHTML=shown?(Math.round(error)===0?'Within ₹500':error<0?'Underestimate':'Overestimate')+'<b>'+money(Math.abs(error))+'</b>':'Estimated total<b>'+money(ultimate)+'</b>';
  $('reveal').textContent=shown?'Hide outcome':'Reveal outcome';
  $('reveal').setAttribute('aria-pressed',shown);
  $('triangle').innerHTML='<div class="line"><span>Care</span>'+Array.from({length:6},(_,i)=>'<span>M'+i+'</span>').join('')+'</div>'+
    projections.map((curve,i)=>'<button data-i="'+i+'"><strong>'+months[i]+'</strong>'+
      curve.map((x,j)=>'<span class="'+(j<rows[i].length?'seen':'future')+'">'+fmt(x)+'</span>').join('')+'</button>').join('');
  inspect(Math.min(cohort,rows.length-1));
}
$('triangle').onclick=e=>{
  const button=e.target.closest('button');
  if(button)inspect(Number(button.dataset.i));
};
$('reveal').onclick=()=>{shown=!shown;render();};
for(const el of document.querySelectorAll('select'))el.onchange=()=>{shown=false;cohort=7;render();};
$('reset').onclick=()=>{
  for(const el of document.querySelectorAll('select'))el.selectedIndex=0;
  shown=false;cohort=7;render();
};
$('save').onclick=()=>{
  const rows=[['pattern','through','max_pairs','care','lag','status','cumulative_inr_thousands',...(shown?['actual_inr_thousands']:[])]];
  result.projections.forEach((curve,i)=>curve.forEach((x,j)=>{
    rows.push([$('pattern').value,months[result.rows.length-1],$('window').value,months[i],j,
      j<result.rows[i].length?'observed':'projected',x.toFixed(3),...(shown?[result.full[i][j]]:[])]);
  }));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='claimlag.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
render();
