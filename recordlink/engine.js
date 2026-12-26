const RecordLink=(()=>{
  const registry=[
    ['Amber Fox','Y04-M03','Z1'],['Amber Fog','Y04-M03','Z2'],
    ['Indigo Owl','Y07-M01','Z3'],['Coral Finch','Y02-M05','Z2'],
    ['Mint Kite','Y08-M02','Z5'],['Mint Kite','Y09-M02','Z5'],
    ['Opal Bear','Y04-M06','Z4'],['Slate Jay','Y11-M03','Z3'],
    ['Lilac Yak','Y03-M10','Z1'],['Teal Hare','Y06-M11','Z2']
  ].map(([alias,birth,zone],i)=>({alias,birth,zone,id:'R'+(101+i)}));
  const incoming=[
    ['Amber Fo','Y04-M03','',0],['Indgio Owl','Y07-M01','Z3',2],
    ['Mint Kite','','Z5',5],['Coral-Finch','Y02-M05','Z2',3],
    ['Slate Jay','Y11-M03','Z3',null],['Opal Bare','Y04-M06','Z4',6],
    ['Mint Kite','Y09-M02','Z5',4],['LILAC YAK','Y03-M10','',8],
    ['Amber Fog','Y04-M03','Z2',1],['Pearl Bee','Y01-M12','Z4',null],
    ['Teel Hare','Y06-M11','Z3',9],['Slate J','Y11-M03','Z3',7]
  ].map(([alias,birth,zone,i],k)=>({alias,birth,zone,truth:i===null?'new':registry[i].id,id:'V'+(201+k)}));
  function similarity(a,b){
    const clean=s=>s.toLowerCase().replace(/[^a-z]/g,'');
    const x=clean(a),y=clean(b);
    if(!x||!y)return 0;
    let prev=Array.from({length:y.length+1},(_,j)=>j);
    for(let i=1;i<=x.length;i++){
      const row=[i];
      for(let j=1;j<=y.length;j++)row.push(Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(x[i-1]!==y[j-1])));
      prev=row;
    }
    return 1-prev[y.length]/Math.max(x.length,y.length);
  }
  function rank(record){
    return registry.map(r=>{
      const parts=[Math.round(55*similarity(record.alias,r.alias)),
        record.birth===r.birth?30:0,record.zone===r.zone?15:0];
      return {...r,parts,score:parts.reduce((a,b)=>a+b)};
    }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  }
  function decide(ranked,cut,margin){
    const gap=ranked[0].score-ranked[1].score;
    return ranked[0].score>=cut&&gap>0&&gap>=margin?ranked[0].id:'review';
  }
  function audit(cut,margin,edits={}){
    const rows=incoming.map(r=>{
      const matches=rank(r),auto=decide(matches,cut,margin);
      const final=edits[r.id]??auto;
      return {...r,matches,auto,final};
    });
    const done=rows.filter(r=>r.final!=='review');
    return {rows,pending:rows.length-done.length,correct:done.filter(r=>r.final===r.truth).length,
      wrong:done.filter(r=>r.final!==r.truth).length};
  }
  return {registry,incoming,similarity,rank,decide,audit};
})();
if(typeof module!=='undefined')module.exports=RecordLink;
