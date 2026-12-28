const TurnPlan=(()=>{
  // Minutes from 08:00. Earliest availability is a hard constraint.
  const bookings=[
    {id:'A',kit:'Blue',ready:0,target:0,duration:40},
    {id:'B',kit:'Gold',ready:0,target:50,duration:25},
    {id:'C',kit:'Blue',ready:20,target:85,duration:35},
    {id:'D',kit:'Rose',ready:60,target:130,duration:30},
    {id:'E',kit:'Gold',ready:85,target:170,duration:45},
    {id:'F',kit:'Rose',ready:100,target:225,duration:20}
  ];
  function schedule(order,extra,weight){
    if(!Number.isFinite(extra)||extra<0||!Number.isFinite(weight)||weight<0)
      throw RangeError('Costs must be finite and nonnegative');
    let finish=0,late=0,idle=0,changes=0,turnover=0,previous;
    const rows=order.map(job=>{
      const changed=previous!==undefined&&previous!==job.kit;
      const setup=previous===undefined?0:5+(changed?extra:0);
      const wait=Math.max(0,job.ready-finish-setup);
      const start=finish+setup+wait;
      const delay=Math.max(0,start-job.target);
      previous=job.kit;
      late+=delay;idle+=wait;changes+=Number(changed);turnover+=setup;
      finish=start+job.duration;
      return {...job,setup,wait,start,delay,finish};
    });
    return {rows,finish,late,idle,changes,turnover,score:finish+weight*late};
  }
  function optimize(extra,weight,first=''){
    if(first&&!bookings.some(b=>b.id===first))throw RangeError('Unknown first booking');
    let best=null,checked=0;
    function visit(order,remaining){
      if(!remaining.length){
        const plan=schedule(order,extra,weight);
        checked++;
        if(!best||plan.score<best.score||
           (plan.score===best.score&&plan.late<best.late))best=plan;
        return;
      }
      for(const job of remaining){
        if(first&&!order.length&&first!==job.id)continue;
        visit([...order,job],remaining.filter(j=>j!==job));
      }
    }
    visit([],bookings);
    const baseline=schedule(first?[...bookings.filter(j=>j.id===first),...bookings.filter(j=>j.id!==first)]:bookings,extra,weight);
    return {baseline,best,checked};
  }
  return {bookings,schedule,optimize};
})();
if(typeof module!=='undefined')module.exports=TurnPlan;
