const PathWeave=(()=>{
  function generate(seed=93){
    let state=seed;
    const draw=n=>Math.floor(n*((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296));
    const log=[];
    for(let i=0;i<120;i++){
      const site=i%2?'Lake':'Hill',id='V'+(101+i);
      const route=['Desk','Intake','Consult'];
      if(draw(100)<(site==='Hill'?48:30))route.push('Imaging','Review');
      if(draw(100)<20)route.push('Desk','Intake');
      route.push('Exit');
      let end=480+draw(330);
      route.forEach((step,j)=>{
        const delay={Consult:site==='Lake'?26:10,Imaging:32,Review:17,Intake:8}[step]||4;
        const start=end+(j?delay+draw(14):0);
        end=start+({Consult:15,Imaging:12,Review:8}[step]||3)+draw(6);
        log.push({id,site,step,start,end});
      });
    }
    return log.sort((a,b)=>a.start-b.start);
  }
  function traces(log,site='All'){
    const grouped=new Map();
    for(const e of log){
      if(site!=='All'&&e.site!==site)continue;
      if(!grouped.has(e.id))grouped.set(e.id,[]);
      grouped.get(e.id).push(e);
    }
    return Array.from(grouped,([id,events])=>{
      events.sort((a,b)=>a.start-b.start);
      const gaps=events.slice(1).map((e,i)=>{
        const wait=e.start-events[i].end;
        if(wait<0)throw RangeError('Overlapping steps');
        return {key:events[i].step+' → '+e.step,wait};
      });
      const names=events.map(e=>e.step);
      return {id,site:events[0].site,events,gaps,repeat:new Set(names).size<names.length,
        duration:events.at(-1).end-events[0].start};
    });
  }
  function median(values){
    const x=values.slice().sort((a,b)=>a-b);
    return (x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2;
  }
  function summarize(visits){
    const edges=new Map();
    for(const v of visits)for(const {key,wait} of v.gaps){
      if(!edges.has(key))edges.set(key,[]);
      edges.get(key).push(wait);
    }
    return Array.from(edges,([key,values])=>({key,count:values.length,median:median(values),
      total:values.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.total-a.total);
  }
  function scenario(visits,key,cap){
    if(!visits.length||!Number.isFinite(cap)||cap<0)throw RangeError('Invalid simulation');
    const rows=visits.map(v=>{
      const saved=v.gaps.reduce((s,g)=>s+(g.key===key?Math.max(0,g.wait-cap):0),0);
      return {...v,saved,adjusted:v.duration-saved};
    });
    return {rows,before:median(rows.map(v=>v.duration)),after:median(rows.map(v=>v.adjusted)),
      affected:rows.filter(v=>v.saved>0).length,saved:rows.reduce((s,v)=>s+v.saved,0)};
  }
  return {generate,traces,median,summarize,scenario};
})();
if(typeof module!=='undefined')module.exports=PathWeave;
