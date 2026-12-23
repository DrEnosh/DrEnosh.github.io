const SlotCraft=(()=>{
  const slots=[8,9,10,11,13,14,15,16].map((hour,i)=>({
    hour,minutes:[60,30,45,30,60,45,30,60][i]
  }));
  // Duration, earliest and latest acceptable start, days already waiting.
  const requests=[
    [30,8,16,31],[30,9,14,29],[45,10,16,25],
    [60,8,9,23],[45,13,14,21],[30,14,15,19],
    [60,13,15,17],[60,16,16,15],[30,10,11,10]
  ].map(([minutes,first,last,wait],i)=>({id:'R0'+(i+1),minutes,first,last,wait}));
  function fits(r,s){
    return s.minutes>=r.minutes&&s.hour>=r.first&&s.hour<=r.last;
  }
  function better(a,b){
    return !b||a.count>b.count||(a.count===b.count&&
      (a.wait>b.wait||(a.wait===b.wait&&a.used>b.used)));
  }
  function solve(closed=[],pin=null,greedy=false){
    const memo=new Map();
    let blocked=0;
    for(const j of closed)blocked|=1<<j;
    if(pin){
      const [i,j]=pin;
      if(!requests[i]||!slots[j]||closed.includes(j)||!fits(requests[i],slots[j]))
        throw RangeError('Unavailable booking');
      blocked|=1<<j;
    }
    function visit(i,busy){
      if(i===requests.length)return {count:0,wait:0,used:0,plan:[]};
      const key=i*256+busy;
      if(memo.has(key))return memo.get(key);
      const r=requests[i];
      const choices=pin&&pin[0]===i?[pin[1]]:
        [...slots.flatMap((s,j)=>!(busy&(1<<j))&&fits(r,s)?[j]:[]),-1];
      let best;
      for(const j of choices){
        const booked=j>=0;
        const tail=visit(i+1,booked?busy|(1<<j):busy);
        const candidate={
          count:tail.count+Number(booked),wait:tail.wait+(booked?r.wait:0),
          used:tail.used+(booked?r.minutes:0),plan:[j,...tail.plan]
        };
        if(better(candidate,best))best=candidate;
        if(greedy)break;
      }
      memo.set(key,best);
      return best;
    }
    return visit(0,blocked);
  }
  return {requests,slots,fits,solve};
})();
if(typeof module!=='undefined')module.exports=SlotCraft;
