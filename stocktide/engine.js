// One kit type, integer quantities. Day 1 starts with two dated lots.
const StockTide=(()=>{
  const base=[12,11,16,14,12,6,5,15,13,18,12,15,7,4,11,14,15,16,13,8,5,12,18,15,11,14,6,4];
  const defaults={rule:'fifo',scenario:'steady',lead:2,point:25,batch:45};
  function demand(scenario){
    return base.map((v,i)=>scenario==='surge'&&i>=9&&i<15?v+12:
      scenario==='quiet'?Math.ceil(v*.65):v);
  }
  function issue(lots,need,rule){
    const queue=lots.map(l=>({...l}));
    if(rule==='fefo')queue.sort((a,b)=>a.last-b.last||a.arrived-b.arrived);
    const used=[];
    for(const l of queue){
      const units=Math.min(l.qty,need);
      if(units)used.push({id:l.id,units});
      l.qty-=units;
      need-=units;
    }
    return {lots:queue.filter(l=>l.qty),used,missed:need};
  }
  const sum=lots=>lots.reduce((s,l)=>s+l.qty,0);
  function run(settings){
    const {rule,scenario,lead,point,batch}={...defaults,...settings};
    if(!['fifo','fefo'].includes(rule)||!['steady','surge','quiet'].includes(scenario)||
      ![lead,point,batch].every(Number.isInteger)||lead<1||point<0||batch<1)
      throw RangeError('Invalid plan');
    const requests=demand(scenario);
    let lots=[{id:'A',arrived:-1,last:8,qty:28},{id:'B',arrived:0,last:1,qty:15}];
    const orders=[],days=[];
    let missed=0,expired=0,held=0;
    for(const [i,need] of requests.entries()){
      const day=i+1;
      const delivery=orders.find(o=>o.arrived===day);
      if(delivery)lots.push(delivery);
      const result=issue(lots,need,rule);
      const waste=sum(result.lots.filter(l=>l.last===day));
      lots=result.lots.filter(l=>l.last>day);
      const stock=sum(lots);
      let transit=sum(orders.filter(o=>o.arrived>day));
      const order=stock+transit<=point&&day+lead<=requests.length?batch:0;
      if(order){
        const arrived=day+lead;
        // Every third day the supplier only offers a short-dated lot.
        orders.push({arrived,id:'L'+arrived,last:arrived+(arrived%3===0?1:8),qty:batch});
        transit+=batch;
      }
      missed+=result.missed;
      expired+=waste;
      held+=stock;
      days.push({day,need,stock,waste,missed:result.missed,delivery,order,transit,lots,used:result.used});
    }
    const total=requests.reduce((a,b)=>a+b);
    const cost=missed*120+expired*35+held+orders.length*60;
    return {days,missed,expired,held,orders:orders.length,cost,fill:1-missed/total,total};
  }
  function stress(plan){
    const costs=['steady','surge','quiet'].map(scenario=>run({...plan,scenario}).cost);
    return {costs,worst:Math.max(...costs),sum:costs.reduce((a,b)=>a+b,0)};
  }
  function optimize(settings,robust=false){
    let best=null;
    for(const rule of ['fifo','fefo'])for(let point=0;point<=80;point+=5)
      for(let batch=10;batch<=80;batch+=5){
        const plan={...settings,rule,point,batch};
        if(robust){
          const {worst,sum}=stress(plan);
          if(!best||worst<best.worst||(worst===best.worst&&sum<best.sum))
            best={plan,worst,sum};
          continue;
        }
        const {cost,missed}=run(plan);
        if(!best||cost<best.cost||(cost===best.cost&&missed<best.missed))
          best={plan,cost,missed};
      }
    return best;
  }
  return {run,issue,demand,defaults,optimize,stress};
})();
if(typeof module!=='undefined')module.exports=StockTide;
