const ClaimLag=(()=>{
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'];
  function generate(slow){
    return [810,920,870,1040,990,1150,1080,1250].map((total,i)=>{
      const pattern=slow&&i>=4?[.24,.48,.70,.88,.97,1]:[.46,.73,.87,.95,.99,1];
      return pattern.map((v,j)=>Math.round(total*(v+(j<4 ? .018*Math.sin(i*5+j):0))));
    });
  }
  // Only the observed prefix of each cohort may enter the estimator.
  function estimate(rows,window){
    if(rows.length<6||!Number.isInteger(window)||window<1)throw RangeError('Insufficient history');
    const links=[];
    for(let j=0;j<5;j++){
      const pairs=rows.filter(row=>row.length>j+1).slice(-window);
      const sum=k=>pairs.reduce((s,row)=>s+row[k],0);
      if(!sum(j))throw RangeError('Missing development base');
      links.push({factor:sum(j+1)/sum(j),pairs:pairs.length});
    }
    const projections=rows.map(row=>{
      const curve=row.slice();
      while(curve.length<6)curve.push(curve.at(-1)*links[curve.length-1].factor);
      return curve;
    });
    const paid=rows.reduce((s,r)=>s+r.at(-1),0);
    const ultimate=projections.reduce((s,r)=>s+r.at(-1),0);
    return {links,projections,paid,ultimate,pending:ultimate-paid};
  }
  function run(slow,cutoff,window){
    const full=generate(slow).slice(0,cutoff);
    const rows=full.map((row,i)=>row.slice(0,cutoff-i));
    const fit=estimate(rows,window);
    const actual=full.reduce((s,r)=>s+r.at(-1),0);
    return {...fit,full,rows,actual,error:fit.ultimate-actual};
  }
  function backtest(slow,cutoff){
    if(!Number.isInteger(cutoff)||cutoff<6||cutoff>8)throw RangeError('Unsupported cutoff');
    return [8,4,2].map(window=>{
      const errors=[];
      for(let month=6;month<=cutoff;month++)errors.push(run(slow,month,window).error);
      const mae=errors.reduce((sum,e)=>sum+Math.abs(e),0)/errors.length;
      return {window,errors,mae};
    });
  }
  return {months,generate,estimate,run,backtest};
})();
if(typeof module!=='undefined')module.exports=ClaimLag;
