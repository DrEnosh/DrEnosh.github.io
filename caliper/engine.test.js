const test=require('node:test');
const assert=require('node:assert/strict');
const {cohort,calibrate,evaluate}=require('./engine');
const train=cohort(34,3000), audit=cohort(281,2400);
test('reproducible cohort and paired demand shift',()=>{
  const more=cohort(281,2400,.8);
  assert.deepEqual(audit,cohort(281,2400));
  assert.ok(more.every((r,i)=>r.site===audit[i].site&&r.score===audit[i].score&&r.y>=audit[i].y));
  assert.notEqual(train[0].score,audit[0].score);
});
test('exact bin boundaries, empty bins and weighted error',()=>{
  const rows=[{p:0,y:0},{p:1,y:1},{p:.2,y:1},{p:.21,y:0}];
  const a=evaluate(rows,r=>r.p);
  assert.equal(a.bins[9].mean,1);
  assert.equal(a.bins[2].n,2);
  assert.equal(a.bins[3].rate,null);
  assert.ok(Math.abs(a.ece-.59/4)<1e-10);
  assert.ok(Math.abs(a.brier-(.8**2+.21**2)/4)<1e-10);
  assert.throws(()=>evaluate([],()=>0));
  assert.throws(()=>evaluate(rows,()=>1.2));
});
test('held-out pooled result hides opposite errors',()=>{
  const predict=calibrate(train,'pooled');
  const all=evaluate(audit,predict);
  assert.equal(all.ece.toFixed(4),'0.0191');
  for(const site of ['North','South']){
    const group=audit.filter(r=>r.site===site);
    assert.ok(evaluate(group,predict).ece>all.ece);
    assert.ok(evaluate(group,calibrate(train,'local')).ece<evaluate(group,predict).ece);
  }
});
test('fitted predictions ignore audit labels',()=>{
  for(const m of ['pooled','raw','local']){
    const predict=calibrate(train,m);
    assert.ok(audit.every(r=>predict(r)===predict({...r,y:1-r.y})));
    assert.equal(evaluate(audit,predict).bins.reduce((n,b)=>n+b.n,0),2400);
  }
});

test('Wilson intervals handle sparse and empty bands and narrow with sample size',()=>{
  const {wilson}=require('./engine');
  assert.deepEqual(wilson(0,0),[null,null]);
  assert.equal(wilson(0,10)[0],0);
  assert.equal(wilson(10,10)[1],1);
  assert.equal(wilson(0,10)[1].toFixed(5),'0.27753');
  assert.ok(wilson(50,100)[0]>wilson(5,10)[0]);
  assert.throws(()=>wilson(3,2),RangeError);
  for(const b of evaluate(audit,r=>r.score).bins){
    if(b.n)assert.ok(b.lower<=b.rate&&b.rate<=b.upper);
    assert.deepEqual([b.lower,b.upper],wilson(b.events,b.n));
  }
});
