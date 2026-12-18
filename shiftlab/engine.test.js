const { test } = require('node:test');
const assert = require('node:assert/strict');
const { base, minutes, generate, simulate, plans, scenarios, optimize } = require('./engine');
const zero = [0,0,0,0];
const sum = a => a.reduce((n,m) => n+m, 0);

test('seeds reproduce arrivals and service requirements', () => {
  const a = generate('surge', 42);
  assert.deepEqual(a, generate('surge',42));
  assert.notDeepEqual(a, generate('surge',43));
  assert.equal(a.length, 284);
  assert.ok(a.every((p,i) => p.at < minutes && (!i || p.at >= a[i-1].at)));
});

test('the third arrival waits two minutes for check-in, then skips diagnostics', () => {
  const day = Array.from({length:3}, () => ({at:0,service:[2,1,0,1]}));
  const result = simulate(day, zero);
  assert.equal(result.frames[0].waiting, 1);
  assert.equal(result.frames[2].waiting, 0);
  assert.equal(result.frames[3].waiting, 1); // two simultaneous discharges compete
  assert.equal(result.wait, 3);
  assert.equal(result.frames[6].done, 3);
  assert.ok(result.frames.every(f => !f.active[2]));
});

test('a diagnostics visit consumes the expected number of minutes', () => {
  const {frames} = simulate([{at:0,service:[2,3,6,2]}],zero);
  assert.equal(frames[5].active[2],1);
  assert.equal(frames[10].active[2],1);
  assert.equal(frames[11].active[3],1);
  assert.equal(frames[12].done,0);
  assert.equal(frames[13].done,1);
});

test('closing does not erase unfinished waits or add an extra minute', () => {
  const late = Array.from({length:3}, () => ({at:719, service:[4,1,0,1]}));
  const result = simulate(late, zero);
  assert.equal(result.done,0);
  assert.equal(result.wait,1);
  assert.equal(result.frames[720].waiting,1);
});

test('budget and integrality are enforced', () => {
  for(const plan of [[1,-1,2,0],[0,0,5,0],[1,1,1],[0,0,1.5,0]]) {
    assert.throws(() => simulate([], plan), RangeError);
  }
  assert.equal(new Set(plans().map(String)).size, 35);
  assert.ok(plans().every(p => sum(p) === 4));
});

test('every patient is accounted for at every minute for every allocation and scenario', () => {
  for(const key of Object.keys(scenarios)) {
    const day = generate(key,42);
    for (const plan of [zero,...plans()]) {
      const run = simulate(day,plan);
      let total = 0;
      for(const f of run.frames) {
        assert.equal(f.arrived,f.done + sum(f.active) + sum(f.queues));
        assert.ok(f.active.every((n,i) => n <= base[i] + plan[i]));
        assert.equal(f.wait,total);
        if(f.t < minutes) total += f.waiting;
      }
      assert.equal(total,run.wait);
      assert.equal(run.done,run.frames.at(-1).done);
      assert.equal(simulate(day,plan,false).wait,total);
    }
  }
});

test('optimizer and example numbers remain reproducible on the held-out day', () => {
  const day = generate('surge',42);
  const plan = optimize('surge');
  assert.deepEqual(plan,[1,2,0,1]);
  const a = simulate(day,zero), b = simulate(day,plan);
  assert.deepEqual([a.wait,a.done,a.peak],[20866,280,62]);
  assert.deepEqual([b.wait,b.done,b.peak],[7344,283,40]);
});

test('peak navigation resolves ties to the first matching minute', () => {
  const {firstPeak} = require('./engine');
  assert.equal(firstPeak(simulate([],zero)),0);
  for (const plan of [zero, optimize('surge')]) {
    const run=simulate(generate('surge',42),plan);
    const t=firstPeak(run);
    assert.equal(run.frames[t].waiting,run.peak);
    assert.ok(run.frames.slice(0,t).every(f=>f.waiting<run.peak));
  }
  assert.throws(()=>firstPeak(simulate([],zero,false)),/recorded frames/);
});
