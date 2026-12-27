const test=require('node:test'),assert=require('node:assert/strict');
const {run,estimate,generate}=require('./engine');
test('known geometric development recovers exact totals',()=>{
  const rows=Array.from({length:6},(_,i)=>[1,2,4,8,16,32].slice(0,6-i));
  const r=estimate(rows,6);
  assert.equal(r.ultimate,192);
  assert.equal(r.paid,63);
  assert.deepEqual(r.links.map(l=>l.pairs),[5,4,3,2,1]);
  assert.ok(r.links.every(l=>l.factor===2));
  assert.throws(()=>estimate(rows.slice(1),4),RangeError);
});
test('factor is ratio of sums on recent complete pairs',()=>{
  const rows=[[10,14,16,18,19,20],[20,30,35,40,42],[10,15,20,25],[10,20,30],[30,40],[70]];
  const r=estimate(rows,2);
  assert.equal(r.links[0].factor,60/40);
  assert.equal(r.links[1].factor,50/35);
  assert.equal(r.links[4].factor,20/19);
});
test('forecasts depend only on the visible triangle and preserve all observations',()=>{
  for(const cut of [6,7,8])for(const window of [2,4,8]){
    const r=run(true,cut,window);
    const rows=generate(true).slice(0,cut).map((a,i)=>a.filter((_,j)=>i+j<cut));
    const fit=estimate(rows,window);
    assert.deepEqual(r.rows,rows);
    assert.deepEqual(r.projections,fit.projections);
    rows.forEach((row,i)=>assert.deepEqual(fit.projections[i].slice(0,row.length),row));
    assert.ok(r.pending>=0);
  }
});
test('slower payments alter timing but preserve final amounts',()=>{
  const a=run(true,8,8),b=run(false,8,8);
  assert.equal(a.actual,b.actual);
  assert.equal(a.paid,6112);
  assert.equal(Math.round(a.pending),906);
  assert.ok(Math.abs(a.error)>Math.abs(b.error));
});

test('backtest rebuilds each historical triangle and averages absolute errors',()=>{
  const {backtest}=require('./engine');
  for(const slow of [true,false])for(const cut of [6,7,8]){
    const results=backtest(slow,cut);
    assert.deepEqual(results.map(r=>r.window),[8,4,2]);
    for(const {window,errors,mae} of results){
      assert.equal(errors.length,cut-5);
      let total=0;
      errors.forEach((e,i)=>{
        const r=run(slow,6+i,window);
        assert.equal(e,r.ultimate-r.actual);
        total+=Math.abs(e);
      });
      assert.equal(mae,total/errors.length);
    }
  }
  assert.throws(()=>backtest(false,5),RangeError);
});
