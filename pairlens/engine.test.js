const test=require('node:test');
const assert=require('node:assert/strict');
const {packets,audit,exact}=require('./engine');
const data=packets();

test('exact test matches enumeration of all small fair coin sequences',()=>{
  for(let n=0;n<=9;n++)for(let wins=0;wins<=n;wins++){
    let tail=0;
    for(let i=0;i<2**n;i++){
      const count=i.toString(2).replaceAll('0','').length;
      if(Math.abs(2*count-n)>=Math.abs(2*wins-n))tail++;
    }
    assert.equal(exact(wins,n-wins),tail/2**n);
  }
  assert.equal(exact(96,0),2**-95);
  assert.throws(()=>exact(-1,2),RangeError);
});

test('all four outcomes, including threshold ties',()=>{
  const rows=[[50,50],[49,50],[50,49],[49,49]].map(([a,b],id)=>({a,b,id,missing:true}));
  const r=audit(rows,'All',50);
  assert.deepEqual(r.cases.map(c=>c.key),['both','gain','loss','neither']);
  assert.equal(r.a,.5);
  assert.equal(r.p,1);
});

test('changing a reference reverses a disagreement without changing scores',()=>{
  const r=audit(data,'All',50);
  const item=r.groups.gain[0];
  const t=audit(data,'All',50,new Set([item.id]));
  assert.equal(t.groups.loss.length,8);
  assert.equal(t.groups.gain.length,16);
  assert.equal(t.delta,8/96);
  assert.deepEqual(data,packets());
});

test('fax ties hide different failures, partitions agree with direct counts',()=>{
  const fax=audit(data,'Fax',50);
  assert.equal(fax.delta,0);
  assert.equal(fax.groups.gain.length,5);
  for(const source of ['All','Scan','Portal','Fax'])for(let c=20;c<=80;c+=5){
    const r=audit(data,source,c);
    for(const k of ['a','b']){
      const correct=r.cases.filter(x=>(x[k]>=c)===x.reference).length;
      assert.equal(r[k],correct/r.cases.length);
    }
    assert.ok(Math.abs(r.delta-(r.b-r.a))<1e-12);
    assert.ok(r.p>0&&r.p<=1);
  }
});

test('weighted search respects reference edits and chooses the lowest tied cutoff',()=>{
  const {penalty,bestCutoff}=require('./engine');
  const rows=[{id:'x',a:35,b:60,missing:true},{id:'y',a:40,b:40,missing:false},{id:'z',a:40,b:40,missing:false}];
  const r=audit(rows,'All',50);
  assert.deepEqual(penalty(r.cases,'a',40,5),{missed:1,falseAlarms:2,points:7});
  assert.equal(bestCutoff(r.cases,'a',1).cutoff,45);
  assert.equal(bestCutoff(r.cases,'a',5).cutoff,20);
  assert.equal(bestCutoff(r.cases,'b',5).points,0);
  const edited=audit(rows,'All',50,new Set(['x']));
  assert.equal(bestCutoff(edited.cases,'a',5).cutoff,45);
});
