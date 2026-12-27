const test=require('node:test');
const assert=require('node:assert/strict');
const {index,evaluate,benchmark,notes,queries}=require('./engine');
const ids=rows=>rows.map(x=>x.id);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10);

test('token matching ignores punctuation, case and duplicate query words',()=>{
  const rank=index(['Ward 4, ward!','ward.','other']);
  assert.deepEqual(rank('Ward ward','count').map(x=>x.score),[2,1]);
  assert.deepEqual(rank('wards'),[]);
  assert.deepEqual(rank(''),[]);
  assert.deepEqual(index([])('ward'),[]);
});
test('rare words receive greater weight and repeated hits saturate',()=>{
  const rank=index(['scan scan','desk','scan']);
  const results=rank('desk scan','bm25',0);
  assert.deepEqual(ids(results),[2,1,3]);
  close(results[0].score,Math.log(1+2.5/1.5));
  close(results[1].score,Math.log(1+1.5/2.5)*4.4/3.2);
});
test('length normalization breaks a tie in favor of the shorter match',()=>{
  const rank=index(['desk by the door','desk']);
  assert.deepEqual(ids(rank('desk','bm25',0)),[1,2]);
  assert.deepEqual(ids(rank('desk','bm25',1)),[2,1]);
  assert.throws(()=>rank('desk','bm25',1.5),RangeError);
});
test('judgments do not change ranks and both metrics respect the cutoff',()=>{
  const ranking=index(['one','one','one'])('one');
  const a=evaluate(ranking,[2,3],1), b=evaluate(ranking,[2,3],2);
  assert.equal(a.rr,0);assert.equal(a.recall,0);
  assert.equal(b.rr,.5);assert.equal(b.recall,.5);
  assert.deepEqual(b.missed,[3]);
  assert.deepEqual(ids(evaluate(ranking,[1],2).top),ids(b.top));
  assert.throws(()=>evaluate(ranking,[],1),RangeError);
});
test('the benchmark averages by query, including partially recovered sets',()=>{
  const bm=benchmark('bm25',.75,2),count=benchmark('count',.75,2);
  close(bm.recall,(1+.5+.5+1/3)/4);close(bm.mrr,.875);
  close(count.recall,(.5+.5+.5+1/3)/4);close(count.mrr,.5);
  assert.deepEqual(ids(bm.rows[2].top),[9,15]);
  assert.deepEqual(ids(benchmark('bm25',0,2).rows[2].top),[9,11]);
});
test('a relevant paraphrase stays missed even with every lexical match returned',()=>{
  for(const q of queries){
    assert.ok(q.ids.every(id=>notes[id-1]));
    assert.equal(new Set(q.ids).size,q.ids.length);
  }
  for(const m of ['count','bm25']){
    assert.deepEqual(benchmark(m,.75,notes.length).rows[3].missed,[16]);
  }
});
