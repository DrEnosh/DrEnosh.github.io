const test=require('node:test'),assert=require('node:assert/strict');
const {claims,settle,compare}=require('./engine');
const amounts=claims.map(c=>c.amount);
test('a claim can cross the deductible and then share the remainder',()=>{
  const r=settle([350,1050],1000,20,2500,2).rows[1];
  assert.equal(r.upfront,650);
  assert.equal(r.coinsurance,80);
  assert.equal(r.plan,320);
  assert.equal(r.remaining,0);
});
test('cap limits the current claim and leaves subsequent claims fully covered',()=>{
  const p=compare(amounts,1000,20,2500);
  assert.equal(p.continuous.member,2500);
  assert.equal(p.continuous.rows[3].raw,600);
  assert.equal(p.continuous.rows[3].coinsurance,460);
  assert.equal(p.continuous.rows[4].member,0);
  assert.equal(p.january.rows[4].upfront,700);
  assert.equal(p.january.rows[4].before,0);
  assert.equal(p.january.member,3880);
  assert.equal(p.difference,1380);
});
test('half credits round up per claim and zero amounts preserve balances',()=>{
  const p=settle([1,0,1],0,50,2,3);
  assert.deepEqual(p.rows.map(r=>r.spent),[1,1,2]);
  assert.equal(p.member,2);
});
test('all payments reconcile across extreme rules and renewal points',()=>{
  for(const d of [0,1000,2000])for(const cap of [2000,6000])for(const pct of [0,25,100]){
    for(let reset=0;reset<=6;reset++){
      const p=settle(amounts,d,pct,cap,reset);
      assert.equal(p.member+p.plan,p.amount);
      let running=0;
      p.rows.forEach((r,i)=>{
        if(i===reset)running=0;
        running+=r.member;
        assert.equal(running,r.spent);
        assert.equal(r.room,cap-running);
        assert.ok(r.room>=0&&r.remaining>=0&&r.plan>=0&&r.member>=0);
        assert.equal(r.upfront+r.coinsurance+r.plan,r.amount);
      });
    }
  }
});
test('invalid terms and amounts are rejected',()=>{
  for(const args of [[[10],200,10,100,0],[[10],0,101,100,1],[[-1],0,10,100,1],[[.5],0,0,0,1]])
    assert.throws(()=>settle(...args),RangeError);
});
