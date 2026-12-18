'use strict';
const { base, budget, stations, scenarios, minutes, generate, simulate, optimize } = ShiftLab;
const $ = id => document.getElementById(id);
const clock = t => [8 + Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, '0')).join(':');
const hours = m => (m / 60).toFixed(1) + ' h';
const zeros = () => base.map(() => 0);
let key = 'surge', seed = 42, extra = zeros(), day, baseline, run;
let time = Number($('timeline').value), speed = 1, playing = false, timer;
const cache = new Map();
const icons = {
  play: '<svg viewBox="0 0 24 24"><path d="M6 3v18l15-9z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>'
};

drawHospital($('hospital'));
for (const [value, scenario] of Object.entries(scenarios)) {
  $('scenario').add(new Option(scenario.title, value));
}
stations.forEach((name, i) => {
  $('labels').insertAdjacentHTML('beforeend', `<div class="pin" id="pin${i}">${name}<small><b id="queue${i}"></b> waiting</small></div>`);
  $('team').insertAdjacentHTML('beforeend', `
    <div class="row station">
      <div><strong>${name}</strong><small id="staff${i}"></small></div>
      <div class="step">
        <button id="minus${i}" aria-label="Remove one extra staff member from ${name}">−</button>
        <span id="extra${i}"></span>
        <button id="plus${i}" aria-label="Add one staff member to ${name}">+</button>
      </div>
    </div>`);
  for (const [button, delta] of [['minus', -1], ['plus', 1]]) {
    $(button+i).onclick = () => { extra[i] += delta; updatePlan(); };
  }
});

function setPlayback(value) {
  playing = value;
  clearInterval(timer);
  $('play').innerHTML = playing ? icons.pause : icons.play;
  $('play').setAttribute('aria-label', playing ? 'Pause shift' : time === minutes ? 'Replay shift' : 'Play shift');
  $('status').textContent = playing ? 'Running' : time === minutes ? 'Complete' : 'Paused';
  $('status').classList.toggle('paused', !playing);
  $('hospital').classList.toggle('running', playing);
  if (playing) timer = setInterval(() => showTime(time + 1), 300 / speed);
}

const chartX = t => 36 + 582 * t / minutes;
function showTime(t) {
  time = t;
  $('time').textContent = clock(t);
  $('timeline').value = t;
  const summary = clock(t) + ' · Waiting now · Baseline ' + baseline.frames[t].waiting +
    ' · Your plan ' + run.frames[t].waiting;
  $('comparison').textContent = summary;
  $('inspectTime').value = t;
  for (const id of ['timeline', 'inspectTime']) $(id).setAttribute('aria-valuetext', summary);
  run.frames[t].queues.forEach((n, i) => {
    $('queue'+i).textContent = n;
    $('pin'+i).classList.toggle('hot', n >= 10);
  });
  $('cursor').setAttribute('transform', 'translate('+chartX(t)+',0)');
  $('point').setAttribute('cy', chartY(run.frames[t].waiting));
  if (!playing || time === minutes) setPlayback(false);
}

let chartY;
function drawChart() {
  const max = Math.max(4, Math.ceil(Math.max(run.peak, baseline.peak) / 4) * 4);
  chartY = n => 138 - 123 * n / max;
  const path = result => result.frames.map(f =>
    chartX(f.t).toFixed(2) + ',' + chartY(f.waiting).toFixed(2)).join(' ');
  const plan = path(run);
  let plot = `<defs><linearGradient id="fill" x2="0" y2="1">
    <stop stop-color="#63e6c2" stop-opacity=".28"/><stop offset="1" stop-color="#63e6c2" stop-opacity=".02"/>
    </linearGradient></defs><g fill="#a7bdcf" font-size="${window.innerWidth < 600 ? 17 : 12}" font-family="monospace">`;
  for (let i=0; i<=4; ++i) {
    const y = chartY(i * max / 4);
    plot += `<path d="M36 ${y}h582" stroke="#2d414f"/>
      <text x="26" y="${y + 4}" text-anchor="end">${i * max / 4}</text>
      <text x="${chartX(i * 180)}" y="162" text-anchor="middle">${clock(i * 180)}</text>`;
  }
  $('chart').innerHTML = plot + `</g>
    <polygon points="36,138 ${plan} 618,138" fill="url(#fill)"/>
    <polyline points="${path(baseline)}" fill="none" stroke="#adbed0" stroke-dasharray="5 4" stroke-width="2"/>
    <polyline points="${plan}" fill="none" stroke="#63e6c2" stroke-linejoin="round" stroke-width="2"/>
    <g id="cursor"><path d="M0 6V138" stroke="#f4fafb" stroke-opacity=".65"/>
    <circle id="point" r="5" stroke="#0f1c28" stroke-width="2" fill="#63e6c2"/></g>`;
}

