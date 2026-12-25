(() => {
  document.documentElement.classList.add('js');
  const menu=document.getElementById('siteMenu');
  const links=document.getElementById('mainNavigation');
  if(menu&&links){
    const desktop=window.matchMedia('(min-width:961px)');
    function setMenu(open){
      if(!open&&!desktop.matches&&links.contains(document.activeElement))menu.focus();
      links.classList.toggle('mobile-open',open);
      links.inert=!desktop.matches&&!open;
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
      menu.textContent=open?'×':'☰';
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
  // Reveal sections as they enter the viewport; once revealed, they stay visible.
document.documentElement.classList.add('js');
document.querySelectorAll('[data-reveal-group]').forEach(group=>{
  [...group.children].forEach((item,index)=>{
    if(!item.classList.contains('reveal')) item.classList.add('reveal');
    item.style.transitionDelay=(Math.min(index,4)*110)+'ms';
  });
});
if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const revealObserver=new IntersectionObserver((entries,observer)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    });
  },{threshold:0.12,rootMargin:'0px 0px -45px 0px'});
  document.querySelectorAll('.reveal').forEach(item=>revealObserver.observe(item));
}else{document.querySelectorAll('.reveal').forEach(item=>item.classList.add('is-visible'));}


})();
