const {test}=require('node:test'),assert=require('node:assert/strict');
const {generate,evaluate,optimize,release}=require('./engine');
const records=generate();
test('reproducible opening policy and optimum',()=>{
  assert.deepEqual(records,generate());
  assert.equal(evaluate(records,[2,1,2],5).hidden,92);
  const best=optimize(records,5,10);
  assert.equal(best.checked,80);
  assert.deepEqual(best.levels,[3,1,2]);
  assert.equal(best.hidden,8);
});
test('export enforces the threshold and preserves row accounting',()=>{
  for(const k of [2,5,10])for(const budget of [0,5,10,30]){
    const best=optimize(records,k,budget);
    const rows=release(best),counts=new Map();
    for(const r of rows){
      assert.equal(r.length,4);
      const key=r.slice(0,3).join('/');
      counts.set(key,(counts.get(key)||0)+1);
    }
    assert.equal(rows.length+best.hidden,records.length);
    assert.ok(best.hidden*100<=budget*records.length);
    assert.ok([...counts.values()].every(n=>n>=k));
  }
});
test('service names do not affect grouping, but uniform groups get a warning',()=>{
  const r=records.map(s=>({...s,service:'Imaging'}));
  const p=evaluate(r,[2,1,2],5);
  assert.equal(p.hidden,92);
  assert.equal(p.uniform,p.classes.filter(c=>!c.hidden).length);
});
test('edge cases include full suppression and full generalization',()=>{
  const rows=[{age:20,zone:1,week:1,service:'Rehab'},{age:79,zone:8,week:12,service:'Imaging'}];
  assert.deepEqual(release(evaluate(rows,[0,0,0],2)),[]);
  const p=evaluate(rows,[4,3,3],2);
  assert.equal(p.retained,2);
  assert.equal(p.utility,0);
  assert.throws(()=>evaluate(rows,[1,1,1],3),RangeError);
  assert.throws(()=>optimize(rows,2,-1),RangeError);
});

test('a group can pass size and fail service diversity',()=>{
  const mono=records.map(r=>({...r,service:'Consult'}));
  assert.equal(evaluate(mono,[4,3,3],5,2).hidden,180);
  assert.throws(()=>optimize(mono,5,10,2),/No feasible/);
  assert.throws(()=>evaluate(records,[2,1,2],5,0),RangeError);
});
test('every exported group meets both thresholds after search',()=>{
  for(const m of [2,3,4]){
    const plan=optimize(records,5,10,m);
    const groups=new Map();
    for(const [a,z,w,s] of release(plan)){
      const key=[a,z,w].join('/');
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(s);
    }
    assert.ok(plan.retained>=162&&groups.size>0);
    for(const services of groups.values())assert.ok(services.length>=5&&new Set(services).size>=m);
  }
});
