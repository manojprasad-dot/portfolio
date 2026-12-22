"use strict";
// Share a single live motion preference between the type, card and canvas scenes.
(() => {
  const root=document.documentElement;
  const os=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const hub=window.portfolioMotion=new EventTarget();
  const toggle=document.querySelector('.motion-switch');
  let choice;
  try{choice=localStorage.getItem('mp-paused')}catch{}
  function refresh(){
    hub.matches=os.matches||choice==='yes';
    root.classList.toggle('paused',hub.matches);
    toggle.hidden=os.matches;
    toggle.setAttribute('aria-pressed',String(hub.matches));
    toggle.title=hub.matches?'Play animations':'Pause animations';
    toggle.setAttribute('aria-label',toggle.title);
    hub.dispatchEvent(new Event('change'));
  }
  toggle.addEventListener('click',()=>{
    choice=hub.matches?'no':'yes';
    try{localStorage.setItem('mp-paused',choice)}catch{}
    refresh();
  });
  os.addEventListener('change',refresh);
  refresh();

  // Fixed advance widths keep the entire name in place while symbols resolve.
  const name='MANOJ PRASAD A',advance=[538,401,427,400,265,160,386,403,401,372,401,406,160,401];
  const head=document.querySelector('.headline'),group=document.getElementById('signature');
  const ns='http://www.w3.org/2000/svg';
  const alphabet='XBDEKMNQWZ03579*%@$?+#<>/{}';
  let offset=4;
  const slots=advance.map((width,index)=>{
    const glyph=document.createElementNS(ns,'text'), block=document.createElementNS(ns,'rect');
    glyph.setAttribute('x',offset+width/2);glyph.setAttribute('text-anchor','middle');
    glyph.setAttribute('y',730);glyph.textContent=name[index];
    block.setAttribute('x',offset+12);block.setAttribute('y',30);
    block.setAttribute('width',width-24);block.setAttribute('height',700);
    block.setAttribute('display','none');
    offset+=width+21;
    return {glyph,block,width,index}
  });
  group.replaceChildren(...slots.flatMap(s=>[s.glyph,s.block]));
  const roles=['Cybersecurity Analyst','Threat Detection','Digital Forensics','Application Security','CTF Competitor'];
  const role=document.getElementById('typed');
  let start=0, frame, inView=true, lastStep=-1, lastType='',lastRun=-10000, lastHover=-10000;
  function nameStep(step){
    if(step===lastStep)return;
    lastStep=step;
    head.classList.toggle('decoding',step<18);
    for(const {glyph,block,index,width} of slots){
      if(name[index]===' ')continue;
      const fixed=step>=index+3;
      const cube=!fixed&&Math.random()<.17;
      block.setAttribute('display',cube?'inline':'none');
      if(cube)block.setAttribute('fill',Math.random()<.6?'url(#pixels)':'#789eff');
      glyph.textContent=cube?'':fixed?name[index]:alphabet[Math.floor(Math.random()*alphabet.length)];
      if(fixed)glyph.removeAttribute('textLength');
      else{glyph.setAttribute('textLength',width-26);glyph.setAttribute('lengthAdjust','spacingAndGlyphs')}
    }
  }
  const interval=6500;
  function drive(t){
    frame=0;
    if(hub.matches||!inView||document.hidden)return;
    if(!start)start=t;
    const dt=Math.max(0,t-start),round=Math.floor(dt/interval),phase=dt%interval;
    // Type the occupation in a second, independent line, even during a name scan.
    const n=Math.floor(dt/3500),u=dt%3500,word=roles[n%roles.length];
    let typeCount=Math.min(word.length,Math.floor(u/49)+1);
    if(u>2910)typeCount=Math.max(0,word.length-Math.floor((u-2910)/24));
    const copy=word.slice(0,typeCount);
    if(lastType!==copy){role.textContent=copy;lastType=copy}
    const local=Math.min(phase,t-lastHover);
    if(local<1250||lastStep<18)nameStep(Math.max(0,Math.min(18,Math.floor(local/63))));
    const band=local>=1140&&local<=5100;
    if(head.classList.contains('scanning')!==band)head.classList.toggle('scanning',band);
    lastRun=round;
    frame=requestAnimationFrame(drive);
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;nameStep(18);head.classList.remove('scanning');
    if(hub.matches||!inView||document.hidden){role.textContent=lastType=roles[0];return}
    start=lastRun<0?0:performance.now()-1300;
    frame=requestAnimationFrame(drive)
  }
  const replay=()=>{
    if(hub.matches||!inView)return;
    const now=performance.now();
    if(now-lastHover<1500||now-start<1500)return;
    lastHover=now;
  };
  head.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')replay()});
  head.addEventListener('click',replay);
  new IntersectionObserver(([e])=>{
    if(inView===e.isIntersecting)return;
    inView=e.isIntersecting;reset();
  }).observe(head);
  reset();
  document.addEventListener('visibilitychange',reset);hub.addEventListener('change',reset);

  const reveals=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting||e.boundingClientRect.top<0)e.target.classList.add('arrived');
      else if(e.boundingClientRect.top>innerHeight+60)e.target.classList.remove('arrived')
    }
  },{rootMargin:'0px 0px -4% 0px',threshold:[0,.05]});
  for(const parent of document.querySelectorAll('.intro,.hero-bottom,.about-grid,.skills-grid,.projects-title,.work-card,.lab-grid,.arena,.learn,.contact-grid,.rank-list,.courses')){
    [...parent.children].forEach((child,index)=>{
      if(child.matches('.headline,.signal-line,.role,.scroll,.status'))return;
      child.classList.add('reveal');
      child.style.setProperty('--wait',Math.min(3,index)*65+'ms');
      reveals.observe(child)
    })
  }
  document.addEventListener('focusin',e=>e.target.closest('.reveal')?.classList.add('arrived'));
  const mark=document.querySelector('.progress');
  let queued=false;
  function track(){
    queued=false;
    const step=Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-innerHeight)));
    mark.style.transform='scaleX('+step+')';
    root.classList.toggle('scrolled',scrollY>70);
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(track)}}
  addEventListener('scroll',queue,{passive:true});
  new ResizeObserver(queue).observe(document.body);track();

  // The centre point tracks exactly. Only the two arcs trail the mouse.
  const cursor=document.getElementById('reticle'), point=cursor.querySelector('b');
  let x=0,y=0,fx=0,fy=0,raf=0;
  const disconnect=()=>{
    root.classList.remove('aiming');cancelAnimationFrame(raf);raf=0;
  };
  const position=()=>{
    const mx=x-fx,my=y-fy;
    if(Math.abs(mx)+Math.abs(my)<.45){fx=x;fy=y;raf=0}
    else{fx+=mx*.32;fy+=my*.32;raf=requestAnimationFrame(position)}
    cursor.style.transform='translate3d('+fx+'px,'+fy+'px,0)';
    point.style.transform='translate3d('+(x-fx)+'px,'+(y-fy)+'px,0)';
  };
  const controls='a,button,summary,.headline,.work-card';
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!fine.matches||hub.matches||e.target.closest('input,textarea,dialog')||document.querySelector('dialog[open]')||e.clientX>=root.clientWidth){
      if(root.classList.contains('aiming'))disconnect();
      return
    }
    x=e.clientX;y=e.clientY;
    if(!root.classList.contains('aiming')){fx=x;fy=y;root.classList.add('aiming')}
    cursor.classList.toggle('target',!!e.target.closest(controls));
    cursor.classList.toggle('grip',!!e.target.closest('#badge'));
    if(!raf)position();
  },{passive:true});
  for(const k of ['blur','pagehide'])addEventListener(k,disconnect);
  document.documentElement.addEventListener('pointerleave',disconnect);
  hub.addEventListener('change',disconnect);fine.addEventListener('change',disconnect);
  document.addEventListener('visibilitychange',disconnect);
  for(const el of document.querySelectorAll('dialog'))new MutationObserver(disconnect).observe(el,{attributes:true,attributeFilter:['open']});
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||hub.matches)return;
    const host=e.target.closest('dialog')||document.body;
    if(host.tagName==='DIALOG')return;
    const pulse=document.createElement('i');pulse.className='pulse';pulse.setAttribute('aria-hidden','true');
    pulse.style.left=e.clientX+'px';pulse.style.top=e.clientY+'px';host.append(pulse);
    setTimeout(()=>pulse.remove(),650);
  },{passive:true});
  document.addEventListener('click',e=>{
    if(hub.matches)return;
    const hit=e.target.closest('button:not(#badge,.motion-switch),summary,a');
    if(!hit)return;
    hit.animate([{filter:'brightness(1)'},{filter:'brightness(1.65)'},{filter:'brightness(1)'}],{duration:330});
    if(hit.hash&&hit.getAttribute('href')?.startsWith('#')){
      const dest=document.getElementById(hit.hash.slice(1))?.querySelector('h2,.headline');
      dest?.animate([{opacity:.4,translate:'0 18px'},{opacity:1,translate:'0 0'}],{delay:210,duration:590,easing:'ease-out'});
    }
  });
})();
