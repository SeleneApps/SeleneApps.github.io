(() => {
  document.documentElement.classList.add('js');
  const menu=document.getElementById('siteMenu');
  const links=document.getElementById('mainNavigation');
  if(menu&&links){
    const desktop=window.matchMedia('(min-width:1201px)');
    function setMenu(open){
      if(!open&&!desktop.matches&&links.contains(document.activeElement))menu.focus();
      links.classList.toggle('mobile-open',open);
      links.inert=!desktop.matches&&!open;
      menu.setAttribute('aria-expanded',String(open));
      const labels=({fr:['Ouvrir la navigation','Fermer la navigation'],es:['Abrir navegación','Cerrar navegación']})[document.documentElement.lang]||['Open navigation','Close navigation'];
      menu.setAttribute('aria-label',labels[Number(open)]);
    }
    menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
    links.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
    document.addEventListener('click',event=>{if(menu.getAttribute('aria-expanded')==='true'&&!menu.contains(event.target)&&!links.contains(event.target))setMenu(false);});
    setMenu(false);
    if(desktop.addEventListener)desktop.addEventListener('change',()=>setMenu(false));
  }
// Keep native details semantics, while animating the actual layout height.
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.faq-item').forEach(item=>{
    const summary=item.querySelector('summary');
    const answer=item.querySelector('.faq-answer');
    if(!summary||!answer||typeof item.animate!=='function')return;
    let heightAnimation=null, fadeAnimation=null;
    let targetOpen=item.open;
    function finish(open){
      item.open=open;
      item.removeAttribute('data-closing');
      answer.inert=false;
      if(heightAnimation)heightAnimation.cancel();
      if(fadeAnimation)fadeAnimation.cancel();
      heightAnimation=fadeAnimation=null;
    }
    summary.addEventListener('click',event=>{
      // Leave the native toggle intact when motion is reduced.
      if(reducedMotion.matches)return;
      event.preventDefault();
      const startHeight=item.getBoundingClientRect().height;
      const startOpacity=item.open?Number(getComputedStyle(answer).opacity):0;
      targetOpen=heightAnimation?!targetOpen:!item.open;
      if(heightAnimation)heightAnimation.cancel();
      if(fadeAnimation)fadeAnimation.cancel();
      item.open=true;
      item.toggleAttribute('data-closing',!targetOpen);
      if(!targetOpen&&answer.contains(document.activeElement))summary.focus();
      answer.inert=!targetOpen;
      const openHeight=item.getBoundingClientRect().height;
      const closedHeight=openHeight-answer.getBoundingClientRect().height;
      const duration=300;
      const easing='cubic-bezier(.25,.8,.25,1)';
      heightAnimation=item.animate(
        [{height:startHeight+'px'},{height:(targetOpen?openHeight:closedHeight)+'px'}],
        {duration,easing,fill:'both'}
      );
      fadeAnimation=answer.animate(
        [{opacity:startOpacity},{opacity:targetOpen?1:0}],
        {duration,easing,fill:'both'}
      );
      const current=heightAnimation;
      current.onfinish=()=>{if(heightAnimation===current)finish(targetOpen);};
    });
    if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',event=>{
      if(event.matches&&heightAnimation)finish(targetOpen);
    });
  });
  // One-way motion system: no scroll handlers, timers, canvas or dependencies.
  const header=document.querySelector('.site-nav');
  if(header&&'IntersectionObserver' in window){
    const sentinel=document.createElement('span');
    sentinel.setAttribute('aria-hidden','true');
    Object.assign(sentinel.style,{position:'absolute',top:'140px',left:'0',width:'1px',height:'1px',pointerEvents:'none'});
    document.body.prepend(sentinel);
    new IntersectionObserver(([entry])=>{
      header.classList.toggle('is-compact',entry.boundingClientRect.top<0);
    }).observe(sentinel);
  }
  const motionTargets=new Set(document.querySelectorAll('.reveal'));
  document.querySelectorAll('[data-reveal-group]').forEach(group=>{
    [...group.children].forEach((item,index)=>{
      motionTargets.add(item);
      item.style.setProperty('--motion-delay',Math.min(index,3)*65+'ms');
    });
  });
  document.querySelectorAll('.faq-item,.site-footer .footer-top,.site-footer .footer-signature').forEach(item=>motionTargets.add(item));
  const legalHero=document.querySelector('.documents')?.closest('main')?.querySelector('.hero');
  if(legalHero)motionTargets.add(legalHero); // Legal text itself stays visible.
  document.querySelectorAll('.values,.feature-summary,.app-list,.chart').forEach(group=>{
    const children=group.querySelectorAll('.value,.summary-row,.app-row,.bar');
    children.forEach((item,index)=>item.style.setProperty('--motion-child',Math.min(index,6)*45+'ms'));
  });
  const targets=[...motionTargets];
  let observer=null;
  function show(item,animate=true){
    if(!motionTargets.has(item))return;
    if(observer)observer.unobserve(item);
    motionTargets.delete(item);
    item.classList.remove('motion-pending');
    if(animate&&!reducedMotion.matches)item.classList.add('motion-seen');
  }
  // Focus, deep links, and reduced motion never wait for an animation.
  function showFor(element){
    if(!element)return;
    for(const item of [...motionTargets]){
      if(item===element||item.contains(element))show(item,false);
    }
  }
  function showHash(){
    try{if(location.hash)showFor(document.getElementById(decodeURIComponent(location.hash.slice(1))));}catch(_){}
  }
  document.addEventListener('focusin',event=>showFor(event.target));
  window.addEventListener('hashchange',showHash);
  window.addEventListener('pageshow',showHash);
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',event=>{
    if(event.matches){
      for(const item of [...motionTargets])show(item,false);
      observer?.disconnect();
      document.querySelectorAll('.motion-seen').forEach(item=>item.classList.remove('motion-seen'));
    }
  });
  if('IntersectionObserver' in window&&!reducedMotion.matches){
    // Create the observer before hiding any offscreen items; above-the-fold remains usable.
    observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting)show(entry.target);});
    },{threshold:0,rootMargin:'0px 0px -24px 0px'});
    const initial=targets.map(item=>({item,rect:item.getBoundingClientRect()}));
    for(const {item,rect} of initial){
      if(rect.top<window.innerHeight&&rect.bottom>0)show(item,true);
      else if(rect.bottom<=0)show(item,false);
      else{item.classList.add('motion-pending');observer.observe(item);}
    }
    showHash();
  }else for(const item of targets)show(item,false);
})();
