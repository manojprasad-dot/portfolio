"use strict";
(() => {
  const motion=window.portfolioMotion;
  const PI=Math.PI, sin=Math.sin,cos=Math.cos,TAU=2*PI;
  let pointerX=0,pointerY=0,dx=0,dy=0,shape=0,change=0,epoch=performance.now();
  let seed=98123;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const stars=Array.from({length:315},()=>[rnd(),rnd(),rnd(),rnd()*TAU]);
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const gauss=(x,w)=>Math.exp(-x*x/(w*w));
  const initialCamera=()=>({w:0,h:0,visible:false,last:-1});
  const scenes=['landscape','globe'].map(id=>{
    const el=document.getElementById(id);
    return {...initialCamera(),el,ctx:el.getContext('2d'),id}
  });
  let pendingFrame,drift=0;
  // Use a fixed camera for one continuous scene and ease the depth on scroll.
  const dataHaze=Array.from({length:23},()=>[rnd(),rnd(),rnd(),rnd()*TAU]);
  const network=Array.from({length:34},()=>[rnd(),rnd(),rnd()*TAU,rnd()]);

  const request=()=>{if(!pendingFrame&&!document.hidden)pendingFrame=requestAnimationFrame(frame)};
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){const scene=scenes.find(s=>s.el===e.target);scene.visible=e.isIntersecting;scene.last=-1}
    request()
  },{rootMargin:'50px'});
  const resize=new ResizeObserver(entries=>{
    for(const e of entries){
      const s=scenes.find(s=>s.el===e.target),{width,height}=e.contentRect;
      const pixelRatio=Math.min(devicePixelRatio,s.id==='landscape'?1.35:1.85);
      s.w=width;s.h=height;s.el.width=Math.round(width*pixelRatio);s.el.height=Math.round(height*pixelRatio);
      s.ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);s.last=-1
    }request()
  });
  scenes.forEach(s=>{observer.observe(s.el);resize.observe(s.el)});
  document.addEventListener('visibilitychange',request);
  motion.addEventListener('change',()=>{scenes.forEach(s=>s.last=-1);request()});
  document.addEventListener('modelchange',e=>{
    shape=e.detail;change=performance.now();scenes[1].last=-1;request()
  });
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||motion.matches)return;
    // ResizeObserver already tracks the full-viewport canvas in CSS pixels.
    const {w,h}=scenes[0];
    if(w&&h){pointerX=e.clientX/w-.5;pointerY=e.clientY/h-.5}
  },{passive:true});

  function frame(now){
    pendingFrame=null;
    const t=motion.matches?0:(now-epoch)*.001;
    dx+=((motion.matches?0:pointerX)-dx)*.055;dy+=((motion.matches?0:pointerY)-dy)*.055;
    drift+=((motion.matches?0:window.scrollY/Math.max(innerHeight,1))-drift)*.075;
    let animate=false;
    for(const s of scenes){
      if(!s.visible||!s.w||!s.h||!s.ctx)continue;
      if(s.last!==-1&&motion.matches)continue;
      animate=true;
      if(s.last!==-1&&now-s.last<33)continue;
      s.last=now;
      s.ctx.clearRect(0,0,s.w,s.h);
      if(s.id==='globe') drawModel(s,t,now);else drawSea(s,t);
    }
    if(animate&&!motion.matches)request()
  }
  function glow(ctx,x,y,r,rgba){
    const grd=ctx.createRadialGradient(x,y,0,x,y,r);
    grd.addColorStop(0,rgba);grd.addColorStop(1,'rgba(14,65,255,0)');
    ctx.fillStyle=grd;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  // Perspective projection of an animated height field. Two wave fronts intersect
  // along its far edge. The nearer rows spread apart with distance from the horizon.
  function drawSea({ctx:c,w,h},time){
    const mobile=w<=860;
    const t=time*.34+drift*.38;
    c.save();c.globalCompositeOperation='lighter';
    // Distant moving connections and sparse falling glyphs behind the terrain.
    const points=network.map(([x,y,a,m])=>[
      x*w+Math.cos(a+time*.14)*w*.04+dx*30*m,
      ((y+.025*Math.sin(a+time*.21)-drift*.018*m+10)%1)*h
    ]);
    c.strokeStyle='#2964ff';c.lineWidth=.75;
    const range=Math.min(218,w*.18);
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];
      for(let j=0;j<i;j++){
        const [u,v]=points[j],d=(u-x)**2+(v-y)**2;
        if(d>range*range)continue;
        c.globalAlpha=(1-Math.sqrt(d)/range)*.34;
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
      }
      c.globalAlpha=.3+.17*sin(t+i);c.fillStyle='#609aff';c.fillRect(x-1.25,y-1.25,2.5,2.5)
    }
    if(!mobile){
      c.font='11px monospace';c.textAlign='center';
      for(const [nx,ny,speed,phase] of dataHaze){
        const x=nx*w+dx*12,y=((ny+time*(.018+speed*.03)+drift*.064)%1)*(h+170)-20;
        for(let k=0;k<10;k++){
          c.fillStyle=k?'#3064fd':'#679cff';c.globalAlpha=(1-k/10)*(.16+.1*sin(phase+t));
          const glyph='01:011100/10'[Math.floor(time*.85+phase*18+k*phase)%12];
          c.fillText(glyph,x,y-k*13)
        }
      }
    }
    for(const [px,py,m,a] of stars){
      if((mobile&&m<.5)||py<.05)continue;
      const x=px*w+(dx*14+sin(a+t*.34)*5)*m,y=py*h+(dy*18+cos(a+t*.5)*8)*m;
      const brightness=(.45+.32*sin(a+t*2))*(.25+.7*m)*((px<.51&&py<.73)? .45:1);
      c.globalAlpha=brightness;c.fillStyle=m>.83?'#7cbdff':'#245fff';
      const dotSize=m>.96?2.3:m>.6?1.55:.98;
      c.fillRect(x,y,dotSize,dotSize);
      if(m>.935)glow(c,x+1,y+1,7,'rgba(31,102,255,.75)')
    }
    c.globalAlpha=1;
    {
      for(const [nx,ny] of [[.495,.268],[.93,.31],[.53,.607],[.957,.68],[.037,.742],[.607,.152]]){
        if(mobile&&nx<.8)continue;
        const x=nx*w+8*dx,y=ny*h+6*dy;
        c.fillStyle='rgba(86,145,255,.52)';c.fillRect(x-.55,y-5,1.1,10);c.fillRect(x-5,y-.55,10,1.1)
      }
    }
    const rows=mobile?39:55,cols=mobile?76:Math.min(185,Math.floor(w/7.7));
    const color=c.createLinearGradient(0,0,w,0);
    (mobile?[[0,'#2b5fff'],[.5,'#235bff'],[1,'#316dff']]:[[0,'#1743bd'],[.15,'#0c2879'],[.34,'#0c2a78'],[.52,'#124de2'],[.68,'#2864ff'],[.83,'#1855ff'],[1,'#2870ff']]).forEach(([p,col])=>color.addColorStop(p,col));
    const coords=[];
    const yHeight=mobile?h*.46:h;
    const originY=mobile?h*.475:0;
    for(let i=0;i<=rows;i++){
      const v=i/rows,z=1.48-v*.81,scale=1/z;
      const row=[];
      const phi=v*TAU;
      const wave=sin(phi*.65-t*.57);
      const offset=.017*dx*scale;
      
      for(let j=0;j<=cols;j++){
        const u=(j/cols-.5)*1.64;
        const x=.5+u*scale+offset;
        const rise=gauss(x-1.042-.055*cos(phi*.8-t*.44),.205+.057*sin(phi*.61+t*.27));
        const center=gauss(x-.60-.06*wave,.135);
        const left=gauss(x+.056+.04*wave,.175);
        const ripple=.035*sin(x*TAU*1.56+phi*.83+t)+.021*sin(x*TAU*2.28-phi*.63+t*.68);
        let surface=.73+(.09+.13*v)*v+.15*v**4-.145*center-.294*rise-.082*left+ripple;
        surface+=.067*(1-x)+.011*dy*scale;
        surface+=Math.min(1,drift*1.4)*(.06-.135*left+.04*sin(drift*1.5+x*4));
        if(mobile)surface-=.065;
        const y=.61+(surface-.61)*scale;
        row.push([x*w,originY+y*yHeight,scale]);
      }
      coords.push(row)
    }
    c.lineWidth=.82;c.strokeStyle=color;
    for(let i=0;i<=rows;i++){
      const v=i/rows,row=coords[i];
      c.globalAlpha=(.077+.26*gauss(v-.42,.35))*(1-clamp((v-.76)*4.5));
      c.beginPath();
      for(let j=0;j<=cols;j++){const p=row[j];c.lineTo(p[0],p[1])}
      c.stroke()
    }
    c.lineWidth=.48;c.globalAlpha=.12;
    for(let j=0;j<=cols;j+=2){
      c.beginPath();
      for(let i=0;i<=rows-3;i++){const p=coords[i][j];c.lineTo(p[0],p[1])}
      c.stroke()
    }
    c.fillStyle=color;
    for(let i=0;i<=rows;i++){
      const v=i/rows;
      const alpha=(.15+.7*gauss(v-.44,.33))*(1-clamp((v-.78)*4.4));
      c.globalAlpha=alpha;
      c.beginPath();
      for(let j=0;j<=cols;j++){
        const [x,y,scale]=coords[i][j];
        if(x<0||x>w||y>h)continue;
        const size=scale*(1.15+.39*sin(i*4+j*37)+.29*cos(j*.05-i*.45-t));
        c.rect(x-size/2,y-size/2,size,size)
      }
      c.fill()
    }
    for(let i=0;i<32;i++){
      const row=coords[(i*7+11)%rows],j=(i*91+Math.floor(t*2))%cols;
      const [x,y]=row[j];if(x<0||x>w||y>h)continue;
      c.globalAlpha=.42+.38*cos(i+t*3);
      c.fillStyle='#529eff';c.fillRect(x-1,y-1,2,2);glow(c,x,y,8,'rgba(22,111,255,.72)')
    }
    c.restore();
    // Keep a dark reading area under the introduction and a soft lower edge.
    const mask=c.createLinearGradient(0,0,0,h);
    mask.addColorStop(0,'rgba(0,0,0,0)');mask.addColorStop(mobile?.87:.81,'rgba(0,0,0,0)');
    mask.addColorStop(.96,'rgba(0,0,0,.94)');mask.addColorStop(1,'rgba(0,0,0,1)');
    c.save();c.globalCompositeOperation='destination-out';c.fillStyle=mask;c.fillRect(0,0,w,h);
    {
      const shade=c.createRadialGradient(w*.2,h*.5,0,w*.2,h*.5,w*.395);
      c.globalAlpha=.73-.55*clamp(drift*1.2);
      shade.addColorStop(0,'rgba(0,0,0,.96)');shade.addColorStop(.59,'rgba(0,0,0,.76)');shade.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=shade;c.fillRect(0,0,w,h)
    }
    c.restore()
  }
  // Rotate the three skill models in camera space before projecting their edges.
  function drawModel({ctx:c,w,h},t,now){
    const growth=motion.matches||!change?1:.8+.2*clamp((now-change)/550);
    const unit=Math.min(w,h)*.326*growth;
    const yaw=t*.205+dx*.85,roll=-.31+.08*sin(t*.5),pitch=.35+dy*.7;
    const cs=cos(yaw),sn=sin(yaw),ct=cos(pitch),st=sin(pitch),cr=cos(roll),sr=sin(roll);
    function rotate(x,y,z){
      const a=x*cs-z*sn,b=x*sn+z*cs,d=y*ct-b*st;
      return [a*cr-d*sr,d*cr+a*sr,y*st+b*ct]
    }
    function camera(x,y,z){
      const k=4.3/(4.3-z);
      return [x*unit*k+w*.5,y*unit*k+h*.49,z,k]
    }
    const particles=[],lines=[];
    function project(x,y,z,join,bright=false){
      const p=camera(...rotate(x,y,z));
      if(join)lines.push([join,p,bright]);particles.push(p);return p
    }
    if(shape===0){
      let last;
      for(let i=0;i<=27;i++){
        const a=(i/27-.5)*PI,row=[];
        for(let j=0;j<=54;j++){
          const b=j/54*TAU,p=project(cos(a)*sin(b),sin(a),cos(a)*cos(b),i&&i<27?row[j-1]:null);
          if(last)lines.push([last[j],p,false]);row.push(p)
        }last=row
      }
    }else if(shape===1){
      for(let i=0;i<3;i++)for(const s of [-.768,.768])for(let j=0;j<=14;j++){
        let prev,other;
        for(let k=0;k<=14;k++){
          const a=.768*(j/7-1),b=.768*(k/7-1);
          const pos=[a,b];pos.splice(i,0,s);
          const flipped=[b,a];flipped.splice(i,0,s);
          prev=project(...pos,prev,j===0);other=project(...flipped,other,j===0)
        }
      }
    }else{
      let last;
      for(let i=0;i<=86;i++){
        const a=i/86*TAU,row=[];
        for(let j=0;j<=20;j++){
          const b=j/20*TAU+3*a,r=.85+.33*cos(b);
          const p=project(r*cos(a),r*sin(a),.33*sin(b)+.18*sin(3*a),row[j-1]);
          if(last)lines.push([last[j],p,false]);row.push(p)
        }last=row
      }
    }
    c.save();
    glow(c,w*.49,h*.48,unit*1.42,'#063dce55');
    for(let i=0;i<100;i++){
      const [x,y,m,a]=stars[i];c.fillStyle='rgba(114,172,255,'+(.4+.28*sin(t+a))+')';
      c.fillRect(x*w*.92+.04*w,y*h*.94+.03*h,1+m,1+m)
    }
    for(let i=0;i<2;i++){
      c.beginPath();
      const alpha=i?.17:.44;
      const path=(u)=>camera(1.42*cos(u),.34*sin(u)+(i?.39:-.44)*cos(u),1.35*sin(u));
      for(let q=0;q<=120;q++){
        const [x,y]=path(q*TAU/120);c.lineTo(x,y)
      }
      c.strokeStyle='rgba(71,124,255,'+alpha+')';c.lineWidth=1;c.stroke();
      const [x,y]=path(t*(i?.65:-.53)+i*PI);
      glow(c,x,y,13,'#317bff');c.beginPath();c.arc(x,y,3.2,0,TAU);c.fillStyle='#b4e9ff';c.fill()
    }
    c.strokeStyle='#3173ff';c.lineWidth=shape===1?.52:.88;
    for(const [p,b,bright] of lines){
      c.globalAlpha=bright?.88:clamp(.28+p[2]*.245,.045,.64);
      c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(b[0],b[1]);c.stroke()
    }
    c.fillStyle='#98cbff';
    particles.forEach(([x,y,z,k],i)=>{
      const r=clamp((z+.94)*.5,.1,1);
      const sz=(i%37===0?3.1:1.55)*k;
      c.globalAlpha=r;c.fillRect(x-sz/2,y-sz/2,sz,sz);
      if(i%37===0&&z>.35)glow(c,x,y,7,'#326fff99')
    });c.restore()
  }
})();
