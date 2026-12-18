const test=require('node:test'),assert=require('node:assert/strict');
const {batch,analyze,keys,suggest,evaluate}=require('./engine');

test('the exercise has stable labels and a finite review budget',()=>{
  const r=batch(1);
  assert.deepEqual(batch(1),r);
  assert.notDeepEqual(batch(2),r);
  const graph=analyze(r);
  const selected=new Set(suggest(graph));
  assert.equal(selected.size,10);
  assert.deepEqual(evaluate(r,selected),{tp:9,fp:1,fn:2,tn:28,precision:.9,recall:9/11});
});

test('parallel signals count once each even across many neighbors',()=>{
  const r=['A','B','C','D'].map(id=>({id,receipt:'1',account:'2',device:'3'}));
  const graph=analyze(r);
  assert.equal(graph.edges.length,18);
  assert.ok(graph.nodes.every(n=>n.score===8&&n.neighbors.size===3));
  assert.equal(analyze(r,['account','account']).nodes[0].score,3);
});

test('paths can connect claims that share no direct identifiers',()=>{
  const r=[{id:'1',receipt:'a'},{id:'2',receipt:'a',device:'b'},{id:'3',device:'b'}];
  const graph=analyze(r);
  assert.equal(graph.nodes[0].component.length,3);
  assert.equal(graph.nodes[0].neighbors.size,1);
  assert.equal(analyze(r,['receipt']).components.length,2);
  assert.equal(analyze(r,[]).components.length,3);
  assert.deepEqual(suggest(analyze(r,[])),[]);
});

test('hidden labels, amount and site have no effect on the ranking',()=>{
  const r=batch(12);
  const edited=r.map(c=>({...c,positive:!c.positive,amount:0,provider:'other',explanation:''}));
  assert.deepEqual(analyze(r),analyze(edited));
});

test('all signal combinations agree with direct pair comparisons across 50 batches',()=>{
  for(let seed=1;seed<=50;seed++){
    const records=batch(seed);
    assert.equal(records.filter(r=>r.positive).length,11);
    for(let mask=0;mask<8;mask++){
      const enabled=keys.filter((k,i)=>mask&(1<<i));
      const g=analyze(records,enabled);
      const pairs=new Set(g.edges.map(e=>[e.i,e.j,e.key].join('-')));
      let count=0;
      for(let i=0;i<40;i++)for(let j=i+1;j<40;j++)for(const k of enabled){
        if(records[i][k]!==records[j][k])continue;
        count++;
        assert.ok(pairs.has([i,j,k].join('-')));
        assert.ok(g.nodes[i].neighbors.has(j)&&g.nodes[j].neighbors.has(i));
        assert.equal(g.nodes[i].component,g.nodes[j].component);
      }
      assert.equal(g.edges.length,count);
      assert.equal(new Set(g.components.flat()).size,40);
      assert.ok(suggest(g).length<=10);
    }
  }
});

test('review comparisons match the shortlist length without changing manual picks',()=>{
  const {compareReview}=require('./engine');
  const records=batch(1), graph=analyze(records);
  const selected=new Set([0,1,2]);
  const result=compareReview(records,graph,selected);
  assert.deepEqual(result.automatic,evaluate(records,new Set(suggest(graph).slice(0,3))));
  assert.equal(result.reviewer.tp+result.reviewer.fp,3);
  assert.deepEqual([...selected],[0,1,2]);
});

test('comparison is unavailable when filters leave too few eligible claims',()=>{
  const {compareReview}=require('./engine');
  const records=batch(1), graph=analyze(records,[]);
  const result=compareReview(records,graph,new Set([0]));
  assert.equal(result.available,0);
  assert.equal(result.automatic,null);
});
