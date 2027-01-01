(() => {
  const scene=document.getElementById('scene'),frame=document.getElementById('frame');
  const chairs=Array.from(scene.querySelectorAll('.chair'));
  const spin=document.getElementById('spin'),reset=document.getElementById('reset-view');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const size=90, mod=n=>((Math.round(n)%size)+size)%size;
  const src=n=>'assets/office/'+String(n).padStart(2,'0')+'.webp';
  let wanted=0,displayed=0,down=null,blockClick=false,raf=0,playing=false,leaving=false,loadedAll=false;
  const cache=new Map([[0,frame]]),pending=new Set();
  function align(){
    const w=scene.clientWidth,h=scene.clientHeight;
    if(!w)return;
    for(const chair of chairs){
      const angle=(Number(chair.dataset.chair)/5-displayed/size)*Math.PI*2;
      const x=Math.sin(angle),y=Math.cos(angle);
      const cx=w*(.5+.273*x),cy=h*(.517+.174*y);
      const label=chair.querySelector('span'),hw=label.offsetWidth/2;
      const targetX=Math.max(hw+3,Math.min(w-hw-3,w*(.5+.38*x)));
      const targetY=h*(.515+.312*y+(w < 520 ? .074 : .044)*Math.sin(Math.PI*y));
      chair.style.left=cx+'px';chair.style.top=cy+'px';
      label.style.left=(targetX-cx)+'px';label.style.top=(targetY-cy)+'px';
      // Each seat and its label share one link, even as the camera moves.
      const len=Math.hypot(targetX-cx,targetY-cy);
      chair.style.setProperty('--len',len+'px');
      chair.style.setProperty('--dir',Math.atan2(targetY-cy,targetX-cx)+'rad');
    }
  }
  function draw(n){
    if(n===displayed)return;
    frame.src=src(n);displayed=n;align();
  }
  function fetchFrame(n){
    if(cache.has(n)||pending.has(n))return;
    const img=new Image();pending.add(n);
    img.onload=()=>{
      pending.delete(n);cache.set(n,img);
      if(n===wanted)draw(n);
    };
    img.onerror=()=>{pending.delete(n)};
    img.src=src(n);
  }
  function move(value){
    wanted=mod(value);
    if(cache.has(wanted))draw(wanted);
    else{
      fetchFrame(wanted);
      for(let i=1;i<8;i++){
        if(cache.has(mod(wanted+i))){draw(mod(wanted+i));break}
        if(cache.has(mod(wanted-i))){draw(mod(wanted-i));break}
      }
    }
  }
  function warm(){
    if(loadedAll)return;
    loadedAll=true;
    let next=1;
    const run=()=>{
      for(let j=0;j<3&&next<=45;j++,next++){fetchFrame(mod(displayed+next));fetchFrame(mod(displayed-next));}
      if(next<=45)setTimeout(run,95);
    };
    run();
  }
  function stop(){
    cancelAnimationFrame(raf);playing=false;
    spin.textContent='Rotate 360°';spin.setAttribute('aria-pressed','false');
  }
  function tour(){
    if(playing){stop();return}
    warm();playing=true;spin.textContent='Pause';spin.setAttribute('aria-pressed','true');
    const start=performance.now(),at=displayed;
    function step(now){
      const t=Math.min(1,(now-start)/7000);
      move(at+size*t);
      if(t===1){stop();return}
      raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }
  function home(){
    stop();
    if(reduce.matches){move(0);return}
    const start=performance.now(),delta=displayed<=45?displayed:displayed-90;
    function step(now){
      const t=Math.min(1,(now-start)/580);
      move(delta*(1-t)**2);
      if(t<1)raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }
  spin.onclick=tour;reset.onclick=home;
  scene.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary||leaving)return;
    stop();warm();blockClick=false;
    down={x:event.clientX,y:event.clientY,frame:displayed,id:event.pointerId};
  });
  scene.addEventListener('pointermove',event=>{
    if(!down||down.id!==event.pointerId)return;
    const dx=event.clientX-down.x,dy=event.clientY-down.y;
    if(!blockClick&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){
      blockClick=true;scene.setPointerCapture(event.pointerId);scene.classList.add('dragging');
    }
    if(blockClick)move(down.frame-dx*size/(scene.clientWidth*1.38));
  });
  function release(){
    down=null;scene.classList.remove('dragging');
    if(blockClick)setTimeout(()=>{if(!down)blockClick=false},150);
  }
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  scene.addEventListener('dragstart',e=>e.preventDefault());
  scene.addEventListener('keydown',event=>{
    if(['ArrowLeft','ArrowRight','Home'].includes(event.key)){
      stop();warm();event.preventDefault();
      move(event.key==='Home'?0:wanted+(event.key==='ArrowLeft'?-3:3));
    }
  });
  scene.addEventListener('click',event=>{
    if(blockClick){event.preventDefault();return}
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const chair=event.target.closest('a');
    if(!chair||reduce.matches)return;
    event.preventDefault();if(leaving)return;
    stop();leaving=true;
    scene.style.transformOrigin=chair.style.left+' '+chair.style.top;
    chair.classList.add('chosen');scene.classList.add('opening');
    setTimeout(()=>{location.assign(chair.getAttribute('href'))},280);
  });
  window.addEventListener('pageshow',()=>{
    leaving=false;scene.classList.remove('opening');
    chairs.forEach(a=>a.classList.remove('chosen'));align();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  new ResizeObserver(align).observe(scene);
  document.fonts.ready.then(align);align();
  scene.addEventListener('pointerenter',warm,{once:true});
  if(!navigator.connection?.saveData) window.addEventListener('load',()=>setTimeout(warm,1350),{once:true});
})();
