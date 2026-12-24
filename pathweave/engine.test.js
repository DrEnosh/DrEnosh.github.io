const test=require('node:test'),assert=require('node:assert/strict');
const {generate,traces,summarize,scenario,median}=require('./engine');

test('event order does not change journeys or introduce cross-visit edges',()=>{
  const log=generate();
  const ordered=a=>a.sort((x,y)=>x.id.localeCompare(y.id));
  const visits=traces(log);
  assert.deepEqual(ordered(visits),ordered(traces(log.reverse())));
  assert.equal(visits.length,120);
  assert.equal(summarize(visits).reduce((n,r)=>n+r.count,0),log.length-visits.length);
});
test('repeated transitions contribute twice, affected visits only once',()=>{
  const log=['A','B','A','B'].map((step,i)=>({id:'V',step,start:10*i,end:10*i+2}));
  const v=traces(log);
  assert.deepEqual(summarize(v)[0],{key:'A → B',count:2,total:16,median:8});
  const r=scenario(v,'A → B',3);
  assert.deepEqual([r.before,r.after,r.affected,r.saved],[32,22,1,10]);
  log[0].end=11;
  assert.throws(()=>traces(log),RangeError);
});
test('cap never removes service or unrelated waits',()=>{
  const v=traces(generate());
  for(const edge of summarize(v)){
    assert.equal(scenario(v,edge.key,50).saved,0);
    const result=scenario(v,edge.key,0);
    assert.equal(result.saved,edge.total);
    for(const row of result.rows){
      const service=row.events.reduce((s,e)=>s+e.end-e.start,0);
      const other=row.gaps.filter(g=>g.key!==edge.key).reduce((s,g)=>s+g.wait,0);
      assert.equal(row.adjusted,service+other);
    }
  }
});
test('median and default comparison include unaffected visits',()=>{
  assert.equal(median([4,1,7,2]),3);
  const v=traces(generate()),r=scenario(v,'Intake → Consult',15);
  assert.deepEqual([r.before,r.after,r.saved,r.affected],[104.5,90.5,1223,95]);
  assert.equal(summarize(traces(generate(),'Hill'))[0].key,'Desk → Intake');
});
