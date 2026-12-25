const test=require('node:test'),assert=require('node:assert/strict');
const {presets,analyze,move,interval}=require('./engine');
test('same exact agreement can yield different kappa',()=>{
  for(const m of Object.values(presets))assert.equal(analyze(m).exact,.8);
  assert.equal(analyze(presets.balanced).kappa.toFixed(3),'0.699');
  assert.equal(analyze(presets.skewed).kappa.toFixed(3),'0.164');
});
test('uniform marginals with reversed extremes give negative agreement',()=>{
  const m=[[0,0,5],[0,0,0],[5,0,0]];
  assert.equal(analyze(m,'quadratic').kappa,-1);
  assert.equal(analyze([[5,0,0],[0,0,0],[0,0,0]]).kappa,null);
});
test('adjacent errors receive partial credit and swapping reviewers is symmetric',()=>{
  const m=presets.balanced;
  const transpose=m.map((_,i)=>m.map(r=>r[i]));
  assert.equal(analyze(m,'linear').observed,.89);
  assert.equal(analyze(m,'quadratic').observed,.935);
  for(const w of ['exact','linear','quadratic'])assert.equal(analyze(m,w).kappa,analyze(transpose,w).kappa);
});
test('editing preserves row totals and source, resampling is reproducible',()=>{
  const m=move(presets.balanced,0,1,0);
  assert.equal(analyze(m).exact,.81);
  assert.deepEqual(analyze(m).rows,analyze(presets.balanced).rows);
  assert.throws(()=>move(presets.skewed,2,2,0),RangeError);
  const r=interval(m,'linear');
  assert.deepEqual(r,interval(m,'linear'));
  assert.ok(r.low<r.high&&r.count===1000);
  assert.equal(interval([[2,0,0],[0,0,0],[0,0,0]],'exact').count,0);
});
