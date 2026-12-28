const test=require('node:test'),assert=require('node:assert/strict');
const {reference,stack,plane}=require('./engine');
test('all sampled planes retain reference values including the last layer',()=>{
  const v=stack(12);
  assert.equal(v.count,9);
  for(let z=0;z<=96;z+=12)for(const mode of [true,false])
    assert.equal(plane(v,0,[20,11,z],mode).mae,0);
  assert.throws(()=>stack(5),RangeError);
});
test('nearest rounds midpoint up and linear interpolates by distance',()=>{
  const v=stack(12);
  const a=reference(48,48,0),b=reference(48,48,12);
  assert.notEqual(a,b);
  assert.equal(v.sample(48,48,6,false),b);
  assert.equal(v.sample(48,48,5,false),a);
  assert.equal(v.sample(48,48,3,true),.75*a+.25*b);
});
test('all three views agree at an asymmetric crosshair',()=>{
  const v=stack(6);
  for(const [view,index] of [[0,47*97+63],[1,54*97+63],[2,54*97+47]]){
    const p=plane(v,view,[63,47,54],true);
    assert.equal(p.pixels[index],255);
    assert.equal(p.errors[index],0);
  }
});
test('a bead between slices disappears in both modes',()=>{
  const v=stack(12);
  for(const mode of [false,true])assert.equal(v.sample(63,47,54,mode),36);
});
test('unit spacing eliminates error in every orientation',()=>{
  const v=stack(1);
  for(let i=0;i<3;i++)assert.equal(plane(v,i,[44,55,66],true).mae,0);
});
