const SliceDeck=(()=>{
  const size=97, end=size-1;
  // Synthetic ellipsoid, paired cavities, a slanted rod and small bright bead.
  function reference(x,y,z){
    const u=x-48,v=y-48,w=z-48;
    const radius=(u/42)**2+(v/36)**2+(w/44)**2;
    if(radius>1)return 8;
    if(radius>.87)return 192;
    if((x-63)**2+(y-47)**2+(z-54)**2<=16)return 255;
    if((u-.45*w)**2+(v-14)**2<25)return 205;
    if(((Math.abs(u)-16)/12)**2+(v/19)**2+(w/26)**2<1)return 36;
    return 92+Math.round(28*(1-radius));
  }
  function stack(step){
    if(!Number.isInteger(step)||step<1||end%step)throw RangeError('Spacing must divide 96');
    const count=end/step+1;
    const data=new Uint8Array(count*size*size);
    let i=0;
    for(let z=0;z<=end;z+=step)for(let y=0;y<size;y++)for(let x=0;x<size;x++)
      data[i++]=reference(x,y,z);
    function sample(x,y,z,linear){
      const layer=z/step, lower=Math.floor(layer), t=layer-lower;
      const offset=(lower*size+y)*size+x;
      if(!t)return data[offset];
      const a=data[offset],b=data[offset+size*size];
      return linear?a+(b-a)*t:t<.5?a:b;
    }
    return {sample,count};
  }
  // Axes in screen order, then fixed coordinate.
  const axes=[[0,1,2],[0,2,1],[1,2,0]];
  function plane(volume,view,point,linear){
    const [horizontal,vertical,fixed]=axes[view];
    const pixels=new Uint8ClampedArray(size*size),errors=new Uint8ClampedArray(size*size);
    const pos=point.slice();
    let sum=0,i=0;
    for(let row=0;row<size;row++){
      pos[vertical]=row;
      for(let col=0;col<size;col++){
        pos[horizontal]=col;
        const [x,y,z]=pos;
        const value=volume.sample(x,y,z,linear);
        const diff=Math.abs(value-reference(x,y,z));
        pixels[i]=value;errors[i++]=diff;sum+=diff;
      }
    }
    return {pixels,errors,mae:sum/i,level:point[fixed]};
  }
  return {size,axes,reference,stack,plane};
})();
if(typeof module!=='undefined')module.exports=SliceDeck;
