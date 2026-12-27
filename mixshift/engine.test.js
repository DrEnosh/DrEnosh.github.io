const test=require('node:test');
const assert=require('node:assert/strict');
const {book,compare}=require('./engine');
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-9, x+' vs '+y);
const a=book(20,6,20), b=book(70,4,16);

test('both categories improve while aggregate denials increase',()=>{
  const r=compare(a,b);
  assert.ok(r.reversed);
  close(a.rate,8.8); close(b.rate,12.4);
  close(r.mix,6.5); close(r.rate,-2.9); close(r.change,3.6);
  close(r.standardized,6.4); close(r.crossing,40);
});
test('effects reconcile and reverse sign across varied shares and rates',()=>{
  for(let w=0;w<=100;w+=5)for(let x=0;x<=40;x+=2){
    const alt=book(w,x,40-x);
    const f=compare(a,alt),g=compare(alt,a);
    close(f.mix+f.rate,alt.rate-a.rate);
    close(f.mix,-g.mix); close(f.rate,-g.rate);
    assert.equal(alt.rows.reduce((n,t)=>n+t.claims,0),10000);
  }
});
test('matching the baseline mix removes the mix effect',()=>{
  const f=compare(a,book(20,4,16));
  close(f.mix,0); close(f.rate,-2.4); assert.equal(f.reversed,false);
});
test('ties, unattainable targets and decreasing rates',()=>{
  assert.equal(compare(a,book(40,4,16)).reversed,false);
  assert.equal(compare(a,book(40,8,8)).crossing,null);
  assert.equal(compare(a,book(40,15,12)).crossing,null);
  close(compare(a,book(40,16,4)).crossing,60);
});
test('invalid percentages are rejected',()=>{
  for(const arg of [-1,100.1,NaN,0.4])assert.throws(()=>book(25,arg,4),RangeError);
});
