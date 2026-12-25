const GradePair=(()=>{
  const presets={
    balanced:[[26,5,1],[4,28,5],[1,4,26]],
    skewed:[[78,8,1],[7,2,1],[1,2,0]],
    extreme:[[26,1,8],[1,28,1],[8,1,26]]
  };
  function analyze(m,mode='exact'){
    const rows=[0,0,0],cols=[0,0,0];
    let n=0,matches=0,loss=0,expectedLoss=0;
    const weight=(i,j)=>mode==='exact'?Number(i!==j):(Math.abs(i-j)/2)**(mode==='linear'?1:2);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=m[i][j];
      if(!Number.isSafeInteger(x)||x<0)throw RangeError('Invalid count');
      n+=x;rows[i]+=x;cols[j]+=x;
      if(i===j)matches+=x;
      loss+=x*weight(i,j);
    }
    if(!n)throw RangeError('Empty matrix');
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)expectedLoss+=rows[i]*cols[j]*weight(i,j);
    return {rows,cols,n,exact:matches/n,observed:1-loss/n,expected:1-expectedLoss/(n*n),
      kappa:expectedLoss===0?null:1-loss*n/expectedLoss};
  }
  function move(m,i,j,to){
    if(!m[i][j]||![0,1,2].includes(to))throw RangeError('Invalid move');
    const copy=m.map(r=>r.slice());
    copy[i][j]--;copy[i][to]++;
    return copy;
  }
  function interval(m,mode){
    const pool=m.flatMap((row,i)=>row.flatMap((x,j)=>Array(x).fill(i*3+j)));
    let seed=27;
    const values=[];
    for(let b=0;b<1000;b++){
      const sample=[[0,0,0],[0,0,0],[0,0,0]];
      for(let s=0;s<pool.length;s++){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const k=pool[Math.floor(seed/4294967296*pool.length)];
        sample[Math.floor(k/3)][k%3]++;
      }
      const {kappa}=analyze(sample,mode);
      if(kappa!==null)values.push(kappa);
    }
    values.sort((a,b)=>a-b);
    const count=values.length;
    const q=p=>values[Math.ceil(p*count)-1];
    return {count,low:q(.025),high:q(.975)};
  }
  return {presets,analyze,move,interval};
})();
if(typeof module!=='undefined')module.exports=GradePair;
