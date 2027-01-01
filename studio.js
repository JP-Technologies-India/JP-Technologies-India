(() => {
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const studioData=[
 {title:'Software built around you.',desc:'Have a brief? We design and develop custom web, mobile and business applications.',link:'solutions.html',label:'Explore Solutions'},
 {title:'Original ideas, taking shape.',desc:'Our own software is in development. No products have been released yet.',link:'products.html',label:'Explore Products'},
 {title:'Software for your industry.',desc:'See how we can connect teams and adapt software to the way your industry works.',link:'industries.html',label:'Explore Industry Solutions'}];
 const studio=$('#studio-photo'), info=$('#studio-info');
 if(studio && info){
  const buttons=$$('[data-studio]');
  const choose=i=>{
   const d=studioData[i];if(!d)return;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.studio===i)));
   studio.dataset.active=String(i);
   $('#studio-title').textContent=d.title;$('#studio-description').textContent=d.desc;
   $('#studio-link').href=d.link;$('#studio-link').textContent=d.label;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches) info.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
  };
  buttons.forEach(b=>b.onclick=()=>{choose(+b.dataset.studio);if(b.classList.contains('hotspot') && info.getBoundingClientRect().bottom>innerHeight)info.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});choose(0);
 }
 const scope=$$('[data-scope]');
 if(scope.length){
  const selected=new Set(), summary=$('#scope-items'), empty=$('#scope-empty'), link=$('#scope-link');
  scope.forEach(b=>b.onclick=()=>{
   const k=b.dataset.scope;
   if(selected.has(k))selected.delete(k);else selected.add(k);
   b.setAttribute('aria-pressed',String(selected.has(k)));
   summary.replaceChildren(...Array.from(selected,k=>{const li=document.createElement('li');li.textContent=k;return li}));
   empty.hidden=selected.size>0;
   link.href='contact.html?topic=project'+(selected.size?'&scope='+encodeURIComponent(Array.from(selected).join(', ')):'');
  });
 }
 const tabs=$$('[data-lab]');
 if(tabs.length){
  const display=$('.lab-display'), panels=$$('.stage-copy',display);
  tabs.forEach((button,index)=>button.addEventListener('click',()=>{
   if(button.getAttribute('aria-pressed')==='true')return;
   tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-pressed', String(i===index));
    panels[i].setAttribute('aria-hidden', String(i!==index));
   });
   display.dataset.stage=String(index);
  }));
 }
 const form=$('#enquiry');
 if(form){
  const scopeValue=new URLSearchParams(location.search).get('scope');
  if(scopeValue && new URLSearchParams(location.search).get('topic')==='project' && !$('#message').value)$('#message').value='Project areas: '+scopeValue.slice(0,240)+'\n\nRequirements: ';
  const count=$('#form-count'),progress=$('#form-progress');
  const update=()=>{
   const n=['name','email','subject','message'].map(k=>$('#'+k)).filter(el=>el.value.trim()&&el.validity.valid).length;
   count.textContent=n+' of 4 required fields';progress.value=n;
  };
  form.addEventListener('input',update);form.addEventListener('change',()=>setTimeout(update,0));form.addEventListener('reset',()=>setTimeout(update,0));window.addEventListener('DOMContentLoaded',update);update();
 }
 // Editorial reveals use intersection observation; all content remains visible without JS.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
  const ob=new IntersectionObserver((entries)=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('arrived');ob.unobserve(e.target)}
  }),{threshold:.12});
  $$('.division-row,.value-grid,.section-head,.process-grid>div,.model-strip>div').forEach(el=>{el.classList.add('reveal-motion');ob.observe(el)});
 }
})();
