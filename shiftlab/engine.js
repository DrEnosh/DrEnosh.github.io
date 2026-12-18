// A repeatable day of arrivals is sampled before any scheduling decisions.
const ShiftLab = (() => {
  const minutes = 720;
  const stations = ['Check-in', 'Consultation', 'Diagnostics', 'Discharge'];
  const base = [2, 5, 2, 1];
  const budget = 4;
  const scenarios = {
    surge: { title: 'Morning surge', hourly: [18,30,48,52,40,24,20,24,29,18,15,8], tests: .46 },
    lab: { title: 'Diagnostics rush', hourly: [16,22,25,26,36,46,41,30,31,19,18,12], tests: .84 },
    late: { title: 'Evening peak', hourly: [13,17,18,17,21,20,19,28,36,57,54,34], tests: .42 },
    steady: { title: 'Steady flow', hourly: [14,19,19,20,18,18,20,21,20,19,16,10], tests: .36 }
  };
  function generate(key, seed) {
    const scenario = scenarios[key];
    let state = seed >>> 0;
    const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
    const duration = (min, range) => min + Math.floor(random() * range);
    const day = [];
    scenario.hourly.forEach((rate, hour) => {
      const interval = () => -Math.log(1 - random()) * 60 / rate;
      for (let t = interval(); t < 60; t += interval()) {
        day.push({ at: hour * 60 + Math.floor(t), service: [
          duration(2, 5), duration(6, 12), random() < scenario.tests ? duration(4, 10) : 0, duration(1, 3)
        ] });
      }
    });
    return day;
  }

  // A frame describes the state just after transfers and starts at minute t.
  // The last frame is the boundary at 20:00 and contributes no waiting time.
  function simulate(day, extra, record = true) {
    if (extra.length !== 4 || extra.some(n => !Number.isInteger(n) || n < 0) ||
        extra.reduce((a, b) => a + b, 0) > budget) throw new RangeError('Invalid staffing plan');
    const capacity = base.map((n, i) => n + extra[i]);
    const queue = stations.map(() => []);
    const busy = stations.map(() => []);
    const frames = [];
    let arrived = 0, done = 0, wait = 0, peak = 0;
    for (let t = 0; t <= minutes; t++) {
      while (arrived < day.length && day[arrived].at === t) queue[0].push(day[arrived++]);
      for (let i = 0; i < 4; i++) {
        const active = busy[i];
        for (let j = 0; j < active.length;) {
          if (active[j].end !== t) { j++; continue; }
          const { patient } = active.splice(j, 1)[0];
          if (i === 3) done++;
          else queue[i === 1 && !patient.service[2] ? 3 : i + 1].push(patient);
        }
      }
      let waiting = 0;
      for (let i = 0; i < 4; i++) {
        while (queue[i].length && busy[i].length < capacity[i]) {
          const patient = queue[i].shift();
          busy[i].push({ patient, end: t + patient.service[i] });
        }
        waiting += queue[i].length;
      }
      peak = Math.max(peak, waiting);
      if (record) frames.push({ t, arrived, done, waiting, wait,
        queues: queue.map(q => q.length), active: busy.map(q => q.length) });
      if (t < minutes) wait += waiting;
    }
    return { frames, wait, done, peak, arrivals: arrived };
  }

  function plans(left = budget, slots = 4) {
    if (slots === 1) return [[left]];
    const list = [];
    for (let i = 0; i <= left; i++) {
      for (const tail of plans(left - i, slots - 1)) list.push([i, ...tail]);
    }
    return list;
  }

  // Plan on independent synthetic shifts. The displayed day stays held out.
  function optimize(key, count = 12) {
    const days = Array.from({ length: count }, (_, i) => generate(key, 74001 + i));
    const ranks = plans().map(extra => {
      let wait = 0, done = 0;
      for (const day of days) {
        const run = simulate(day, extra, false);
        wait += run.wait;
        done += run.done;
      }
      return { extra, wait, done };
    });
    ranks.sort((a, b) => a.wait - b.wait || b.done - a.done);
    return ranks[0].extra;
  }
  function firstPeak(run) {
    const frame = run.frames.find(f => f.waiting === run.peak);
    if (!frame) throw new Error('Peak lookup requires recorded frames');
    return frame.t;
  }
  return { firstPeak, minutes, stations, base, budget, scenarios, generate, simulate, plans, optimize };
})();
if (typeof module !== 'undefined') module.exports = ShiftLab;
