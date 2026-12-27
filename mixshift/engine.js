const MixShift=(()=>{
  // Shares and rates are on a 0–100 scale. Each book contains 10,000 claims.
  function book(share,outpatient,inpatient){
    if(![share,outpatient,inpatient].every(x=>Number.isInteger(x)&&x>=0&&x<=100))
      throw RangeError('Use whole percentages between 0 and 100');
    const rows=[outpatient,inpatient].map((rate,i)=>{
      const weight=i?share:100-share;
      return {weight,rate,claims:weight*100,denied:weight*rate};
    });
    return {rows,rate:(rows[0].denied+rows[1].denied)/100};
  }
  function compare(a,b){
    const parts=a.rows.map((x,i)=>{
      const y=b.rows[i];
      return {
        mix:(y.weight-x.weight)*(x.rate+y.rate)/200,
        rate:(y.rate-x.rate)*(x.weight+y.weight)/200,
        standardized:x.weight*y.rate/100
      };
    });
    const sum=k=>parts.reduce((s,x)=>s+x[k],0);
    const change=b.rate-a.rate;
    const reversed=b.rows.every((r,i)=>(r.rate-a.rows[i].rate)*change<0);
    const [lo,hi]=b.rows.map(r=>r.rate);
    const cross=hi===lo?null:100*(a.rate-lo)/(hi-lo);
    return {parts,change,reversed,mix:sum('mix'),rate:sum('rate'),standardized:sum('standardized'),
      crossing:cross!==null&&cross>=0&&cross<=100?cross:null};
  }
  return {book,compare};
})();
if(typeof module!=='undefined')module.exports=MixShift;
