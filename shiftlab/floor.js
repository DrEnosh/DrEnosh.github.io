// Orthographic projection. All positions are in floor units, z is height.
function drawHospital(svg) {
  const p = (u, v, z = 0) => [490 + (u-v)*1.18, 62 + (u+v)*.49-z].map(n => +n.toFixed(2)).join(',');
  let art = `<defs>
    <pattern id="grid" width="47.2" height="19.6" patternUnits="userSpaceOnUse" x="490" y="62">
      <path d="M0 0L47.2 19.6M0 19.6L47.2 0" stroke="#438eac" stroke-width=".68" opacity=".19"/>
    </pattern>
    <radialGradient id="halo"><stop stop-color="#145165" stop-opacity=".65"/><stop offset="1" stop-color="#091721" stop-opacity="0"/></radialGradient>
    <linearGradient id="deck" x2=".5" y2="1"><stop stop-color="#32657b"/><stop offset="1" stop-color="#16334d"/></linearGradient>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <ellipse cx="490" cy="242" rx="510" ry="245" fill="url(#halo)"/>
  <path d="M0 0H980V465H0Z" fill="url(#grid)"/>`;
  function poly(points, fill, stroke = 'none', width = 1) {
    art += `<polygon points="${points.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }
  function line(points, color, width = 1, attr = '') {
    art += `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${attr}/>`;
  }
  const pale = ['#d4edf4','#8eafc5','#567794'], blue = ['#6dbedf','#377da8','#21527b'],
    ink = ['#405e7a','#253f5c','#142539'], teal = ['#72ead6','#299e99','#1d6b76'],
    walls = ['#98d0e2','#5284a0','#36617f'], violet = ['#c6bbff','#9688eb','#6655a7'];
  function box(x,y,z,w,d,h,palette) {
    const [top,right,left] = palette;
    const a=p(x,y,z+h), b=p(x+w,y,z+h), c=p(x+w,y+d,z+h), f=p(x,y+d,z+h);
    if(h) {
      poly([f,c,p(x+w,y+d,z),p(x,y+d,z)],left);
      poly([b,c,p(x+w,y+d,z),p(x+w,y,z)],right);
    }
    poly([a,b,c,f],top);
  }
  function oval(x,y,z,w,h,fill) {
    const [cx,cy] = p(x,y,z).split(',');
    art += `<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="${fill}"/>`;
  }
  function shadow(x,y,w,d) { box(x+2,y+3,0,w,d,0,['#09203688']); }
  function person(x,y,color=teal) {
    oval(x,y,0,8,3.4,'#06142980');
    for (const i of [-2,2]) box(x+i-1,y-1,0,2,2,8,ink);
    box(x-3,y-2,7,6,5,9,color);
    oval(x,y,18,4.5,4.8,'#ffcca1');
    oval(x-.5,y,20,4.6,3.2,'#283044');
  }
  function plant(x,y) {
    shadow(x-4,y-4,9,9);
    box(x-4,y-4,0,8,8,8,pale);
    for(const [a,b,h] of [[-3,0,14],[2,-2,21],[2,3,11]]) {
      oval(x+a,y+b,8+h*.35,4,h*.52,a<0?'#278d84':b<0?'#47c79f':'#77e5b6');
    }
  }
  function bench(x,y,n,color) {
    shadow(x,y,n*13,11);
    box(x,y,0,n*13,9,4,ink);
    for(let i=0;i<n;i++) {
      box(x+i*13,y,4,12,11,3,color);
      box(x+i*13,y,7,12,2,7,color);
    }
  }
  function desk(x,y,w,color) {
    shadow(x,y,w,14);
    box(x,y,0,w,13,14,pale);
    box(x,y+13,5,w,1,6,color);
    box(x-1,y-1,14,w+2,16,2,pale);
    for(let i=6;i<w-9;i+=25) {
      box(x+i+4,y+3,16,2,3,5,ink);
      box(x+i,y+3,19,11,2,8,ink);
      box(x+i+1,y+5,20,9,.5,6,color);
    }
  }
  function bed(x,y) {
    shadow(x,y,23,45);
    box(x,y,2,23,45,6,ink);
    box(x,y,8,23,45,5,pale);
    box(x+2,y+2,13,19,9,3,pale);
    box(x,y+14,13,23,27,2,blue);
    box(x,y+44,6,23,2,11,pale);
    box(x+26,y+4,0,2,2,32,ink);
    box(x+21,y+4,25,12,2,9,ink);
    line([p(x+22,y+6,29),p(x+25,y+6,29),p(x+27,y+6,32),p(x+28,y+6,27),p(x+31,y+6,29)],'#78ffe8',1);
  }
  function room(x,y,color) {
    box(x,y,-3,148,148,3,['#3a657e','#294958','#19364b']);
    for(let i=0;i<148;i+=18.5) {
      for (let j=0;j<148;j+=18.5) box(x+i,y+j,0,18,18,0,[(i+j)%37?'#46738b':'#426d85']);
    }
    box(x,y,0,5,148,41,walls);
    box(x,y,0,148,5,41,walls);
    for (let i=10;i<135;i+=23) {
      box(x+5,y+i,17,.6,20,16,ink);
      box(x+5.6,y+i,18,.5,19,14,blue);
      box(x+i,y+5,17,20,.6,16,ink);
      box(x+i,y+5.6,18,19,.5,14,blue);
    }
    line([p(x+5,y+148,38),p(x+5,y+5,38),p(x+148,y+5,38)],color[0],2,'filter="url(#glow)"');
    for(const i of [0,105]) {
      box(x+i,y+145,0,43,3,10,walls);
      box(x+145,y+i,0,3,43,10,walls);
    }
  }
  // Floating foundation and lit circulation spine.
  box(-3,-3,-28,356,356,14,['#284a62','#143650','#12293d']);
  box(-4,-4,-16,358,358,2,teal);
  box(-5,-5,-14,360,360,11,['url(#deck)','#264960','#1c354e']);
  for (let i=0;i<345;i+=15) {
    box(i,355,-11,7,1,3,i%45?ink:blue);
    box(355,i,-11,1,7,3,i%45?ink:blue);
  }
  for(const [a,b] of [[[0,175],[350,175]],[[175,350],[175,0]]]) {
    line([p(...a),p(...b)],'#102b40',28);
    line([p(...a),p(...b)],'#65dfdb',1.6,'stroke-dasharray="6 7" class="route"');
  }
  room(0,0,blue);
  plant(17,20);
  for(const x of [34,76,118]) bed(x,25);
  person(62,64,pale); person(110,73,teal);
  desk(15,99,44,blue);
  person(36,123,blue);
  plant(130,130);

  room(0,202,teal);
  box(5,245,13,2,30,26,teal);
  box(7,257,16,1,6,20,pale);
  box(7,250,23,1,20,6,pale);
  plant(20,222);
  person(62,230,pale); person(90,230,teal);
  desk(39,242,75,teal);
  person(60,267,violet); person(98,270,blue);
  bench(20,300,3,teal); bench(20,321,3,teal);
  bench(85,301,3,teal); bench(85,322,3,teal);
  plant(14,331);

  room(202,0,violet);
  desk(218,24,54,violet);
  person(239,47,pale); plant(332,21);
  // Scanner gantry, table and equipment cabinets.
  shadow(269,48,48,54);
  box(269,48,0,48,19,12,ink);
  for (const [dy,c] of [[0,'#6d899f'],[8,'#9aafce'],[13,'#e2f1ff']]) oval(293,50+dy,33,29,30,c);
  oval(293,64,33,20,21,'#877ee7');
  oval(293,65,33,16,17,'#192e4e');
  oval(293,65,33,13,14,'#294665');
  box(285,82,0,16,27,18,ink);
  box(282,63,18,22,55,6,pale);
  box(284,69,24,18,46,2,violet);
  person(264,108,teal); plant(332,129);
  bench(222,90,2,violet);

  for(const [x,y,c] of [[174,112,pale],[161,181,teal],[184,154,blue],[158,330,violet]]) person(x,y,c);
  room(202,202,teal);
  plant(220,223);
  bench(254,221,4,blue);
  person(257,264,pale); person(286,264,teal);
  desk(240,275,74,blue);
  person(268,309,violet); person(302,316,teal);
  plant(220,330); plant(333,220);
  // Floor labels are positioned separately so the numbers remain selectable.
  svg.innerHTML = art;
}
