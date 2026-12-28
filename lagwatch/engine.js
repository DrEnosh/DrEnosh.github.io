// One synthetic transfer latency measurement per minute. Times start at 08:00.
const LagWatch=(()=>{
  const warmup=30, onset=60;
  function generate(pattern,seed=128){
    let state=seed;
    const draw=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    return Array.from({length:120},(_,i)=>{
      const noise=(draw()+draw()+draw()-1.5)*1.5;
      const incident=pattern!=='stable'&&i>=onset&&i<100;
      const extra=incident?(pattern==='ramp'?(i-onset+1)*.07:1.35):0;
      const seconds=4+noise+extra+(i===45?3.6:0);
      return {i,seconds,incident};
    });
  }
  function median(xs){
    const a=xs.slice().sort((x,y)=>x-y);
    return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;
  }
  function baseline(values){
    const center=median(values);
    const scale=Math.max(.1,1.4826*median(values.map(x=>Math.abs(x-center))));
    return {center,scale};
  }
  function detect(values,h,k){
    if(values.length<=warmup||!(h>0)||!(k>=0))throw RangeError('Invalid monitoring inputs');
    const {center,scale}=baseline(values.slice(0,warmup));
    let carry=0;
    const rows=values.map((seconds,i)=>{
      const z=(seconds-center)/scale;
      const sum=i<warmup?0:Math.max(0,carry+z-k);
      const signal=sum>=h,spike=i>=warmup&&z>=3;
      carry=signal?0:sum;
      return {i,seconds,z,sum,signal,spike};
    });
    return {center,scale,rows};
  }
  function assess(rows,truth,key){
    const start=truth.findIndex(x=>x.incident);
    const alerts=rows.filter(r=>r[key]).map(r=>r.i);
    const first=alerts.find(i=>truth[i].incident);
    return {alerts,outside:alerts.filter(i=>!truth[i].incident).length,
      delay:start<0?null:first===undefined?Infinity:first-start};
  }
  function run(pattern,h,k,seed=128){
    const truth=generate(pattern,seed);
    const fit=detect(truth.map(x=>x.seconds),h,k);
    return {...fit,truth,signal:assess(fit.rows,truth,'signal'),spike:assess(fit.rows,truth,'spike')};
  }
  function trials(pattern,h,k){
    const feeds=Array.from({length:100},(_,i)=>run(pattern,h,k,1001+i));
    function summarize(key){
      const results=feeds.map(feed=>feed[key]);
      const delays=results.map(r=>r.delay).filter(Number.isFinite);
      return {
        detected:results[0].delay===null?null:delays.length,
        medianDelay:delays.length?median(delays):null,
        outside:results.filter(r=>r.outside>0).length
      };
    }
    return {spike:summarize('spike'),signal:summarize('signal')};
  }
  return {warmup,generate,baseline,detect,assess,run,trials};
})();
if(typeof module!=='undefined')module.exports=LagWatch;
