const test=require('node:test'), assert=require('node:assert/strict');
const {bookings,schedule,optimize}=require('./engine');
const ids=p=>p.rows.map(r=>r.id).join('');
test('hand checked original order totals',()=>{
  const p=schedule(bookings,10,.25);
  assert.deepEqual(p.rows.map(r=>r.start),[0,55,95,145,190,250]);
  assert.equal(p.finish,270);
  assert.equal(p.turnover,75);
  assert.equal(p.late,75);
  assert.equal(p.score,288.75);
});
test('weight trades later finish for less total lateness',()=>{
  const a=optimize(10,.25),b=optimize(10,1);
  assert.equal(a.checked,720);
  assert.equal(ids(a.best),'ACBEDF');
  assert.equal(a.best.finish,240);
  assert.equal(a.best.late,100);
  assert.equal(ids(b.best),'BACDEF');
  assert.equal(b.best.finish,260);
  assert.equal(b.best.late,70);
});
test('with no timing penalty the two kit changes lower bound is attainable',()=>{
  const {best}=optimize(20,0);
  assert.equal(best.score,195+5*5+2*20);
  assert.equal(best.changes,2);
});
test('pinned first consumes availability wait in both orders',()=>{
  const {best,baseline,checked}=optimize(10,2,'F');
  assert.equal(checked,120);
  for(const p of [best,baseline]){
    assert.equal(p.rows[0].id,'F');
    assert.equal(p.rows[0].wait,100);
    assert.equal(p.rows[0].setup,0);
  }
  assert.throws(()=>optimize(0,1,'G'),RangeError);
  assert.throws(()=>schedule(bookings,-1,0),RangeError);
});
test('plans preserve bookings, availability and non-overlap for every pin',()=>{
  for(const first of bookings)for(const cost of [0,10,25]){
    const {best,baseline}=optimize(cost,2,first.id);
    assert.ok(best.score<=baseline.score);
    assert.equal(ids(best).split('').sort().join(''),'ABCDEF');
    let time=0;
    for(const r of best.rows){
      assert.ok(r.start>=r.ready);
      assert.equal(r.start,time+r.setup+r.wait);
      time=r.finish;
    }
    assert.equal(time,195+best.turnover+best.idle);
  }
});
