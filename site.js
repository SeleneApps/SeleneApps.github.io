(() => {
  document.documentElement.classList.add('js');
  const menu=document.getElementById('siteMenu');
  const links=document.getElementById('mainNavigation');
  if(menu&&links){
    function setMenu(open){links.classList.toggle('mobile-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.textContent=open?'×':'☰';}
    menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
    links.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
    document.addEventListener('click',event=>{if(menu.getAttribute('aria-expanded')==='true'&&!menu.contains(event.target)&&!links.contains(event.target))setMenu(false);});
    const desktop=window.matchMedia('(min-width:961px)');
    if(desktop.addEventListener)desktop.addEventListener('change',event=>{if(event.matches)setMenu(false);});
  }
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
