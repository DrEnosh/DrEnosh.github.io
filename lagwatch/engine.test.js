const test=require('node:test'),assert=require('node:assert/strict');
const {baseline,generate,detect,run}=require('./engine');
test('median and MAD tolerate a single extreme sample and use a floor for flat history',()=>{
  assert.deepEqual(baseline([1,2,3,4,1000]),{center:3,scale:1.4826});
  assert.deepEqual(baseline([4,4,4]),{center:4,scale:.1});
});
test('inclusive crossing resets the next sample and negative increments cannot build credit',()=>{
  const values=Array(30).fill(1).concat([0,1.5,1.5,1.5]);
  const {rows}=detect(values,8,1);
  assert.deepEqual(rows.slice(30).map(r=>r.sum),[0,4,8,4]);
  assert.deepEqual(rows.filter(r=>r.signal).map(r=>r.i),[32]);
  assert.throws(()=>detect([1,2],2,.5),RangeError);
});
test('the future cannot alter past alarms or baseline',()=>{
  const values=generate('step').map(x=>x.seconds);
  const a=detect(values.slice(0,80),7,.5);
  const b=detect(values,7,.5);
  assert.deepEqual(a.rows,b.rows.slice(0,80));
  assert.equal(a.center,b.center);
  assert.equal(a.scale,b.scale);
});
test('the independent spike is outside the incident and no incident differs from missed',()=>{
  const r=run('step',7,.5);
  assert.deepEqual(r.signal,{alerts:[71,84,95],outside:0,delay:11});
  assert.deepEqual(r.spike,{alerts:[45],outside:1,delay:Infinity});
  assert.equal(run('stable',7,.5).signal.delay,null);
  assert.equal(run('ramp',7,.5).signal.delay,24);
});
test('batch counts affected feeds once and excludes misses from delay',()=>{
  const {trials}=require('./engine');
  const batch=trials('step',7,.5);
  assert.deepEqual(batch.spike,{detected:84,medianDelay:3,outside:90});
  const feeds=Array.from({length:100},(_,i)=>run('step',7,.5,1001+i));
  const times=feeds.map(f=>f.signal.alerts.find(t=>t>=60&&t<100)).sort((a,b)=>a-b);
  assert.equal(batch.signal.medianDelay,(times[49]+times[50])/2-60);
  assert.equal(batch.signal.detected,100);
  assert.equal(batch.signal.outside,feeds.filter(f=>f.signal.alerts.some(t=>t<60||t>=100)).length);
});
test('batch distinguishes stable feeds from thresholds that miss every incident',()=>{
  const {trials}=require('./engine');
  assert.deepEqual(trials('stable',7,.5).signal,{detected:null,medianDelay:null,outside:35});
  assert.deepEqual(trials('step',1e6,.5).signal,{detected:0,medianDelay:null,outside:0});
});
