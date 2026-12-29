const test=require('node:test'),assert=require('node:assert/strict');
const {examples,overlap,score}=require('./engine');
test('overlap uses token positions with exclusive ends',()=>{
  assert.equal(overlap([0,3],[1,4]),.5);
  assert.equal(overlap([0,1],[1,3]),0);
  assert.throws(()=>score([[1,1]],[],1),RangeError);
});
test('a half match is credited exactly at the threshold',()=>{
  const {gold,pred}=examples[0];
  assert.equal(score(gold,pred,1).f1,1/3);
  assert.equal(score(gold,pred,.5).f1,1);
});
test('a duplicate cannot earn double credit and exact pairing wins ties',()=>{
  const {gold,pred}=examples[1];
  const r=score(gold,pred,.5);
  assert.equal(r.hits,2);
  assert.equal(r.sum,2);
  assert.deepEqual(r.missed,[1]);
  assert.equal(score(gold,pred,.5,false).f1,6/7);
});
test('global search reserves a competing reference for its only other match',()=>{
  const {gold,pred}=examples[2];
  const r=score(gold,pred,.4);
  assert.deepEqual(r.pairs.map(p=>p.j),[1,0,2]);
  assert.equal(r.recall,.75);
  assert.equal(score(gold,pred.slice().reverse(),.4).f1,r.f1);
});
test('empty sets distinguish undefined rates from errors',()=>{
  assert.equal(score([],[],1).f1,null);
  assert.equal(score([[0,1,0]],[],1).precision,null);
  assert.equal(score([],[[0,1,0]],1).f1,0);
});
