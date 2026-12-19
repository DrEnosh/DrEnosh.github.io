const test=require('node:test'), assert=require('node:assert/strict');
const {models,reference,project,scanner,error}=require('./engine');
const disk=[[1,.5,.5,0,0,0]];
test('unit-density disk has a one-unit central chord and zero exterior',()=>{
  for(const row of project(disk,101,45)){
    assert.ok(Math.abs(row[50]-1)<1e-12);
    assert.equal(row[0],0);
    assert.equal(row[100],0);
  }
});
test('detector sum approximates integrated area at every angle',()=>{
  for(const row of project([[.7,.25,.46,.1,-.1,33]],512,45)){
    const integral=row.reduce((a,b)=>a+b,0)*2/row.length;
    assert.ok(Math.abs(integral-Math.PI*.25*.46*.7)<.001);
  }
});
test('full reconstruction survives rewind, repeat and intermediate frames',()=>{
  const rows=project(models.orbit,96,60);
  const run=scanner(rows,'ramp');
  const full=run(60).slice();
  run(10);run(30);
  assert.deepEqual(run(60),full);
  assert.throws(()=>run(61),RangeError);
});
test('dense views improve RMSE on each synthetic target',()=>{
  for(const model of Object.values(models)){
    const ref=reference(model,192);
    const rmse=(n,filter)=>error(ref,scanner(project(model,192,n),filter)(n));
    const dense=rmse(180,'ramp');
    assert.ok(dense<.1 && dense<rmse(12,'ramp') && dense<rmse(180,'plain'));
  }
});
test('noise is repeatable, changes the signal and can be smoothed',()=>{
  const a=project(disk,96,90,.035);
  assert.deepEqual(a,project(disk,96,90,.035));
  assert.notDeepEqual(a,project(disk,96,90));
  const ref=reference(disk,96);
  assert.ok(error(ref,scanner(a,'soft')(90))<error(ref,scanner(a,'ramp')(90)));
});

test('comparison preserves a noisy partial scan and matches each individual filter',()=>{
  const {compareFilters}=require('./engine');
  const rows=project(models.atlas,64,30,.012);
  const copy=rows.map(row=>row.slice());
  const ref=reference(models.atlas,64);
  for(const views of [1,13,30]){
    const results=compareFilters(rows,ref,views);
    assert.deepEqual(results.map(r=>r.mode),['ramp','soft','plain']);
    for(const r of results)assert.equal(r.rmse,error(ref,scanner(rows,r.mode)(views)));
  }
  assert.deepEqual(rows,copy);
});
