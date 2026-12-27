'use strict';
const $=id=>document.getElementById(id);
const {queries,benchmark,words,notes}=NoteScope;
const percent=n=>(100*n).toFixed(1)+'%';
const noteId=n=>'N'+String(n).padStart(2,'0');
let method='bm25',csv;
queries.forEach((q,i)=>$('query').add(new Option(q.text,i)));

function highlight(text,terms){
  const frag=document.createDocumentFragment();
  for(const chunk of text.split(/([a-z0-9]+)/i)){
    if(terms.includes(chunk.toLowerCase())){
      const mark=document.createElement('mark');
      mark.textContent=chunk;
      frag.append(mark);
    }else frag.append(chunk);
  }
  return frag;
}
function render(){
  const i=+$('query').value, q=queries[i], k=+$('k').value, b=+$('b').value/100;
  const methods={bm25:benchmark('bm25',b,k),count:benchmark('count',b,k)};
  const row=methods[method].rows[i],terms=words(q.text);
  $('weight').textContent=b.toFixed(2);
  $('goal').textContent=q.goal;
  $('summary').textContent=(q.ids.length-row.missed.length)+' of '+q.ids.length+' relevant notes found in the top '+k+'.';
  $('metrics').replaceChildren();
  csv=[['query','method','depth','b','recall','reciprocal_rank','retrieved_ids','missed_ids']];
  for(const [key,run] of Object.entries(methods)){
    $(key).setAttribute('aria-pressed',key===method);
    const el=document.createElement('div');
    el.className='metric';
    el.innerHTML='<b>'+$(key).textContent+'</b><span>Recall @'+k+'<strong>'+percent(run.recall)+'</strong></span><span>MRR @'+k+'<strong>'+run.mrr.toFixed(3)+'</strong></span>';
    $('metrics').append(el);
    run.rows.forEach((r,j)=>csv.push([queries[j].text,key,k,key==='bm25'?b:'',r.recall,r.rr,
      r.top.map(n=>noteId(n.id)).join(' '),r.missed.map(noteId).join(' ')]));
  }
  $('results').replaceChildren();
  row.top.forEach(({id,text,score,contributions},rank)=>{
    const hit=q.ids.includes(id);
    const el=document.createElement('article');
    el.innerHTML='<div><b>#'+(rank+1)+' · '+noteId(id)+'</b><span class="'+(hit?'hit':'miss')+'">'+(hit?'Relevant':'Off task')+'</span><b>'+score.toFixed(2)+'</b></div>';
    const p=document.createElement('p'), sub=document.createElement('code');
    p.append(highlight(text,terms));
    sub.textContent=contributions.map(c=>c.term+' ×'+c.hits+' → '+c.value.toFixed(2)).join('   /   ');
    el.append(p,sub);$('results').append(el);
  });
  $('missing').textContent=row.missed.length?'Missed at this depth':'All reference notes retrieved';
  $('misses').replaceChildren();
  for(const id of row.missed){
    const p=document.createElement('p');
    p.append(noteId(id)+' · ',highlight(notes[id-1],terms));
    $('misses').append(p);
  }
}
for(const key of ['bm25','count'])$(key).onclick=()=>{method=key;render();};
for(const key of ['b','k','query'])$(key).oninput=render;
$('reset').onclick=()=>{
  $('b').value=75;$('query').value=0;$('k').value=2;method='bm25';render();
};
$('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([csv.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
  link.download='notescope.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
};
render();
