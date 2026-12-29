// Spans use zero-based, half-open token intervals.
const SpanCheck=(()=>{
  const types=['Service','Place','Time'];
  const examples=[
    {name:'Boundary drift',text:'Book the follow-up scan at North Wing next Monday',
      gold:[[2,4,0],[5,7,1],[7,9,2]],pred:[[3,4,0],[5,7,1],[7,8,2]]},
    {name:'Duplicate request',text:'Arrange a transport review at the transfer desk this afternoon',
      gold:[[2,4,0],[6,8,1],[8,10,2]],pred:[[2,4,0],[3,4,0],[6,8,0],[8,10,2]]},
    {name:'Competing phrases',text:'Schedule hearing test and vision screening at West Annex tomorrow',
      gold:[[1,3,0],[4,6,0],[7,9,1],[9,10,2]],pred:[[1,6,0],[1,2,0],[7,9,1]]}
  ];
  function overlap([a,b],[c,d]){
    return Math.max(0,Math.min(b,d)-Math.max(a,c))/(Math.max(b,d)-Math.min(a,c));
  }
  function score(gold,pred,threshold,typed=true){
    if(!Number.isFinite(threshold)||threshold<=0||threshold>1)throw RangeError('Invalid minimum overlap');
    for(const [a,b] of [...gold,...pred])
      if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=b)throw RangeError('Invalid interval');
    // Enumerate partial one-to-one assignments. Prioritize count, then total IoU.
    let best={pairs:[],sum:0};
    function visit(i,used,pairs,sum){
      if(i===pred.length){
        if(pairs.length>best.pairs.length||(pairs.length===best.pairs.length&&sum>best.sum))
          best={pairs,sum};
        return;
      }
      gold.forEach((ref,j)=>{
        if(used.has(j)||(typed&&ref[2]!==pred[i][2]))return;
        const iou=overlap(ref,pred[i]);
        if(iou<threshold)return;
        used.add(j);
        visit(i+1,used,[...pairs,{i,j,iou}],sum+iou);
        used.delete(j);
      });
      visit(i+1,used,pairs,sum);
    }
    visit(0,new Set(),[],0);
    const hits=best.pairs.length,n=gold.length+pred.length;
    return {...best,hits,precision:pred.length?hits/pred.length:null,
      recall:gold.length?hits/gold.length:null,f1:n?2*hits/n:null,
      missed:gold.map((_,j)=>j).filter(j=>!best.pairs.some(p=>p.j===j))};
  }
  return {examples,types,overlap,score};
})();
if(typeof module!=='undefined')module.exports=SpanCheck;
