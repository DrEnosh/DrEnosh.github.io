const test=require('node:test'),assert=require('node:assert/strict');
const {n,field,compare,edge,best}=require('./engine');
test('diagonal displacement uses Euclidean distance and inclusive tolerance',()=>{
  const a=[1,0,0,0],b=[0,0,0,1];
  assert.equal(compare(a,b,2,1).surface,0);
  assert.equal(compare(a,b,2,Math.SQRT2).surface,1);
  assert.equal(compare(a,b,2,0).worst,Math.SQRT2);
});
test('edges exclude interior pixels and never wrap rows',()=>{
  const a=Array(9).fill(1);
  assert.equal(edge(a,3).length,8);
  assert.equal(compare(a,a,3,0).dice,1);
  assert.equal(compare(a,a.map(()=>0),3,2).worst,null);
});
test('isolated false positive disproportionately changes the maximum distance',()=>{
  const [a,b]=[false,true].map(flag=>{
    const f=field(3,flag);
    return compare(f.target,f.scores.map(x=>x>=.5),n,2);
  });
  assert.ok(b.worst>a.worst+15&&b.dice<a.dice&&a.dice-b.dice<.03);
});
test('search agrees with recomputing each mask',()=>{
  const f=field(-8,true),winner=best(f);
  for(let t=10;t<=90;t+=5){
    const m=compare(f.target,f.scores.map(x=>x>=t/100),n,2);
    assert.ok(m.dice<=winner.dice);
    if(t===winner.t)assert.equal(m.dice,winner.dice);
  }
});
