const test=require('node:test'),assert=require('node:assert/strict');
const {fixed,distribution,summarize,run,inputs}=require('./engine');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
test('distribution agrees with direct enumeration, including impossible and certain events',()=>{
  const qs=[0,.35,.5,1,.6,.85];
  const expected=Array(qs.length+1).fill(0);
  for(let mask=0;mask<2**qs.length;mask++){
    let mass=1,count=0;
    qs.forEach((q,i)=>{
      if(mask&(1<<i)){count++;mass*=q;}else mass*=1-q;
    });
    expected[count]+=mass;
  }
  distribution(qs).forEach((p,i)=>close(p,expected[i]));
  assert.throws(()=>distribution([1.01]),RangeError);
});
test('demand exactly at capacity fits and a tail equal to the limit is allowed',()=>{
  const r=summarize([.2,.75,.05],fixed+1,.05);
  close(r.overflow,.05);
  close(r.shortfall,.05);
  assert.equal(r.needed,fixed+1);
});
test('each target meets the bound and one fewer bed fails',()=>{
  for(const delay of [0,.2,.6])for(const mix of [0,.2,.5,1])for(const risk of [.01,.05,.1,.2]){
    const r=run(26,delay,mix,risk);
    close(r.p.reduce((a,b)=>a+b),1);
    assert.ok(summarize(r.p,r.needed,risk).overflow<=risk);
    assert.ok(summarize(r.p,r.needed-1,risk).overflow>risk);
    const mean=qs=>qs.reduce((a,b)=>a+b,fixed);
    close(r.mean,(1-mix)*mean(inputs(delay,0))+mix*mean(inputs(delay+.35,.45)));
  }
});
test('default mean below capacity can hide substantial shortage risk',()=>{
  const r=run(26,0,.2,.05);
  assert.equal(r.needed,29);
  assert.equal(r.mean.toFixed(2),'24.71');
  assert.equal(r.overflow.toFixed(3),'0.239');
  assert.equal(run(34,0,1,.05).shortfall,0);
});
