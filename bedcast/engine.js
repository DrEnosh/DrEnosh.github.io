const BedCast=(()=>{
  const fixed=12;
  const discharge=[.1,.15,.2,.2,.3,.35,.4,.45,.55,.6,.75,.85];
  const arrivals=[.8,.7,.65,.55,.5,.45,.4,.35,.25,.15];
  function distribution(probabilities){
    let p=[1];
    for(const q of probabilities){
      if(!Number.isFinite(q)||q<0||q>1)throw RangeError('Invalid probability');
      const next=Array(p.length+1).fill(0);
      p.forEach((v,i)=>{next[i]+=v*(1-q);next[i+1]+=v*q;});
      p=next;
    }
    return p;
  }
  function inputs(delay,surge){
    const stays=discharge.map(q=>1-q*(1-delay));
    const incoming=arrivals.map(p=>p+(1-p)*surge);
    return stays.concat(incoming);
  }
  function summarize(p,capacity,risk){
    let mean=0,overflow=0,shortfall=0,tail=0,needed=fixed;
    p.forEach((mass,i)=>{
      const beds=i+fixed;
      mean+=beds*mass;
      if(beds>capacity){overflow+=mass;shortfall+=mass*(beds-capacity);}
    });
    for(let i=p.length-1;i>0;i--){
      tail+=p[i];
      if(tail>risk+1e-12){needed=fixed+i;break;}
    }
    return {mean,overflow,shortfall,needed};
  }
  function run(capacity,delay,stress,risk){
    const normal=distribution(inputs(delay,0));
    const busy=distribution(inputs(Math.min(1,delay+.35),.45));
    const p=normal.map((q,i)=>q*(1-stress)+busy[i]*stress);
    const totals=summarize(p,capacity,risk);
    const ordinaryRisk=summarize(normal,capacity,risk).overflow;
    const busyRisk=summarize(busy,capacity,risk).overflow;
    const busyShare=totals.overflow?stress*busyRisk/totals.overflow:null;
    const severity=totals.overflow?totals.shortfall/totals.overflow:null;
    return {p,normal,busy,...totals,ordinaryRisk,busyRisk,busyShare,severity};
  }
  return {fixed,inputs,distribution,summarize,run};
})();
if(typeof module!=='undefined')module.exports=BedCast;
