// Synthetic appointment no-shows. Seeds identify distinct fitting and audit cohorts.
const Caliper = (() => {
  const sigmoid = z => 1 / (1 + Math.exp(-z));
  const logit = p => Math.log(p / (1 - p));
  function cohort(seed, count, shift = 0) {
    let state = seed >>> 0;
    const rand = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296);
    return Array.from({length:count}, () => {
      const site = rand() < .5 ? 'North' : 'South';
      const x = 6 * rand() - 3.8;
      const actual = sigmoid(.56*x + (site==='North' ? -.94 : .32) + shift);
      return {site, score:sigmoid(x), y:Number(rand()<actual)};
    });
  }

  // Fit an intercept and slope by Newton steps on regularized log loss.
  function fit(rows) {
    if (!rows.length) throw new RangeError('Empty training cohort');
    let a=0, b=1;
    for(let step=0;step<35;step++) {
      let g=a, h=b, aa=1, ab=0, bb=1;
      for(const r of rows) {
        const x=logit(r.score), p=sigmoid(a+b*x), w=p*(1-p);
        g+=p-r.y; h+=x*(p-r.y);
        aa+=w; ab+=w*x; bb+=w*x*x;
      }
      const det=aa*bb-ab*ab;
      const da=(bb*g-ab*h)/det, db=(aa*h-ab*g)/det;
      a-=da; b-=db;
      if(Math.hypot(da,db)<1e-8) break;
    }
    return r=>sigmoid(a+b*logit(r.score));
  }

  function calibrate(training, method) {
    if(method==='raw') return r=>r.score;
    if(method==='pooled') return fit(training);
    const models=Object.fromEntries(['North','South'].map(site=>
      [site,fit(training.filter(r=>r.site===site))]));
    return r=>models[r.site](r);
  }

  // Pointwise Wilson score interval for a binomial proportion.
  function wilson(events,n) {
    if(!Number.isInteger(n)||!Number.isInteger(events)||events<0||events>n)
      throw new RangeError('Invalid event counts');
    if(!n)return [null,null];
    const z=1.95996398454, p=events/n, d=n+z*z;
    const center=(events+z*z/2)/d;
    const margin=z*Math.sqrt(n*p*(1-p)+z*z/4)/d;
    return [events===0?0:center-margin,events===n?1:center+margin];
  }

  function evaluate(rows, predict, count=10) {
    if (!rows.length) throw new RangeError('Empty audit cohort');
    const bins=Array.from({length:count},(_,i)=>({i,n:0,sum:0,events:0}));
    let loss=0, gap=0;
    for(const r of rows) {
      const p=predict(r);
      if(!(p>=0 && p<=1)) throw new RangeError('Invalid probability');
      const bin=bins[Math.min(count-1,Math.floor(p*count))];
      bin.n++; bin.sum+=p; bin.events+=r.y;
      loss+=(p-r.y)**2;
    }
    for(const b of bins) {
      gap+=Math.abs(b.sum-b.events);
      b.mean=b.n?b.sum/b.n:null;
      b.rate=b.n?b.events/b.n:null;
      [b.lower,b.upper]=wilson(b.events,b.n);
    }
    return {bins,brier:loss/rows.length,ece:gap/rows.length,n:rows.length};
  }
  return {cohort,calibrate,evaluate,wilson};
})();
if(typeof module!=='undefined')module.exports=Caliper;
