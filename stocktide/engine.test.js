const test=require('node:test');
const assert=require('node:assert/strict');
const {run,issue,optimize,demand}=require('./engine');

test('issue by expiry uses the short-dated lot first, even on the last usable day',()=>{
  const fifo=run().days[0], fefo=run({rule:'fefo'}).days[0];
  assert.deepEqual(fifo.used,[{id:'A',units:12}]);
  assert.deepEqual(fefo.used,[{id:'B',units:12}]);
  assert.equal(fifo.waste,15);
  assert.equal(fefo.waste,3);
  assert.equal(fefo.stock,28);
  assert.equal(issue([],5,'fifo').missed,5);
});

test('orders placed at the threshold arrive on the promised day and count in transit',()=>{
  const {days}=run({point:16,lead:3,batch:45});
  assert.equal(days[0].stock,16);
  assert.equal(days[0].order,45);
  assert.equal(days[1].order,0);
  assert.equal(days[2].transit,45);
  assert.equal(days[3].delivery.qty,45);
  assert.equal(days[3].transit,0);
  assert.throws(()=>run({lead:0}),RangeError);
});

test('stock and in-transit quantities balance independently for every day',()=>{
  for(const scenario of ['steady','quiet','surge'])for(const rule of ['fifo','fefo'])
    for(const lead of [1,2,3,4])for(const point of [0,25,80])for(const batch of [10,45,80]){
      const result=run({scenario,rule,lead,point,batch});
      let shelf=43,transit=0,penalty=0;
      for(const r of result.days){
        const arrival=r.delivery?.qty||0;
        const issued=r.used.reduce((s,l)=>s+l.units,0);
        assert.equal(issued+r.missed,r.need);
        assert.equal(arrival,result.days[r.day-1-lead]?.order||0);
        shelf+=arrival-issued-r.waste;
        transit+=r.order-arrival;
        assert.equal(r.stock,shelf);
        assert.equal(r.transit,transit);
        assert.ok(r.lots.every(l=>l.qty>0&&l.last>r.day));
        penalty+=r.missed*120+r.waste*35+r.stock+(r.order?60:0);
      }
      assert.equal(transit,0);
      assert.equal(penalty,result.cost);
    }
});

test('the default search reproduces the worked example and retains scenario constraints',()=>{
  const best=optimize({lead:2,scenario:'steady'});
  assert.deepEqual(best.plan,{lead:2,scenario:'steady',rule:'fefo',point:20,batch:70});
  assert.equal(best.cost,1277);
  assert.equal(run(best.plan).expired,3);
  assert.equal(run(best.plan).missed,0);
  assert.equal(demand('surge').filter((v,i)=>v>demand('steady')[i]).length,6);
  const other=optimize({scenario:'surge',lead:4});
  assert.equal(other.plan.lead,4);
  assert.equal(other.plan.scenario,'surge');
  assert.equal(other.cost,run(other.plan).cost);
  assert.ok(other.cost<=run({scenario:'surge',lead:4}).cost);
});

test('minimax search considers all three patterns while preserving the active calendar',()=>{
  const {stress}=require('./engine');
  const policy={lead:2,scenario:'quiet'};
  const best=optimize(policy,true);
  assert.equal(best.plan.scenario,'quiet');
  assert.equal(best.plan.lead,2);
  const costs=['steady','surge','quiet'].map(scenario=>run({...best.plan,scenario}).cost);
  assert.equal(best.worst,Math.max(...costs));
  assert.equal(best.sum,costs.reduce((a,b)=>a+b));
  assert.ok(best.worst<stress(optimize(policy).plan).worst);
  assert.deepEqual(optimize({...policy,scenario:'steady'},true).plan,{...best.plan,scenario:'steady'});
});