function updatePlan(optimized = false) {
  const left = budget - extra.reduce((a,b) => a+b, 0);
  $('available').textContent = left + ' of 4 available';
  $('bars').innerHTML = '<i class="free"></i>'.repeat(left) + '<i></i>'.repeat(budget-left);
  $('reset').disabled = left === budget;
  $('hint').textContent = optimized ? 'Best on 12 practice days. Today is held out.' : 'Compare 35 plans across 12 synthetic days.';
  extra.forEach((n, i) => {
    $('minus'+i).disabled = !n;
    $('plus'+i).disabled = !left;
    $('extra'+i).textContent = '+' + n;
    $('staff'+i).textContent = base[i] + ' base · ' + (base[i]+n) + ' total';
  });
  run = left === budget ? baseline : simulate(day, extra);
  $('stats').innerHTML = [
    ['Total wait',hours(baseline.wait),hours(run.wait)],
    ['Peak queue',baseline.peak,run.peak],
    ['Visits completed',baseline.done,run.done]
  ].map(row => '<tr>' + row.map(n => '<td>'+n+'</td>').join('') + '</tr>').join('');
  const diff = baseline.wait - run.wait;
  $('saved').textContent = !diff ? day.length + ' arrivals · ' + (day.length-run.done) + ' still in care or waiting at close'
    : hours(Math.abs(diff)) + (diff > 0 ? ' less' : ' more') + ' waiting across ' + day.length + ' arrivals';
  $('saved').style.color = diff < 0 ? 'var(--amber)' : '';
  drawChart();
  showTime(time);
}

function loadDay() {
  setPlayback(false);
  $('seed').textContent = 'DAY ' + String(seed).padStart(3, '0');
  day = generate(key, seed);
  baseline = simulate(day, zeros());
  time = { surge: 260, lab: 380, late: 630, steady: 270 }[key];
  updatePlan();
}

$('scenario').onchange = e => { key = e.target.value; loadDay(); };
$('new').onclick = () => { seed = seed % 999 + 1; loadDay(); };
$('reset').onclick = () => { extra = zeros(); updatePlan(); };
$('optimize').onclick = () => {
  if (!cache.has(key)) cache.set(key, optimize(key));
  extra = cache.get(key).slice();
  updatePlan(true);
};
$('play').onclick = () => {
  if (time === minutes) showTime(0);
  setPlayback(!playing);
};
$('speed').onclick = () => {
  speed = speed === 8 ? 1 : speed * 2;
  $('speed').textContent = speed + '×';
  if (playing) setPlayback(true);
};
function seek(t) {
  setPlayback(false);
  showTime(t);
}
$('timeline').oninput = $('inspectTime').oninput = e => seek(Number(e.target.value));
$('basePeak').onclick = () => seek(ShiftLab.firstPeak(baseline));
$('planPeak').onclick = () => seek(ShiftLab.firstPeak(run));
$('chart').onclick = e => {
  const rect = $('chart').getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width * 640;
  seek(Math.min(minutes, Math.max(0, Math.round((x - 36) / 582 * minutes))));
};
$('guide').onclick = () => { setPlayback(false); $('info').showModal(); };
$('export').onclick = () => {
  const fields = ['check_in','consultation','diagnostics','discharge'];
  const csv = [['synthetic_scenario','seed','time',...fields.map(f => 'extra_'+f),'arrivals',
    'base_waiting','plan_waiting','base_done','plan_done','base_queue_minutes','plan_queue_minutes',
    ...fields.map(f => 'base_queue_'+f),...fields.map(f => 'plan_queue_'+f)]];
  for (const f of run.frames) {
    const b = baseline.frames[f.t];
    csv.push([key,seed,clock(f.t),...extra,f.arrived,b.waiting,f.waiting,b.done,f.done,b.wait,f.wait,...b.queues,...f.queues]);
  }
  const url = URL.createObjectURL(new Blob([csv.map(r => r.join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'shiftlab-'+key+'-'+seed+'.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};
loadDay();
