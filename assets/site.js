'use strict';
(() => {
  const all=(sel)=>Array.from(document.querySelectorAll(sel));
  const one=(sel)=>document.querySelector(sel);
  const slides=JSON.parse(one('#slide-data').textContent);
  let slide=0,timer,focused=null;
  const overlay=one('#booking-overlay');
  function activeTab(key){
    const group=key.split('.')[0],value=key.split('.')[1];
    all('[data-group]').filter(el=>el.dataset.group===group).forEach(el=>{
      const active=el.dataset.value===value;
      el.setAttribute('aria-pressed',String(active));
      const marker=el.querySelector('[data-mark]');
      if(marker)marker.textContent=active?'✓':'○';
    });
    all('[data-panel]').filter(el=>el.dataset.panel.startsWith(group+'.')).forEach(el=>el.hidden=el.dataset.panel!==key);
  }
  function setSlide(n){
    slide=(n+slides.length)%slides.length;
    all('[data-slide-image]').forEach(img=>{img.src=slides[slide][0];img.alt=slides[slide][1];});
    all('[data-slide-number]').forEach(el=>el.textContent=(slide+1)+' / '+slides.length);
    all('[data-slide-caption]').forEach(el=>el.textContent=slides[slide][1]);
    all('[data-slide]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.slide)===slide)));
  }
  function schedule(){clearInterval(timer);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>setSlide(slide+1),4500);}
  function modalState(){
    const isDetail=all('[data-panel^="detail."]').some(el=>!el.hidden);
    const isPopup=overlay&&!overlay.hidden;
    document.body.classList.toggle('modal-open',isDetail||isPopup);
  }
  function closeDetail(){
    all('[data-panel^="detail."]').forEach(el=>el.hidden=true);
    modalState();if(focused){focused.focus();focused=null;}
  }
  function openDetail(key,trigger){
    closeDetail();focused=trigger;
    const panel=one('[data-panel="detail.'+key+'"]');
    if(panel){panel.hidden=false;modalState();const close=panel.querySelector('[data-action="closeDetail"]');if(close)close.focus();}
  }
  function refreshPopup(){
    if(!overlay)return;
    overlay.hidden=!all('[data-popup]').some(el=>!el.hidden);
    modalState();
  }
  function closePopup(key,hideToday){
    const card=one('[data-popup="'+key+'"]');if(card)card.hidden=true;
    if(hideToday){try{const end=new Date();end.setHours(23,59,59,999);localStorage.setItem('gosa_pop'+key.slice(1)+'_hide_until',String(end.getTime()));}catch(e){}}
    refreshPopup();
  }
  if(overlay){
    all('[data-popup]').forEach(el=>{try{el.hidden=Number(localStorage.getItem('gosa_pop'+el.dataset.popup.slice(1)+'_hide_until')||0)>Date.now();}catch(e){}});
    refreshPopup();
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-action],[data-slide]');
    if(!target)return;
    if(target.hasAttribute('data-slide')){setSlide(Number(target.dataset.slide));schedule();return;}
    const action=target.dataset.action||'';
    if(action.startsWith('tab:'))activeTab(action.slice(4));
    else if(action.startsWith('open.'))openDetail(action.slice(5),target);
    else if(action==='closeDetail')closeDetail();
    else if(action==='nextSlide'||action==='prevSlide'){setSlide(slide+(action==='nextSlide'?1:-1));schedule();}
    else if(action==='p1.toGallery'){closePopup('p1',false);activeTab('gal.build');}
    else if(/^p1\.(close|hideToday)$/.test(action)){const [key,method]=action.split('.');closePopup(key,method==='hideToday');}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(overlay&&!overlay.hidden){closePopup('p1',false);}else closeDetail();}
  });
  schedule();
  // Re-evaluate the layout if the viewport crosses the original 768px breakpoint.
  const media=matchMedia('(max-width: 767px)');
  function route(){const mobile=document.body.classList.contains('mobile');if(media.matches!==mobile){location.replace((media.matches?'./mobile.html':'./')+location.search+location.hash);}}
  if(media.addEventListener)media.addEventListener('change',route);else media.addListener(route);
})();


// TOP link from the updated Claude design. One shared handler for PC and mobile.
(() => {
  const top = document.getElementById('gosa-back-to-top');
  if (!top) return;
  const sync = () => { top.hidden = window.scrollY <= 320; };
  top.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  });
  window.addEventListener('scroll', sync, {passive: true});
  window.addEventListener('pageshow', sync);
  sync();
})();
