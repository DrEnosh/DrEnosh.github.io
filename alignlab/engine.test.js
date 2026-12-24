const test=require('node:test'),assert=require('node:assert/strict');
const {fit,apply,experiment}=require('./engine');
test('a quarter turn plus translation recovers unseen points',()=>{
  const t=fit([[0,0],[2,0],[0,3]],[[5,4],[5,6],[2,4]]);
  assert.ok(Math.abs(t.angle-Math.PI/2)<1e-10);
  assert.ok(Math.hypot(...apply([1,5],t).map((x,i)=>x-[0,5][i]))<1e-10);
});
test('omitting the displaced marker restores the target and isolates its residual',()=>{
  for(let i=0;i<6;i++)for(const angle of [-30,0,18,30]){
    const r=experiment(angle,i,24,i);
    assert.ok(r.rms<1e-9&&r.error<1e-9);
    assert.ok(Math.abs(r.residuals[i]-24)<1e-9);
  }
});
test('default outlier affects an independent target',()=>{
  assert.equal(experiment(18,1,24).error.toFixed(2),'4.71');
  assert.ok(experiment(18,1,0).error<1e-9);
});
test('reject mismatched and degenerate pairs',()=>{
  assert.throws(()=>fit([[1,1]],[]),RangeError);
  assert.throws(()=>fit([[1,1],[1,1]],[[0,0],[1,1]]),RangeError);
});
