const Align=(()=>{
  const fixed=[[-58,-69],[51,-65],[-76,4],[70,16],[-39,69],[36,78]];
  const target=[23,-25];
  function apply([x,y],{angle,dx,dy}){
    const c=Math.cos(angle),s=Math.sin(angle);
    return [c*x-s*y+dx,s*x+c*y+dy];
  }
  const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
  function center(points){
    return [0,1].map(k=>points.reduce((sum,p)=>sum+p[k],0)/points.length);
  }
  // Orthogonal least squares restricted to a proper rotation plus translation.
  function fit(from,to){
    if(from.length!==to.length||from.length<2)throw RangeError('Need two paired points');
    const a=center(from),b=center(to);
    let dot=0,cross=0;
    from.forEach(([u,v],i)=>{
      const x=u-a[0],y=v-a[1],p=to[i][0]-b[0],q=to[i][1]-b[1];
      dot+=x*p+y*q;cross+=x*q-y*p;
    });
    if(Math.hypot(dot,cross)<1e-9)throw RangeError('Ambiguous rotation');
    const angle=Math.atan2(cross,dot);
    const [x,y]=apply(a,{angle,dx:0,dy:0});
    return {angle,dx:b[0]-x,dy:b[1]-y};
  }
  function experiment(degrees,bad,offset,omit=-1){
    const pose={angle:degrees*Math.PI/180,dx:14,dy:-9};
    const moving=fixed.map((p,i)=>{
      const [x,y]=apply(p,pose);
      return [x+(i===bad?offset:0),y];
    });
    const keep=(_,i)=>i!==omit;
    const transform=fit(moving.filter(keep),fixed.filter(keep));
    const residuals=moving.map((p,i)=>distance(apply(p,transform),fixed[i]));
    const included=residuals.filter(keep);
    const probe=apply(apply(target,pose),transform);
    return {pose,moving,transform,residuals,probe,error:distance(probe,target),
      rms:Math.sqrt(included.reduce((s,x)=>s+x*x,0)/included.length)};
  }
  return {fixed,target,fit,apply,experiment};
})();
if(typeof module!=='undefined')module.exports=Align;
