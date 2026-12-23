// Optical pulse and movement channels share a clock. No real signals are used.
const Pulse = (() => {
  const hz=50, seconds=24;
  function generate(rate,noise,seed=29) {
    let state=seed;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)-.5;
    const pulse=[],raw=[],motion=[],beats=[];
    const size=hz*seconds;
    for(let t=.42;t<seconds-.2;t+=60/rate*(1+.045*Math.sin(1.35*t)))beats.push(Math.round(hz*t));
    for(let i=0;i<size;i++){
      const t=i/hz;
      const envelope=(t>6&&t<12)||(t>17&&t<21) ? .98 : .15;
      const movement=envelope*(Math.sin(13.4*t+.6*Math.sin(t))+.26*Math.sin(21*t)+.25*random());
      motion.push(movement);
      let y=0;
      for(const b of beats){
        const dt=(i-b)/hz;
        y+=Math.exp(-.5*(dt/.065)**2)+.21*Math.exp(-.5*((dt-.19)/.051)**2);
      }
      pulse.push(y);
      raw.push(y+.35*Math.sin(t*1.2)+noise*(.9*movement+.52*(motion[i-3]||0))+ .22*random() + noise*1.1*Math.exp(-.5*((t-10.82)/.09)**2));
    }
    return {pulse,beats,raw,motion};
  }
  function smooth(x,r){
    const prefix=[0];
    for(const v of x)prefix.push(prefix.at(-1)+v);
    return x.map((_,i)=>{
      const a=Math.max(0,i-r),b=Math.min(x.length,i+r+1);
      return (prefix[b]-prefix[a])/(b-a);
    });
  }
  function detrend(x){
    const mean=smooth(x,26);
    return x.map((v,i)=>v-mean[i]);
  }
  function filter(raw,motion,mode){
    const base=detrend(raw);
    if(mode==='basic')return smooth(base,2);
    const a=detrend(motion);
    const b=detrend(motion.map((_,i)=>motion[i-3]||0));
    const dot=(u,v)=>u.reduce((sum,x,i)=>sum+x*v[i],0);
    // Two-tap ridge regression. Fit on the observed channels only.
    const aa=dot(a,a)+.05,bb=dot(b,b)+.05,ab=dot(a,b);
    const ay=dot(a,base),by=dot(b,base),det=aa*bb-ab*ab;
    const w1=(ay*bb-by*ab)/det,w2=(by*aa-ay*ab)/det;
    return smooth(base.map((v,i)=>v-w1*a[i]-w2*b[i]),2);
  }
  function detect(x,threshold){
    const peaks=[];
    const separation=Math.round(.30*hz);
    for(let i=1;i<x.length-1;i++){
      if(x[i]<threshold||x[i]<=x[i-1]||x[i]<x[i+1])continue;
      const prev=peaks.at(-1);
      if(prev===undefined||i-prev>=separation)peaks.push(i);
      else if(x[i]>x[prev])peaks[peaks.length-1]=i;
    }
    return peaks;
  }
  // Sorted one-to-one matching, including boundaries of the tolerance window.
  function align(truth,peaks,tolerance=5){
    const pairs=[];
    let j=0;
    const matched=[],extra=[],missed=[];
    for(const p of peaks){
      while(j<truth.length&&truth[j]<p-tolerance)missed.push(truth[j++]);
      if(j<truth.length&&Math.abs(truth[j]-p)<=tolerance){
        const reference=truth[j++];
        pairs.push({reference,offsetMs:(p-reference)*1000/hz});
        matched.push(p);
      }
      else extra.push(p);
    }
    missed.push(...truth.slice(j));
    const total=truth.length+peaks.length;
    const mae=pairs.length?pairs.reduce((s,r)=>s+Math.abs(r.offsetMs),0)/pairs.length:null;
    return {pairs,mae,matched,extra,missed,f1:total?2*matched.length/total:0};
  }
  function score(truth,peaks,tolerance){
    const {pairs,mae,...summary}=align(truth,peaks,tolerance);
    return summary;
  }
  function analyze(data,mode,threshold){
    const signal=filter(data.raw,data.motion,mode);
    const peaks=detect(signal,threshold);
    return {signal,peaks,...align(data.beats,peaks)};
  }
  return {hz,seconds,generate,smooth,filter,detect,score,analyze,align};
})();
if(typeof module!=='undefined')module.exports=Pulse;
