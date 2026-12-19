// Parallel-beam tomography of additive ellipses in normalized coordinates.
// Each row describes [density, radiusX, radiusY, centreX, centreY, rotationDegrees].
const Tomography = (() => {
  const tau = Math.PI * 2;
  const ring = (n, radius, size, value) => Array.from({length:n}, (_, i) => {
    const a = i * tau / n;
    return [value,size,size,radius*Math.cos(a),radius*Math.sin(a),0];
  });
  const models = {
    atlas: [
      [.95,.718,.91,0,0,0],[-.67,.661,.843,0,.012,0],
      [.12,.53,.73,0,.002,0],[-.13,.026,.65,0,-.01,0],
      [-.2,.14,.32,-.214,.01,-22],[-.2,.14,.32,.214,.01,22],
      [.18,.14,.24,0,-.385,0],[.08,.082,.124,0,-.39,0],
      [.17,.26,.13,0,.465,0],[-.18,.045,.045,-.1,.455,0],
      [-.18,.045,.045,.1,.455,0],[.27,.08,.07,.39,-.284,0],
      [.14,.045,.045,-.385,-.28,0],[.15,.055,.09,0,.65,0]
    ],
    orbit: [[.64,.87,.87,0,0,0],[-.46,.81,.81,0,0,0],
      ...ring(12,.63,.088,.63),...ring(8,.374,.064,.43),
      [.78,.22,.22,0,0,0],[-.65,.16,.16,0,0,0],[.34,.07,.07,0,0,0]],
    resolution: [[.3,.89,.89,0,0,0],...Array.from({length:6},(_,i)=>{
      const angle = i * tau / 6, r = .082 - i*.012;
      const out = [];
      for(let u=0;u<=i+2;u++) for(let v=0;v<=u;v++){
        const x = .22 + u * r * 2.65, y = (v-u/2)*r*2.9;
        out.push([.65,r,r,x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),0]);
      }
      return out;
    }).flat()]
  };
  const coord = (i,n) => (2*i+1)/n - 1;
  const rad = a => a*Math.PI/180;

  function reference(model,n) {
    const pixels = new Float64Array(n*n);
    for(const [value,a,b,cx,cy,rotation] of model) {
      const co = Math.cos(rad(rotation)), si = Math.sin(rad(rotation));
      for(let j=0;j<n;j++) {
        const y = coord(j,n)-cy;
        for(let i=0;i<n;i++) {
          const x = coord(i,n)-cx;
          if (((x*co+y*si)/a)**2 + ((y*co-x*si)/b)**2 <= 1) pixels[j*n+i] += value;
        }
      }
    }
    return pixels;
  }

  function project(model,n,angles,noise=0) {
    const rows = [];
    let seed = 327;
    function random() {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return (seed+.5)/4294967296;
    }
    for (let k=0; k<angles; k++) {
      const theta = k*Math.PI/angles;
      const row = new Float64Array(n);
      for(const [value,a,b,cx,cy,rot] of model) {
        const offset = cx*Math.cos(theta) + cy*Math.sin(theta);
        const width = Math.hypot(a*Math.cos(theta-rad(rot)), b*Math.sin(theta-rad(rot)));
        const scale = value*2*a*b/width;
        for(let i=0;i<n;i++) {
          const t = (coord(i,n)-offset)/width;
          if(Math.abs(t)<1) row[i] += scale*Math.sqrt(1-t*t);
        }
      }
      if(noise) for(let i=0;i<n;i++) {
        row[i] += noise * Math.sqrt(-2*Math.log(random())) * Math.cos(tau*random());
      }
      rows.push(row);
    }
    return rows;
  }

  // Discrete ramp kernel with detector pitch 2/n. Samples outside the array are zero.
  function filter(row,mode) {
    if(mode==='plain') return row;
    const n=row.length, out=new Float64Array(n);
    const weights=Array.from({length:n},(_,i)=>i%2 ? -1/(Math.PI*i)**2 : 0);
    for(let i=0;i<n;i++){
      let x=row[i]*.25;
      for(let j=1;j<n;j+=2) x+=weights[j]*((row[i-j]||0)+(row[i+j]||0));
      out[i]=x*n/2;
    }
    if(mode==='soft') return out.map((v,i)=>(2*v+(out[i-1]||0)+(out[i+1]||0))/4);
    return out;
  }

  // Accumulate views incrementally. Scrubbing backward restarts the integral.
  function scanner(rows,mode) {
    const n=rows[0].length, count=rows.length, mid=(n-1)*.5;
    const filtered=rows.map(r=>filter(r,mode));
    const pixels=new Float64Array(n*n);
    let done=0;
    return function render(target) {
      if(!Number.isInteger(target)||target<0||target>count) throw new RangeError('Unknown view');
      if(target<done){done=0; pixels.fill(0);}
      for(;done<target;done++){
        const angle=done*Math.PI/count, co=Math.cos(angle), si=Math.sin(angle);
        const row=filtered[done];
        for(let y=0;y<n;y++){
          const origin=mid+(y-mid)*si;
          for(let x=0;x<n;x++){
            const s=origin+(x-mid)*co;
            if(s<0 || s>n-1) continue;
            const i=Math.floor(s);
            const v=row[i]+(s-i)*((row[i+1]??row[i])-row[i]);
            pixels[y*n+x]+=v*(mode==='plain' ? 1 : Math.PI)/count;
          }
        }
      }
      return pixels;
    };
  }
  function error(a,b) {
    let mse=0;
    for(let i=0;i<a.length;i++) mse+=(a[i]-b[i])**2;
    return Math.sqrt(mse/a.length);
  }
  // Use the same acquired rows, noise realization and angular prefix for all modes.
  function compareFilters(rows, truth, views) {
    return ['ramp','soft','plain'].map(mode => ({
      mode, rmse:error(truth,scanner(rows,mode)(views))
    }));
  }
  return {models,reference,project,filter,scanner,error,compareFilters};
})();
if(typeof module!=='undefined') module.exports=Tomography;
