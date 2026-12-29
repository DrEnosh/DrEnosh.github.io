const CoverPath=(()=>{
  const claims=[
    {month:'Aug',service:'Visit',amount:350},
    {month:'Sep',service:'Imaging',amount:1050},
    {month:'Nov',service:'Procedure',amount:4800},
    {month:'Dec',service:'Therapy',amount:3000},
    {month:'Jan',service:'Follow-up',amount:700},
    {month:'Mar',service:'Imaging',amount:2200}
  ];
  // Amounts are integer credits. Rounding happens separately on each claim.
  function settle(amounts,deductible,share,cap,renewAt){
    if(![...amounts,deductible,share,cap,renewAt].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000)
       ||share>100||cap<deductible||renewAt>amounts.length)throw RangeError('Invalid fictional benefit inputs');
    let remaining=deductible,spent=0;
    const rows=amounts.map((amount,i)=>{
      const renewal=i===renewAt;
      if(renewal){remaining=deductible;spent=0;}
      const before=spent,opening=remaining;
      const upfront=Math.min(amount,remaining);
      const raw=Math.round((amount-upfront)*share/100);
      const coinsurance=Math.min(raw,cap-spent-upfront);
      const member=upfront+coinsurance;
      remaining-=upfront;
      spent+=member;
      return {amount,renewal,opening,before,upfront,raw,coinsurance,member,plan:amount-member,
        remaining,spent,room:cap-spent};
    });
    const total=key=>rows.reduce((s,r)=>s+r[key],0);
    return {rows,member:total('member'),plan:total('plan'),amount:total('amount')};
  }
  function compare(amounts,deductible,share,cap){
    const continuous=settle(amounts,deductible,share,cap,amounts.length);
    const january=settle(amounts,deductible,share,cap,4);
    return {continuous,january,difference:january.member-continuous.member};
  }
  return {claims,settle,compare};
})();
if(typeof module!=='undefined')module.exports=CoverPath;
