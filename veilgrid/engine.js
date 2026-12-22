const Veil = (() => {
  // Widths divide the full domains. Zone numbers are fictional contiguous areas.
  const dimensions = [
    {key:'age', name:'Age', base:20, widths:[1,5,10,20,60],
      labels:['Exact age','5 years','10 years','20 years','Any age']},
    {key:'zone', name:'Location', base:1, widths:[1,2,4,8],
      labels:['8 zones','4 districts','2 regions','All areas']},
    {key:'week', name:'Visit date', base:1, widths:[1,3,6,12],
      labels:['By week','3 weeks','6 weeks','All weeks']}
  ];
  function generate(seed=17) {
    let state=seed;
    const rand=n=>Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*n);
    return Array.from({length:180},()=>({
      age:20+rand(60),zone:1+rand(8),week:1+rand(12),
      service:['Imaging','Rehab','Consult','Review'][rand(4)]
    }));
  }
  function label(value,dim,level){
    const w=dim.widths[level];
    if(w===dim.widths.at(-1))return dim.labels[level];
    const first=dim.base+Math.floor((value-dim.base)/w)*w;
    const prefix={age:'',zone:'Z',week:'W'}[dim.key];
    return prefix+first+(w===1?'':'–'+(first+w-1));
  }
  function evaluate(records,levels,k,minTypes=1) {
    if(![1,2,3,4].includes(minTypes))throw new RangeError("Invalid service minimum");
    if(!records.length||!Number.isInteger(k)||k<2||k>records.length||
      levels.length!==3||dimensions.some((d,i)=>!d.widths[levels[i]]))throw new RangeError('Invalid policy');
    const groups=new Map();
    for(const record of records){
      const values=dimensions.map((d,i)=>label(record[d.key],d,levels[i]));
      const key=values.join(' · ');
      if(!groups.has(key))groups.set(key,{key,values,services:[]});
      groups.get(key).services.push(record.service);
    }
    const classes=Array.from(groups.values()).sort((a,b)=>a.services.length-b.services.length||a.key.localeCompare(b.key));
    let hidden=0, uniform=0;
    for(const c of classes){
      c.size=c.services.length;
      c.types=new Set(c.services).size;
      c.hidden=c.size<k||c.types<minTypes;
      if(c.hidden)hidden+=c.size;
      else if(c.types===1)uniform++;
    }
    const retained=records.length-hidden;
    const detail=dimensions.reduce((s,d,i)=>s+(1-(d.widths[levels[i]]-1)/(d.widths.at(-1)-1)),0)/3;
    return {classes,hidden,uniform,retained,levels:levels.slice(),k,utility:detail*retained/records.length};
  }
  function optimize(records,k,maxPercent,minTypes=1) {
    if(!(maxPercent>=0&&maxPercent<=100))throw new RangeError('Invalid budget');
    let best=null,checked=0;
    for(const a of dimensions[0].widths.keys())
      for(const z of dimensions[1].widths.keys())
        for(const w of dimensions[2].widths.keys()){
          const p=evaluate(records,[a,z,w],k,minTypes);
          checked++;
          if(p.hidden*100>records.length*maxPercent)continue;
          if(!best||p.utility>best.utility||(p.utility===best.utility&&p.hidden<best.hidden))best=p;
        }
    if(!best)throw new RangeError('No feasible release');
    return {...best,checked};
  }
  function release(result) {
    return result.classes.filter(g=>!g.hidden).flatMap(g=>g.services.map(s=>[...g.values,s]));
  }
  return {dimensions,generate,evaluate,optimize,release};
})();
if(typeof module!=='undefined')module.exports=Veil;
