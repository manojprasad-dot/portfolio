(() => {
  const holder=document.querySelector('.hanger'), button=document.querySelector('#badge'), rig=document.querySelector('.rig');
  const small=matchMedia('(max-width:860px)'),reduce=window.portfolioMotion;
  const cap=(n,a,b)=>Math.max(a,Math.min(n,b));
  if(matchMedia('(pointer:coarse)').matches) document.querySelector('.tap').textContent='Tap to flip';

  // Damped strap joint and suspended card, with independent roll and yaw.
  let joint=.4, velocity=0, swing=0, spin=0, dx=0,dy=0,u=-.16,v=-.1,mx=-.16,my=-.1;
  let onScreen=true,frame,previous=0,grab,swiped=false,over=false,lastMove=0;
  const css=(name,val)=>holder.style.setProperty('--'+name,val);
  function draw(time){
    frame=null;
    if(time-previous<16&&!grab){restart();return}
    const dt=Math.min(.033,(time-previous)/1000||.01);previous=time;
    const secs=time*.001;
    const noMotion=reduce.matches;
    const max=small.matches?16:22;
    const target=grab?dx:noMotion?0:.85*Math.sin(secs*1.02)+.32*Math.cos(secs*1.76);
    const acceleration=(target-joint)*(grab?210:29)-velocity*(grab?28:4.3);
    velocity+=dt*acceleration;
    joint=cap(joint+velocity*dt,-max,max);
    const slack=cap(velocity*-.094,-11,11);
    spin+=((slack-swing)*69-8*spin)*dt;
    swing=cap(swing+spin*dt,-12,12);
    const angle=7.2+joint;
    const len=holder.offsetTop,rad=angle*Math.PI/180;
    const moveX=-(len*(Math.tan(rad)-.1263));
    const moveY=len*(Math.cos(rad)/Math.cos(.12566)-1)+dy;
    mx+=(u-mx)*Math.min(dt*10,1);my+=(v-my)*Math.min(dt*10,1);
    const lightX=cap(39+mx*55,0,100),lightY=cap(28+my*46,0,100);
    const roll=(small.matches?6:8)+joint*.58+swing+(noMotion?0:1.1*Math.sin(secs*1.32));
    holder.style.transform='translate3d(calc(-50% + '+moveX.toFixed(2)+'px),'+moveY.toFixed(2)+'px,0)';
    css('angle',angle.toFixed(2)+'deg');
    css('az',roll.toFixed(2)+'deg');
    css('ay',(-9+mx*15+(noMotion?0:2*Math.sin(secs*.92))).toFixed(2)+'deg');
    css('ax',(2-my*5).toFixed(2)+'deg');
    css('fx',(mx*3.4).toFixed(2)+'px');css('fy',(my*2).toFixed(2)+'px');
    css('mx',lightX.toFixed(2)+'%');css('my',lightY.toFixed(2)+'%');
    css('spec',(mx*16+(noMotion?0:4*Math.sin(secs))).toFixed(2)+'deg');
    css('light',(43+mx*56+(noMotion?0:9*Math.sin(secs*.87))).toFixed(2)+'%');
    if(!grab)dy*=Math.exp(-12*dt);
    if(onScreen&&!document.hidden&&(!noMotion||grab||Math.abs(velocity)+Math.abs(joint)+Math.abs(swing)+Math.abs(dy)>.08))frame=requestAnimationFrame(draw);
  }
  function restart(){if(!frame&&onScreen&&!document.hidden)frame=requestAnimationFrame(draw)}
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;restart()}).observe(rig);
  document.addEventListener('visibilitychange',restart);
  reduce.addEventListener('change',restart);window.addEventListener('resize',restart);
  function flip(){
    const was=button.getAttribute('aria-pressed')==='true';
    button.setAttribute('aria-pressed',String(!was));
    button.setAttribute('aria-label',was?'Flip Manoj’s holographic ID card to see his GitHub QR code':'Show the portrait side of Manoj’s ID card');
    if(!reduce.matches)spin+=was?-16:16;
  }
  button.addEventListener('pointerenter',()=>over=true);
  button.addEventListener('pointerleave',()=>{over=false;if(!grab){u=-.16;v=-.1}});
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,start:joint};swiped=false;
    button.setPointerCapture(e.pointerId);button.classList.add('dragging');restart()
  });
  button.addEventListener('pointermove',e=>{
    if(grab&&grab.id===e.pointerId){
      const x=e.clientX-grab.x,y=e.clientY-grab.y;
      if(Math.hypot(x,y)>6)swiped=true;
      dx=cap(grab.start-x*.18,-25,25);dy=cap(y*.25,-25,24);
      u=cap(x/130,-1,1);v=cap(y/130,-1,1);lastMove=e.timeStamp;
    }else if(over&&!reduce.matches){
      const rect=button.getBoundingClientRect();
      u=cap((e.clientX-rect.left)/rect.width*2-1,-1,1);
      v=cap((e.clientY-rect.top)/rect.height*2-1,-1,1)
    }
  });
  function release(e){
    if(!grab||e.pointerId!==grab.id)return;
    grab=null;button.classList.remove('dragging');
    if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);
    if(swiped&&e.timeStamp-lastMove<80)velocity=cap(velocity*1.15,-85,85);
    u=-.16;v=-.1;dx=0;restart()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
  button.addEventListener('click',e=>{if(!swiped||e.detail===0)flip();swiped=false});
  restart();
})();
