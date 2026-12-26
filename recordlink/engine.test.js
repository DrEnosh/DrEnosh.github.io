const test=require('node:test'),assert=require('node:assert/strict');
const {similarity,rank,decide,audit,incoming}=require('./engine');
test('normalization, insertion, substitution and missing alias',()=>{
  assert.equal(similarity('Mint-kite','MINT KITE'),1);
  assert.equal(similarity('cat','cats'),.75);
  assert.equal(similarity('four','foul'),.75);
  assert.equal(similarity('',''),0);
});
test('ties always require review, even with permissive rules',()=>{
  const candidates=rank(incoming[0]);
  assert.equal(candidates[0].score,78);
  assert.equal(decide(candidates,35,0),'review');
  assert.equal(decide([{score:80,id:'yes'},{score:68}],80,12),'yes');
});
test('truth cannot affect candidate ranking and missing fields earn nothing',()=>{
  for(const r of incoming)assert.deepEqual(rank(r),rank({...r,truth:'other'}));
  assert.deepEqual(rank(incoming[2])[0].parts,[55,0,15]);
});
test('a manual override repairs a collision without altering the rule',()=>{
  const a=audit(80,12),b=audit(80,12,{V205:'new'});
  assert.deepEqual([a.correct,a.wrong,a.pending],[6,2,4]);
  assert.equal(b.wrong,1);
  assert.equal(b.rows[4].auto,a.rows[4].auto);
  assert.equal(b.rows[4].matches[0].score,100);
});
