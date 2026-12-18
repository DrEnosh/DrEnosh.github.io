// A reproducible fictional claims exercise. All identifiers are opaque tokens.
const Trace = (() => {
  const signals = {
    receipt:{name:'Receipt',weight:4,color:'#ff977d'},
    account:{name:'Payout account',weight:3,color:'#b29bff'},
    device:{name:'Device',weight:1,color:'#54dacc'}
  };
  const keys=Object.keys(signals);
  const limit=10;
  function batch(seed=1) {
    let state=seed;
    function random(){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296;
    }
    const pick=n=>Math.floor(random()*n);
    const records=Array.from({length:40},(_,i)=>({
      amount:2500+pick(690)*100, day:1+pick(28),
      provider:'Site '+String.fromCharCode(65+pick(8)),
      receipt:'R-'+(400+i), account:'A-'+(600+i),device:'D-'+(200+i),
      positive:false, explanation:'Independent synthetic claim.'
    }));
    function group(indices,key,value) {
      for(const i of indices) records[i][key]=value;
    }
    function describe(indices,positive,explanation) {
      for(const i of indices) Object.assign(records[i],{positive,explanation});
    }
    // Overlapping pairs, a distractor, then a less obvious second pattern.
    group([0,1,2,3],'account','A-915');
    group([4,5,6],'account','A-932');
    group([0,4,7],'device','D-810');
    group([1,5,6],'device','D-875');
    group([0,5],'receipt','R-710');
    group([1,4],'receipt','R-712');
    group([2,6],'receipt','R-714');
    describe([0,1,2,3,4,5,6],true,'Planted cluster with overlapping payout and receipt tokens.');
    describe([7],false,'An unrelated claimant used a shared device.');
    group([8,9,10,11,12,13],'device','D-818');
    group([8,9,10,11,12,13],'provider','Site J');
    describe([8,9,10,11,12,13],false,'A fictional registration kiosk handled several claims.');
    group([14,15,16,17],'device','D-883');
    group([14,15,16],'account','A-928');
    group([15,17],'receipt','R-719');
    describe([14,15,16,17],true,'Planted secondary group linked through a common device.');
    group([18,19,20,21],'account','A-901');
    group([19,20],'device','D-845');
    describe([18,19,20,21],false,'A family plan uses a common payout account.');
    group([22,23,24],'receipt','R-723');
    group([22,23,24],'provider','Site K');
    describe([22,23,24],false,'The billing system recycled a reference during a migration.');
    group([25,26,27],'device','D-858');
    group([27,28,29],'account','A-946');
    describe([25,26,27,28,29],false,'An ordinary device overlap intersects a family account.');
    group([30,31],'device','D-879');
    group([32,33],'account','A-904');
    describe([30,31,32,33],false,'An ordinary shared token in this synthetic batch.');
    // Vary which clue disappears and which routine claim receives a coincidental match.
    records[2+pick(2)].account='A-969';
    records[34+pick(6)].device='D-883';
    for(let i=records.length-1;i>0;i--){
      const j=pick(i+1);
      [records[i],records[j]]=[records[j],records[i]];
    }
    return records.map((r,i)=>({...r,id:String(i+1).padStart(2,'0')}));
  }

  function analyze(records,enabled=keys) {
    const nodes=records.map(r=>({id:r.id,matches:{},neighbors:new Set(),score:0}));
    const edges=[];
    for(const key of keys.filter(k=>enabled.includes(k))){
      const index=new Map();
      records.forEach((r,i)=>{
        if(!r[key]) return;
        if(!index.has(r[key])) index.set(r[key],[]);
        index.get(r[key]).push(i);
      });
      for(const group of index.values()) {
        if(group.length<2) continue;
        for(const i of group) {
          const peers=group.filter(j=>i!==j);
          nodes[i].matches[key]=peers;
          nodes[i].score+=signals[key].weight;
          for(const j of peers) {
            nodes[i].neighbors.add(j);
            if(i<j) edges.push({i,j,key});
          }
        }
      }
    }
    const components=[],seen=new Set();
    nodes.forEach((node,i)=>{
      if(seen.has(i))return;
      const members=[i];
      seen.add(i);
      for(const j of members) {
        nodes[j].component=members;
        for(const neighbor of nodes[j].neighbors) if(!seen.has(neighbor)){
          seen.add(neighbor);members.push(neighbor);
        }
      }
      components.push(members);
    });
    const order=nodes.map((_,i)=>i).sort((a,b)=>nodes[b].score-nodes[a].score ||
      nodes[b].neighbors.size-nodes[a].neighbors.size || a-b);
    return {nodes,edges,components,order};
  }
  const suggest=graph=>graph.order.filter(i=>graph.nodes[i].score>0).slice(0,limit);
  function evaluate(records,selected) {
    const tp=records.filter((r,i)=>r.positive&&selected.has(i)).length;
    const total=records.filter(r=>r.positive).length;
    const fp=selected.size-tp, fn=total-tp;
    return {tp,fp,fn,tn:records.length-total-fp,precision:selected.size?tp/selected.size:0,recall:total?tp/total:0};
  }
  // Hold the enabled signals and review budget fixed. Do not fill with zero scores.
  function compareReview(records, graph, selected) {
    const ranked = suggest(graph).slice(0, selected.size);
    return {
      reviewer: evaluate(records, selected),
      automatic: ranked.length === selected.size ? evaluate(records, new Set(ranked)) : null,
      available: ranked.length
    };
  }
  return {batch,signals,keys,limit,analyze,suggest,evaluate,compareReview};
})();
if(typeof module!=='undefined') module.exports=Trace;
