"use strict";
(() => {
  const $=(s,base=document)=>base.querySelector(s), all=(s,base=document)=>[...base.querySelectorAll(s)];
  const reduced=window.portfolioMotion;
  const coarse=matchMedia('(pointer:coarse)');
  const nav=$('#main-nav'), burger=$('.hamburger'),links=all('a',nav);
  function menu(show){
    nav.classList.toggle('open',show);burger.setAttribute('aria-expanded',String(show));
    burger.setAttribute('aria-label',show?'Close menu':'Open menu');
    $('use',burger).setAttribute('href','assets/ui.svg#'+(show?'close':'menu'))
  }
  burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!burger.contains(e.target)&&nav.classList.contains('open'))menu(false)});
  document.addEventListener('focusin',e=>{if(!$('#mast').contains(e.target)&&nav.classList.contains('open'))menu(false)});
  const sections=links.map(a=>$(a.hash));
  function activeLink(){
    let current=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.36)current=i});
    if(document.documentElement.scrollHeight-window.innerHeight-window.scrollY<35)current=sections.length-1;
    links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  }
  let scrolling=false;
  addEventListener('scroll',()=>{if(!scrolling){scrolling=true;requestAnimationFrame(()=>{activeLink();scrolling=false})}},{passive:true});
  addEventListener('resize',activeLink);activeLink();
  for(const el of all('.depth-panel')){
    el.addEventListener('pointermove',e=>{
      if(coarse.matches||reduced.matches)return;
      const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      const set=(n,v)=>el.style.setProperty('--'+n,v);
      set('tx',((.5-y)*9).toFixed(2)+'deg');set('ty',((x-.5)*12).toFixed(2)+'deg');
      set('hx',x*100+'%');set('hy',y*100+'%')
    });
    el.addEventListener('pointerleave',()=>['tx','ty','hx','hy'].forEach(p=>el.style.removeProperty('--'+p)))
  }
  const files={
    about:[
      '# About me','name = "Manoj Prasad A"','location = "Tamil Nadu, India"','degree = "B.E. Cybersecurity"','graduation = 2027','',
      'focus = [','    "Threat detection",','    "Application security",','    "Digital forensics" ',']'
    ],
    ctf:[
      '# Capture the flag','national_results = {','    "INFYRA CTF 2025": "Winner",','    "0xTi CTF": "4th place"', '}', '',
      '# Intercollegiate','wtf_ctf_3 = "5th place"', '', '# 24-hour team event', 'role_0xti = "Team leader"'
    ],
    cert:[
      '# Courses and certifications','course = "Penetration Testing"','college = "SRM Valliammai"', '', 'badge = "Generative AI Foundations"','issuer = "AWS Academy"','',
      'course_2 = "Networking"', 'academy = "Cisco Networking Academy"'
    ]
  };
  function openFile(name){
    for(const b of all('[data-file]'))b.setAttribute('aria-pressed',String(b.dataset.file===name));
    $('#credly').hidden=name!=='cert';
    const lines=files[name].map(str=>{
      const row=document.createElement('div');
      const parts=str.split(/("[^"]*"|#.*$|\b[0-9]+\b|^[a-z_0-9]+(?= =))/g);
      for(const part of parts){
        const element=part.startsWith('#')?'em':/^("|\d)/.test(part)?'i':/^[a-z_]+/.test(part)?'b':'span';
        const frag=document.createElement(element);frag.textContent=part;row.appendChild(frag)
      }
      return row
    });
    $('#code').replaceChildren(...lines)
  }
  all('[data-file]').forEach(b=>b.addEventListener('click',()=>openFile(b.dataset.file)));openFile('about');

  const skills=[
    [
      ['wave','Network traffic analysis','I use Wireshark to follow connections and look for unusual traffic patterns.'],
      ['shield','Threat detection','I work with URL features, application logs and SIEM alerts to identify suspicious activity.'],
      ['work','Incident investigation','I use Linux and Windows evidence to build a timeline and decide which events deserve a closer look.']
    ],[
      ['shield','Application testing','I use Burp Suite and the OWASP Top 10 to check how web applications handle requests and user input.'],
      ['code','API security','I build rate limits and role-based access controls into APIs and use JWTs to check identity.'],
      ['globe','Network assessment','I use Nmap and Wireshark in labs to check which services are exposed and understand how they communicate.']
    ],[
      ['code','Python and JavaScript','I use Python for analysis and automation, and React for browser interfaces and security dashboards.'],
      ['work','Back-end services','I build APIs with Flask, FastAPI and Node.js, and use MongoDB and Firebase in web projects.'],
      ['term','Development workflow','I use Git and GitHub to track changes, Docker to package services, and Linux and Windows to test them.']
    ]
  ];
  function selectSkill(value){
    for(const b of all('[data-shape]'))b.setAttribute('aria-pressed',String(b.dataset.shape===String(value)));
    const list=skills[Number(value)].map(([ico,name,copy])=>{
      const row=document.createElement('div');
      row.innerHTML='<svg class="icon" aria-hidden="true"><use href="assets/ui.svg#'+ico+'"/></svg><h3>'+name+'</h3><p>'+copy+'</p>';
      return row
    });
    $('#skill-content').replaceChildren(...list);document.dispatchEvent(new CustomEvent('modelchange',{detail:Number(value)}))
  }
  all('[data-shape]').forEach(b=>b.addEventListener('click',()=>selectSkill(b.dataset.shape)));selectSkill(0);
  const cases={
    kovirx:{
      url:'https://kovirx.vercel.app/',repo:'https://github.com/manojprasad-dot/botnet-detection',
      intro:'A burst of unusual network traffic can produce many alerts. KovirX brings those alerts into a single investigation view.',
      features:['Built a dashboard for reviewing threats, checking recent activity and tracking incidents.','Added role-based access, token authentication, rate limits and intrusion logging.'],
      stack:'React · Node.js · MongoDB · JWT · Docker'
    },
    phishguard:{
      url:'https://phishguard26.netlify.app/',repo:'https://github.com/manojprasad-dot/anti-phishing-detection',
      intro:'A suspicious web address can be hard to spot at a glance. PhishGuard checks the link when a page opens and flags a possible phishing attempt.',
      features:['Trained a Random Forest classifier on URL features and connected it to a Chrome extension.','Built a Flask API with rate limiting, origin checks and a log of suspected threats.'],
      stack:'Python · Flask · JavaScript · Random Forest'
    },
    hustlefy:{
      url:'https://www.thehustlefy.app/',
      intro:'People looking for short-term work need a way to find nearby opportunities. I led Hustlefy, an MSME-registered marketplace, from idea to prototype.',
      features:['Built separate accounts for workers and employers with email verification and role-based access.','Created dashboards to track jobs from posting to completion and packaged the app for Android.'],
      stack:'React · Node.js · MongoDB · Firebase · Capacitor'
    }
  };
  const caseModal=$('#case-modal'),term=$('#terminal');
  function openProject(btn){
    const key=btn.dataset.case,info=cases[key],parent=btn.closest('article');
    $('#case-title').textContent=$('h3',parent).textContent;
    $('#case-kind').textContent=$('.category',parent).textContent;
    $('#case-image').src=$('img',parent).src;$('#case-image').alt=$('img',parent).alt;
    $('#case-summary').textContent=info.intro;
    $('#case-features').replaceChildren(...info.features.map(f=>{const li=document.createElement('li');li.textContent=f;return li}));
    $('#case-stack').textContent=info.stack;$('#case-demo').href=info.url;
    const repo=$('#case-code');repo.hidden=!info.repo;if(info.repo)repo.href=info.repo;else repo.removeAttribute('href');
    caseModal.showModal();caseModal.scrollTop=0
  }
  all('[data-case]').forEach(btn=>{
    const article=btn.closest('article');
    article.addEventListener('click',()=>openProject(btn))
  });
  function dismiss(dialog){
    if(reduced.matches||!dialog.animate){dialog.close();return}
    if(dialog.classList.contains('leaving'))return;
    dialog.classList.add('leaving');
    const out=dialog.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(14px) scale(.96)'}],{duration:185,easing:'ease-in'});
    out.onfinish=()=>{dialog.classList.remove('leaving');dialog.close()}
  }
  all('[data-close]').forEach(btn=>btn.addEventListener('click',()=>dismiss(btn.closest('dialog'))));
  all('dialog').forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();dismiss(d)}));
  all('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(dialog)
  }));
  const email='manojprasadannamalai@gmail.com';
  let notice;
  $('#copy').addEventListener('click',async()=>{
    let copied=false;
    try{await navigator.clipboard.writeText(email);copied=true}catch{
      const range=document.createRange();range.selectNodeContents($('.address>a'));
      const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
      try{copied=document.execCommand('copy')}catch{}if(copied)selection.removeAllRanges()
    }
    $('#copied').textContent=copied?'Email copied':'Email selected. Copy to continue.';
    clearTimeout(notice);notice=setTimeout(()=>$('#copied').textContent='',2600)
  });

  const phases=[
    ['Disk imaging','Preserve the original evidence','I used FTK Imager and dc3dd to make forensic copies of storage media, then compared hashes to check that the copies matched.'],
    ['Timeline analysis','Reconstruct activity on the device','I used Volatility 3 to inspect memory and reviewed Windows Prefetch and file records to trace when programs ran and files changed.'],
    ['Case report','Make the findings easy to review','I brought the results together in a PDF report and exported the timeline as CSV and JSON so another analyst could check the evidence.']
  ];
  all('[data-phase]').forEach(b=>b.addEventListener('click',()=>{
    const i=b.dataset.phase;
    all('[data-phase]').forEach(t=>t.setAttribute('aria-pressed',String(b===t)));
    $('.specimen').dataset.active=i;
    const [label,h,p]=phases[i];
    $('#phase-label').textContent=label;
    $('#phase-copy h3').textContent=h;$('#phase-copy p').textContent=p;
    if(!reduced.matches)$('#phase-copy').animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'})
  }));
  all('.courses details').forEach(item=>{
    const heading=$('summary',item);
    let changing;
    heading.addEventListener('click',e=>{
      if(reduced.matches||!item.animate)return;
      e.preventDefault();
      if(changing)return;
      const open=!item.open,from=item.offsetHeight;
      if(open)item.open=true;
      const to=open?item.offsetHeight:heading.offsetHeight+1;
      changing=item.animate([{height:from+'px'},{height:to+'px'}],{duration:300,easing:'cubic-bezier(.2,.75,.2,1)'});
      changing.onfinish=()=>{item.open=open;changing=null}
    })
  });

  // Compose locally, with a copy option for machines without an email handler.
  const form=$('#transmit'), hint=$('.send-hint'), fallback=$('.fallback');
  let draft='';
  form.addEventListener('input',e=>{
    e.target.setCustomValidity('');
    fallback.hidden=true;
    hint.textContent='Opens your email app for you to review and send.'
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const {sender,reply,message}=form.elements;
    for(const field of [sender,message]){
      if(!field.value.trim()){
        field.setCustomValidity('Please enter '+(field===sender?'your name.':'your message.'));field.reportValidity();return
      }
    }
    const subject='Portfolio enquiry from '+sender.value.trim();
    draft=message.value.trim()+'\n\n'+sender.value.trim()+'\n'+reply.value.trim();
    const args='subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft);
    $('#gmail-compose').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(email)+'&su='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft);
    fallback.hidden=false;
    hint.textContent='Send the draft in your email app. If it didn’t open, use an option below.';
    window.location.href='mailto:'+email+'?'+args
  });
  $('#draft-copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(draft);hint.textContent='Message copied. Paste it into an email to Manoj.'}
    catch{form.elements.message.select();hint.textContent='Your message is selected. Copy it from the field above.'}
  });

  // This terminal only reads the fixed portfolio data in this file.
  const output=$('#screen'),input=$('#line'),past=[];let position=0;
  function print(s,mode=''){
    const row=document.createElement('div');row.className=mode;row.textContent=s;output.appendChild(row);
    output.scrollTop=output.scrollHeight
  }
  function link(name,href){
    const row=document.createElement('div'),a=document.createElement('a');
    a.textContent=name;a.href=href;
    if(href.endsWith('.pdf'))a.download='Manoj-Prasad-A-Resume.pdf';
    else if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener'}
    row.append(a);output.append(row);output.scrollTop=output.scrollHeight
  }
  function run(value){
    const key=value.trim().toLowerCase();
    if(!key)return;
    past.push(key);position=past.length;input.value='';
    print('visitor@mp ~ $ '+key,'cmd');
    switch(key){
      case 'help':print('Explore     whoami, skills, projects, awards, contact, resume\nSimulation  scan, alerts\nControls    clear, exit');break;
      case 'whoami':case './whoami.sh':case 'about':print('Manoj Prasad A · Cybersecurity Analyst\nB.E. Cybersecurity, SRM Valliammai Engineering College\nChennai, India · Graduating in 2027');break;
      case 'skills':print('Detection     Wireshark, SIEM, incident response\nApp security  Burp Suite, Nmap, OWASP Top 10\nDevelopment   Python, React, Node.js, Git, Docker');break;
      case 'projects':for(const b of all('[data-case]'))link($('h3',b.closest('article')).textContent+' · '+$('.category',b.closest('article')).textContent,cases[b.dataset.case].url);break;
      case 'awards':print('Winner   INFYRA CTF 2025\n4th      0xTi CTF\n5th      WTF CTF 3.0');break;
      case 'contact':link(email,'mailto:'+email);link('LinkedIn','https://www.linkedin.com/in/manoj-prasad-92b2322b7/');link('GitHub','https://github.com/manojprasad-dot');break;
      case 'resume':link('Download résumé (PDF)','Manoj-Prasad-A-Resume.pdf');break;
      case 'scan':print('Simulated log review · 120 sample events\n118 expected events · 2 flagged for review\nType alerts to inspect the examples.');break;
      case 'alerts':print('Sample alerts\n[10:03] Repeated unsuccessful logins to a test account.\n[10:09] Unusual outbound traffic from the lab laptop.');break;
      case 'clear':output.replaceChildren();break;
      case 'exit':dismiss(term);break;
      default:print('Unknown command. Type help to see available commands.')
    }
  }
  function launch(){
    menu(false);term.showModal();input.focus({preventScroll:true});output.scrollTop=output.scrollHeight
  }
  all('[data-terminal]').forEach(b=>b.addEventListener('click',launch));
  $('#command').addEventListener('submit',e=>{e.preventDefault();run(input.value)});
  all('.quick-commands button').forEach(button=>button.addEventListener('click',()=>{run(button.textContent);if(!coarse.matches)input.focus()}));
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();position=Math.max(0,Math.min(past.length,position+(e.key==='ArrowUp'?-1:1)));
      input.value=past[position]||''
    }
  });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!caseModal.open){e.preventDefault();term.open?dismiss(term):launch()}
    if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}
  });
  if(/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='⌘ K';
  print('Manoj’s portfolio terminal. Type help to see available commands.');
  print('visitor@mp ~ $ ./whoami.sh','cmd');
  print('Manoj Prasad A\nCybersecurity Analyst · Tamil Nadu, India')
})();
