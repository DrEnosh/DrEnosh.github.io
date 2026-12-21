const test=require('node:test');
const assert=require('node:assert/strict');
const {origin,clinics,network,nearest,optimize,plan,shortest}=require('./engine');

test('time windows reward a better order even at equal duration',()=>{
  const net=network(),first=plan(net,nearest(net)),best=optimize(net);
  assert.deepEqual([first.missed,first.late,first.end],[2,65,85]);
  assert.deepEqual([best.checked,best.missed,best.late,best.end],[720,0,0,85]);
  assert.equal(new Set(best.order).size,6);
});
test('a closed bridge forces a detour in both directions',()=>{
  const open=network(),closed=network('north');
  const cross=shortest(open.edges,11)(12);
  assert.equal(cross.time,6);
  for(const [a,b] of [[11,12],[12,11]]) assert.ok(shortest(closed.edges,a)(b).time>cross.time);
  assert.throws(()=>shortest([],1)(4),/Unreachable/);
});
test('arrival exactly at the deadline is on time and service is counted once',()=>{
  const net=network(),order=optimize(net).order;
  const run=plan(net,order,5);
  assert.equal(run.steps[4].arrival,run.steps[4].due);
  assert.equal(run.steps[4].over,0);
  assert.equal(plan(net,order,6).steps[4].over,1);
  assert.equal(run.end,run.steps.reduce((t,s)=>t+s.time+3,5)+run.home.time);
});
test('optimal journeys use open roads whose weights match leg durations',()=>{
  for(const closure of ['north','central','south','none'])for(const rush of [true,false]){
    const net=network(closure,rush),p=optimize(net,10),g=plan(net,nearest(net),10);
    assert.ok(p.missed<=g.missed);
    let prev=origin;
    for(const step of [...p.steps,p.home]){
      const {path,time}=step;
      assert.equal(path[0],prev);
      assert.equal(path.at(-1),step.at??origin);
      const sum=path.slice(1).reduce((total,v,i)=>{
        const u=path[i];
        const edge=net.edges.find(e=>!e.closed&&e.a===Math.min(u,v)&&e.b===Math.max(u,v));
        return total+edge.minutes;
      },0);
      assert.equal(sum,time);
      prev=path.at(-1);
    }
  }
});
test('incomplete, repeated and unknown stops are rejected',()=>{
  const net=network();
  for(const order of [[],[0,0,1,2,3,4],[0,1,2,3,4,clinics.length]])
    assert.throws(()=>plan(net,order),/once/);
});

test('stress test keeps custom order and agrees with each separately loaded network',()=>{
  const {crossings}=require('./engine');
  const order=Object.freeze([4,3,2,0,1,5]);
  for(const rush of [false,true])for(const delay of [0,15]){
    const rows=crossings(order,rush,delay);
    assert.deepEqual(rows.map(r=>r.closure),['none','north','central','south']);
    for(const r of rows){
      const p=plan(network(r.closure,rush),order,delay);
      assert.equal(r.onTime,6-p.missed);
      assert.equal(r.late,p.late);
      assert.equal(r.duration,p.end-delay);
    }
    assert.ok(rows.some(r=>r.duration>rows[0].duration));
  }
});
