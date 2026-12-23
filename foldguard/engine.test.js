const test=require('node:test'),assert=require('node:assert/strict');
const {generate,assign,evaluate,audit}=require('./engine');
test('both partitions hold out 48 visits per fold, grouped folds keep every patient intact',()=>{
  const data=generate(.15);
  for(const seed of [71,835,166])for(const grouped of [false,true]){
    const folds=assign(data,grouped,seed);
    for(let i=0;i<4;i++)assert.equal(folds.filter(f=>f===i).length,48);
    if(grouped)for(let i=0;i<192;i+=4)assert.equal(new Set(folds.slice(i,i+4)).size,1);
  }
});
test('perfect repeats give zero distance only for exposed patients',()=>{
  const r=audit(0,71);
  for(const mode of [r.visit,r.person])mode.predictions.forEach((p,i)=>{
    assert.notEqual(mode.folds[i],mode.folds[p.neighbor]);
    assert.equal(p.seen,p.distance===0);
    if(p.seen)assert.ok(p.correct);
  });
  assert.equal(r.person.seen,0);
});
test('nearest training example uses only features and resolves ties by row order',()=>{
  const rows=[0,1,5,3].map((x,p)=>({p,y:p%2,x:[x]}));
  const r=evaluate(rows,[0,0,1,0]);
  assert.equal(r.predictions[0].neighbor,2);
  assert.equal(r.predictions[2].neighbor,3);
  assert.equal(evaluate(rows,[0,0,0,1]).predictions[3].neighbor,1);
});
test('default example is reproducible and labels remain fixed across noise changes',()=>{
  const r=audit(.15,71);
  assert.equal(r.visit.accuracy,188/192);
  assert.equal(r.person.accuracy,.5);
  assert.deepEqual(r.rows.map(x=>x.y),generate(1.5).map(x=>x.y));
});
