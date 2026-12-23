const test = require('node:test');
const assert = require('node:assert/strict');
const {generate, hz, seconds, smooth, filter, detect, score, analyze} = require('./engine');

test('movement changes the observation without moving reference beats', () => {
  const a = generate(78, 1), b = generate(78, 0);
  assert.equal(a.raw.length, hz * seconds);
  assert.deepEqual(a, generate(78, 1));
  assert.deepEqual(a.beats, b.beats);
  assert.deepEqual(a.pulse, b.pulse);
  assert.notDeepEqual(a.raw, b.raw);
});

test('windows shrink at the edges and a silent reference leaves the baseline intact', () => {
  assert.deepEqual(smooth([1, 2, 3, 6], 1), [1.5, 2, 11/3, 4.5]);
  const {raw} = generate(100, .5);
  const zeros = raw.map(() => 0);
  assert.deepEqual(filter(raw, zeros, 'cancel'), filter(raw, zeros, 'basic'));
});

test('keep a taller nearby peak and allow a second exactly 300 ms later', () => {
  const x = Array(30).fill(0);
  x[1]=.7; x[4]=1; x[10]=.95; x[19]=.5;
  assert.deepEqual(detect(x,.5), [4,19]);
  assert.deepEqual(detect(x,1.01), []);
});

test('matches at both tolerance limits count once and misses reduce F1', () => {
  assert.deepEqual(score([10,25],[5,11,30]), {
    matched:[5,30], extra:[11], missed:[], f1:.8
  });
  assert.deepEqual(score([10,25,50],[16,25]), {
    matched:[25], extra:[16], missed:[10,50], f1:.4
  });
  assert.equal(score([],[]).f1,0);
});

test('default cancellation removes motion peaks but leaves the independent disturbance', () => {
  const data = generate(78,1);
  const baseline = analyze(data,'basic',.36);
  const adjusted = analyze(data,'cancel',.36);
  assert.deepEqual([baseline.matched.length,baseline.extra.length,baseline.missed.length],[26,14,5]);
  assert.deepEqual(adjusted.extra,[541]);
  assert.deepEqual(adjusted.missed,[]);
  assert.equal(adjusted.matched.length,31);
});

test('both match partitions account for every event across control extremes', () => {
  for (const rate of [60,90,120]) for (const strength of [0,1.5]) {
    const data = generate(rate,strength);
    for (const method of ['basic','cancel']) for (const level of [.1,.9]) {
      const r = analyze(data,method,level);
      assert.ok(r.signal.every(Number.isFinite));
      assert.equal(r.matched.length+r.extra.length,r.peaks.length);
      assert.equal(r.matched.length+r.missed.length,data.beats.length);
      assert.ok(r.peaks.every((i,j)=>!j || i-r.peaks[j-1]>=15));
    }
  }
});

test('timing keeps signs, includes exact matches and excludes unpaired events',()=>{
  const {align}=require('./engine');
  const r=align([10,30,60,85],[5,10,30,65]);
  assert.deepEqual(r.pairs.map(p=>p.reference),[10,30,60]);
  assert.deepEqual(r.pairs.map(p=>p.offsetMs),[-100,0,100]);
  assert.equal(r.mae,200/3);
  assert.equal(align([5],[12]).mae,null);
  assert.equal(align([5],[5]).mae,0);
});
