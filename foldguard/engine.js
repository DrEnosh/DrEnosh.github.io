const FoldGuard=(()=>{
  function random(seed){
    let s=seed;
    return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  }
  function shuffle(n,rand){
    const a=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function generate(noise,seed=34){
    const draw=random(seed),rows=[];
    const labels=shuffle(48,draw);
    for(let p=0;p<48;p++){
      const base=Array.from({length:6},()=>draw());
      for(let visit=1;visit<=4;visit++)rows.push({
        p,visit,y:Number(labels[p]<24),x:base.map(v=>v+noise*(draw()-.5))
      });
    }
    return rows;
  }
  function assign(rows,grouped,seed){
    const order=shuffle(grouped?48:rows.length,random(seed));
    return rows.map((r,i)=>order[grouped?r.p:i]%4);
  }
  function distance(a,b){
    return a.x.reduce((d,x,i)=>d+(x-b.x[i])**2,0);
  }
  function evaluate(rows,folds){
    const predictions=rows.map((row,i)=>{
      let best=Infinity,neighbor=-1,seen=false;
      rows.forEach((other,j)=>{
        if(folds[j]===folds[i])return;
        if(other.p===row.p)seen=true;
        const d=distance(row,other);
        if(d<best){best=d;neighbor=j;}
      });
      if(neighbor<0)throw RangeError('No training rows');
      return {neighbor,seen,correct:row.y===rows[neighbor].y,distance:Math.sqrt(best)};
    });
    const count=k=>predictions.filter(r=>r[k]).length;
    return {folds,predictions,seen:count('seen'),accuracy:count('correct')/rows.length};
  }
  function audit(noise,seed){
    const rows=generate(noise);
    return {rows,visit:evaluate(rows,assign(rows,false,seed)),person:evaluate(rows,assign(rows,true,seed))};
  }
  return {generate,assign,evaluate,audit};
})();
if(typeof module!=='undefined')module.exports=FoldGuard;
