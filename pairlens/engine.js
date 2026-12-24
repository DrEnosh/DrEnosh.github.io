// Two frozen document classifiers evaluated on the same invented packets.
const PairLens = (() => {
  function packets(seed=71) {
    let state=seed;
    const draw=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    return Array.from({length:96},(_,i)=>{
      const type=['Scan','Portal','Fax'][i%3];
      const missing=draw()<.44;
      const signal=(missing?1:-1)*(.1+.45*draw())+(draw()-.5)*.7;
      const score=weight=>Math.round(100/(1+Math.exp(-4*(signal+(draw()-.5)*weight))));
      return {id:'D'+(101+i),type,missing,a:score(.95),b:score(type==='Fax'?1.65:.35)};
    });
  }

  // Two-sided exact McNemar test. Maximum n is 96 in the demo.
  function exact(wins,losses) {
    const n=wins+losses;
    if(![wins,losses].every(x=>Number.isInteger(x)&&x>=0)||n>96)throw RangeError('Invalid counts');
    let term=2**(-n),tail=term;
    for(let i=1;i<=Math.min(wins,losses);i++){
      term*=(n-i+1)/i;
      tail+=term;
    }
    return Math.min(1,2*tail);
  }

  function audit(rows,source,cutoff,flips=new Set()) {
    const groups={both:[],gain:[],loss:[],neither:[]};
    const cases=rows.filter(r=>source==='All'||r.type===source).map(r=>{
      const reference=flips.has(r.id)?!r.missing:r.missing;
      const aOK=(r.a>=cutoff)===reference, bOK=(r.b>=cutoff)===reference;
      const key=aOK?(bOK?'both':'loss'):(bOK?'gain':'neither');
      const item={...r,reference,key};
      groups[key].push(item);
      return item;
    });
    const n=cases.length;
    if(!n)throw RangeError('Empty sample');
    const g=groups.gain.length,l=groups.loss.length,c=groups.both.length;
    return {cases,groups,a:(c+l)/n,b:(c+g)/n,delta:(g-l)/n,p:exact(g,l)};
  }
  // Evaluate the active cohort with its current reference edits.
  function penalty(cases,model,cutoff,weight){
    let missed=0,falseAlarms=0;
    for(const r of cases){
      if(r.reference&&r[model]<cutoff)missed++;
      if(!r.reference&&r[model]>=cutoff)falseAlarms++;
    }
    return {missed,falseAlarms,points:missed*weight+falseAlarms};
  }
  function bestCutoff(cases,model,weight){
    let best;
    for(let cutoff=20;cutoff<=80;cutoff+=5){
      const result=penalty(cases,model,cutoff,weight);
      if(!best||result.points<best.points)best={...result,cutoff};
    }
    return best;
  }
  return {packets,exact,audit,penalty,bestCutoff};
})();
if(typeof module!=='undefined')module.exports=PairLens;
