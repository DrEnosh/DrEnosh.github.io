const MaskBench=(()=>{
  const n=128;
  function field(shift,island){
    const target=[],scores=[],scan=[];
    for(let i=0;i<n*n;i++){
      const x=i%n,y=Math.floor(i/n);
      const shape=u=>Math.hypot((u-57)/28,(y-64)/34)+.09*Math.sin((u+y)/9)+.05*Math.cos(y/5);
      const d=shape(x);
      target.push(d<=1);
      const main=1/(1+Math.exp(9*(shape(x-shift)-1.08)));
      scores.push(Math.max(main,island ? .94*Math.exp(-((x-109)**2+(y-25)**2)/50):0));
      const body=Math.hypot((x-64)/58,(y-64)/61);
      scan.push(body>1?15:Math.round(67+35*Math.sin(body*10)+78/(1+Math.exp((d-1)*18))+16*Math.sin(i*i)));
    }
    return {target,scores,scan};
  }
  function edge(mask,width){
    const points=[];
    mask.forEach((v,i)=>{
      const x=i%width;
      if(v&&(!x||x===width-1||!mask[i-width]||!mask[i+width]||!mask[i-1]||!mask[i+1]))
        points.push([x,Math.floor(i/width)]);
    });
    return points;
  }
  function distances(a,b){
    return a.map(([x,y])=>{
      let min=Infinity;
      for(const [u,v] of b)min=Math.min(min,(u-x)**2+(v-y)**2);
      return Math.sqrt(min);
    });
  }
  function compare(truth,pred,width,tolerance){
    let hit=0,extra=0,miss=0;
    truth.forEach((v,i)=>{
      if(v&&pred[i])hit++;
      else if(v)miss++;
      else if(pred[i])extra++;
    });
    const a=edge(truth,width),b=edge(pred,width);
    const ds=a.length&&b.length?[...distances(a,b),...distances(b,a)]:[];
    return {hit,extra,miss,dice:hit?2*hit/(2*hit+extra+miss):Number(!extra&&!miss),
      surface:ds.length?ds.filter(d=>d<=tolerance).length/ds.length:Number(!a.length&&!b.length),
      worst:ds.length?Math.max(...ds):null};
  }
  function best({target,scores}){
    const total=target.filter(Boolean).length;
    let winner={dice:-1};
    for(let t=10;t<=90;t+=5){
      let hit=0,count=0;
      scores.forEach((s,i)=>{if(s>=t/100){count++;if(target[i])hit++;}});
      const dice=2*hit/(total+count);
      if(dice>winner.dice)winner={dice,t};
    }
    return winner;
  }
  return {n,field,edge,compare,best};
})();
if(typeof module!=='undefined')module.exports=MaskBench;
