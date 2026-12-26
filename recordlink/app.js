'use strict';
const $=id=>document.getElementById(id);
const name=v=>({new:'New person',review:'Review'}[v]||v);
const fields=r=>[r.alias,r.birth||'Missing birth code',r.zone||'Missing zone'].join(' · ');
let index=0,edits={},truth=false,report;
function render(){
  const cut=+$('cut').value,margin=+$('margin').value;
  report=RecordLink.audit(cut,margin,edits);
  $('minimum').textContent=cut;$('lead').textContent=margin;
  $('metrics').innerHTML=[['Correct',report.correct],['Wrong',report.wrong],['Review',report.pending]]
    .map(([label,n])=>'<div>'+label+'<b>'+n+'</b></div>').join('');
  $('manual').textContent=Object.keys(edits).length+' manual choices. These stay fixed when rules change.';
  const r=report.rows[index];
  report.rows.forEach((row,i)=>{
    const b=$('queue').children[i];
    b.setAttribute('aria-pressed',i===index);
    b.textContent=row.id+(row.final==='review'?' ?':row.final===row.truth?' ✓':' ×');
    b.setAttribute('aria-label',row.id+' '+(row.final==='review'?'Review':row.final===row.truth?'Correct':'Wrong'));
  });
  $('visit').textContent='Visit '+r.id;
  $('input').textContent=fields(r);
  r.matches.slice(0,2).forEach((m,i)=>{
    const b=$('pairs').children[i];
    b.innerHTML='<span class="row"><strong>'+m.id+' · '+m.alias+'</strong><b>'+m.score+' / 100</b></span>'+
      '<span>'+m.birth+' · '+m.zone+'</span><i style="--score:'+m.score+'%"></i><span>Alias '+m.parts[0]+' · Birth '+m.parts[1]+' · Zone '+m.parts[2]+'</span>';
    b.setAttribute('aria-pressed',m.id===r.final);
  });
  $('new').setAttribute('aria-pressed',r.final==='new');
  $('next').disabled=!report.wrong;
  $('undo').disabled=!(r.id in edits);
  $('reveal').textContent=truth?'Hide truth':'Show truth';
  $('status').textContent='Rule · '+name(r.auto)+'  /  Current · '+name(r.final)+(truth?'  /  Truth · '+name(r.truth):'');
}
function choose(i){index=i;truth=false;render();}
function override(id){
  const key=report.rows[index].id;
  if(id)edits[key]=id;else delete edits[key];
  render();
}
RecordLink.incoming.forEach((r,i)=>{
  const b=document.createElement('button');b.onclick=()=>choose(i);$('queue').append(b);
});
for(const i of [0,1]){
  const b=document.createElement('button');
  b.onclick=()=>override(report.rows[index].matches[i].id);
  $('pairs').append(b);
}
$('cut').oninput=$('margin').oninput=render;
$('reveal').onclick=()=>{truth=!truth;render();};
$('new').onclick=()=>override('new');
$('undo').onclick=()=>override(null);
$('next').onclick=()=>{
  for(let d=1;d<=report.rows.length;d++){
    const i=(index+d)%report.rows.length,r=report.rows[i];
    if(r.final!=='review'&&r.final!==r.truth){choose(i);return;}
  }
};
$('reset').onclick=()=>{edits={};$('cut').value=80;$('margin').value=12;choose(0);};
$('save').onclick=()=>{
  const rows=[['visit','cutoff','margin','top','score','runner_up','second_score','rule','manual','final','truth'],
    ...report.rows.map(r=>[r.id,$('cut').value,$('margin').value,...r.matches.slice(0,2).flatMap(m=>[m.id,m.score]),r.auto,r.id in edits,r.final,r.truth])];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='recordlink.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
render();
