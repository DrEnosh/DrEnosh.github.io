const test=require('node:test'),assert=require('node:assert/strict');
const {requests,slots,fits,solve}=require('./engine');
test('first fit strands a long request, exact assignment fills every opening',()=>{
  const greedy=solve([],null,true),opt=solve();
  assert.equal(greedy.count,7);
  assert.equal(greedy.plan[3],-1);
  assert.equal(opt.plan[3],0);
  assert.deepEqual([opt.count,opt.wait,opt.used],[8,180,360]);
});
test('all combinations of closures respect capacity, time windows and uniqueness',()=>{
  for(let mask=0;mask<256;mask++){
    const closed=slots.flatMap((s,j)=>mask&(1<<j)?[j]:[]);
    const r=solve(closed);
    const booked=r.plan.filter(j=>j>=0);
    assert.equal(new Set(booked).size,booked.length);
    assert.equal(booked.length,r.count);
    assert.ok(r.count>=solve(closed,null,true).count);
    r.plan.forEach((j,i)=>{
      if(j>=0)assert.ok(!closed.includes(j)&&fits(requests[i],slots[j]));
    });
  }
});
test('locking reserves the slot before either algorithm assigns flexible requests',()=>{
  for(const greedy of [true,false]){
    const r=solve([],[3,0],greedy);
    assert.equal(r.plan[3],0);
    assert.equal(r.plan.filter(j=>j===0).length,1);
  }
  assert.throws(()=>solve([0],[3,0]),RangeError);
  assert.throws(()=>solve([],[3,1]),RangeError);
});
test('independent slot-first enumeration verifies all objective levels',()=>{
  for(const closed of [[],[0],[2,4,7]]){
    const taken=new Set();
    let max=0;
    // Weights exceed every possible sum of the lower-ranked objectives.
    function scan(j,total){
      if(j===8){max=Math.max(total,max);return;}
      scan(j+1,total);
      if(closed.includes(j))return;
      for(const r of requests){
        if(taken.has(r)||!fits(r,slots[j]))continue;
        taken.add(r);
        scan(j+1,total+1000000+r.wait*1000+r.minutes);
        taken.delete(r);
      }
    }
    scan(0,0);
    const r=solve(closed);
    assert.equal(r.count*1000000+r.wait*1000+r.used,max);
  }
});
