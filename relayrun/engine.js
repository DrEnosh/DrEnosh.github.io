// Synthetic district. Vertex numbers run west to east, then north to south.
const Relay = (() => {
  const origin=24;
  const clinics=[
    {name:'Juniper',at:9,due:81},
    {name:'Museum',at:3,due:69},
    {name:'Eastgate',at:14,due:57},
    {name:'Cedar',at:31,due:48},
    {name:'Marina',at:45,due:37},
    {name:'Orchard',at:42,due:28}
  ];
  const service=3;
  function streets(closure,rush){
    const edges=[];
    function add(a,b,bridge){
      const x=a%8, y=Math.floor(a/8);
      const slow=rush && x>=2 && x<=5 && y>=1 && y<=4;
      const time=bridge?6:2+(a*11+b*3)%3;
      edges.push({a,b,bridge,slow,minutes:time+(slow?3:0),closed:!!bridge&&bridge===closure});
    }
    for(let i=0;i<48;i++){
      if(i<40)add(i,i+8);
      if(i%8===3){
        const crossing={11:'north',27:'central',43:'south'}[i];
        if(crossing)add(i,i+1,crossing);
      }else if(i%8<7)add(i,i+1);
    }
    return edges;
  }
  function shortest(edges,start){
    const adj=Array.from({length:48},()=>[]);
    for(const {a,b,closed,minutes} of edges)if(!closed){
      adj[a].push([b,minutes]);adj[b].push([a,minutes]);
    }
    const dist=adj.map(()=>Infinity),prev=[],seen=new Set();
    dist[start]=0;
    while(true){
      let v=-1;
      for(let i=0;i<dist.length;i++)
        if(!seen.has(i)&&dist[i]<Infinity&&(v===-1||dist[i]<dist[v]))v=i;
      if(v===-1)break;
      seen.add(v);
      for(const [next,cost] of adj[v])if(dist[next]>dist[v]+cost){
        dist[next]=dist[v]+cost;
        prev[next]=v;
      }
    }
    return dest=>{
      if(!Number.isFinite(dist[dest]))throw new Error('Unreachable destination');
      const path=[dest];
      while(path[0]!==start)path.unshift(prev[path[0]]);
      return {path,time:dist[dest]};
    };
  }
  function network(closure='none',rush=false){
    const edges=streets(closure,rush);
    const stops=[origin,...clinics.map(c=>c.at)];
    const routes=new Map(stops.map(s=>[s,shortest(edges,s)]));
    return {edges,trip:(from,to)=>routes.get(from)(to)};
  }
  function plan(net,order,delay=0){
    if(order.length!==clinics.length||new Set(order).size!==clinics.length||
       order.some(i=>!Number.isInteger(i)||!clinics[i]))throw new Error('Visit every clinic once');
    let at=origin,t=delay,late=0,missed=0;
    const steps=order.map(i=>{
      const c=clinics[i],leg=net.trip(at,c.at);
      t+=leg.time;
      const arrival=t,over=Math.max(0,t-c.due);
      late+=over;if(over)missed++;
      t+=service;at=c.at;
      return {...c,...leg,arrival,over};
    });
    const home=net.trip(at,origin);
    return {steps,order:order.slice(),missed,late,home,end:t+home.time};
  }
  function nearest(net){
    const left=clinics.map((c,i)=>i),route=[];
    let at=origin;
    while(left.length){
      left.sort((a,b)=>net.trip(at,clinics[a].at).time-net.trip(at,clinics[b].at).time||a-b);
      const i=left.shift();
      route.push(i);at=clinics[i].at;
    }
    return route;
  }
  function optimize(net,delay=0){
    let best,checked=0;
    function visit(prefix,left){
      if(!left.length){
        const p=plan(net,prefix,delay);
        checked++;
        if(!best||p.missed<best.missed||
           (p.missed===best.missed && (p.late<best.late||
           (p.late===best.late && p.end<best.end))))best=p;
        return;
      }
      for(const i of left)visit([...prefix,i],left.filter(j=>j!==i));
    }
    visit([],clinics.map((_,i)=>i));
    return {...best,checked};
  }
  function crossings(order,rush=false,delay=0){
    return ['none','north','central','south'].map(closure=>{
      const route=plan(network(closure,rush),order,delay);
      return {closure,onTime:clinics.length-route.missed,late:route.late,duration:route.end-delay};
    });
  }
  return {origin,clinics,network,shortest,plan,nearest,optimize,crossings};
})();
if(typeof module!=='undefined')module.exports=Relay;
