const NoteScope=(()=>{
  const notes=[
    'Discharge desk called the ward. Discharge forms are ready. File the discharge summary with the discharge checklist.',
    'Arrange wheelchair transport before discharge. Confirm pickup at the east exit.',
    'Discharge delayed until a ride with a wheelchair ramp is booked.',
    'Transport delivered a spare wheelchair to the repair desk.',
    'Book an interpreter for the imaging visit on Monday.',
    'Imaging moved upstairs. Update the imaging sign and print new imaging maps for the imaging desk.',
    'Language support requested for the scan. Reserve an interpreter.',
    'Interpreter request cancelled for the billing call.',
    'Forward the outside scan report to the referral desk.',
    'Referral accepted. The referral desk will call when a referral slot opens.',
    'Send the external imaging report with the referral packet after checking the destination.',
    'Return the borrowed monitor to the equipment desk.',
    'Equipment pickup arranged. A courier will collect the loan monitor after lunch.',
    'Monitor the pickup queue. Call transport when the pickup area clears.',
    'File the transport report. No referral documents need to move.',
    'Collect the loan device from the ward. It is the last display on the equipment register.'
  ];
  const queries=[
    {text:'wheelchair discharge',goal:'Arrange accessible travel home',ids:[2,3]},
    {text:'imaging interpreter',goal:'Arrange language support for a scan',ids:[5,7]},
    {text:'referral report',goal:'Send an external report for referral',ids:[9,11]},
    {text:'monitor pickup',goal:'Recover a loaned display',ids:[12,13,16]}
  ];
  function words(text){return text.toLowerCase().match(/[a-z0-9]+/g)||[]}
  // Index only the document text. Judgments enter after ranking.
  function index(texts){
    const df=new Map();
    const docs=texts.map((text,i)=>{
      const tokens=words(text),tf=new Map();
      for(const t of tokens)tf.set(t,(tf.get(t)||0)+1);
      for(const t of tf.keys())df.set(t,(df.get(t)||0)+1);
      return {id:i+1,text,tf,length:tokens.length};
    });
    const n=docs.length;
    const mean=docs.reduce((sum,d)=>sum+d.length,0)/n||1;
    function rank(query,method='bm25',b=.75){
      if(!['bm25','count'].includes(method)||!Number.isFinite(b)||b<0||b>1)
        throw RangeError('Invalid retrieval settings');
      const terms=[...new Set(words(query))];
      return docs.map(({id,text,tf,length})=>{
        const norm=1.2*(1-b+b*length/mean);
        const contributions=terms.map(term=>{
          const hits=tf.get(term)||0, freq=df.get(term)||0;
          const idf=Math.log(1+(n-freq+.5)/(freq+.5));
          const value=method==='count'?hits:hits?idf*hits*2.2/(hits+norm):0;
          return {term,hits,value};
        });
        const score=contributions.reduce((s,c)=>s+c.value,0);
        return {id,text,score,contributions};
      }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.id-b.id);
    }
    return rank;
  }
  function evaluate(ranking,ids,k){
    if(!Number.isInteger(k)||k<1||!ids.length)throw RangeError('Need a cutoff and a reference set');
    const top=ranking.slice(0,k), retrieved=new Set(top.map(r=>r.id));
    const first=top.findIndex(r=>ids.includes(r.id));
    const missed=ids.filter(id=>!retrieved.has(id));
    return {top,missed,recall:1-missed.length/ids.length,rr:first<0?0:1/(first+1)};
  }
  const search=index(notes);
  function benchmark(method,b,k){
    const rows=queries.map(q=>evaluate(search(q.text,method,b),q.ids,k));
    const avg=key=>rows.reduce((sum,r)=>sum+r[key],0)/rows.length;
    return {rows,recall:avg('recall'),mrr:avg('rr')};
  }
  return {notes,queries,words,index,evaluate,benchmark};
})();
if(typeof module!=='undefined')module.exports=NoteScope;
