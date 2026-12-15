window.flSetDockVisible=(function(){
  const timers=new WeakMap(),entries=new WeakMap();
  let swap=null;
  function clearEntry(dock){
    const entry=entries.get(dock);if(entry){clearTimeout(entry.timer);entry.control?.removeEventListener('animationend',entry.end);entries.delete(dock);}
    dock.classList.remove('is-entering');
  }
  function enter(dock){
    clearEntry(dock);const control=dock.querySelector('.fl-segmented-control');if(!control)return;
    const end=function(event){if(event.target===control&&event.animationName==='fl-dock-enter')clearEntry(dock);};
    control.addEventListener('animationend',end);dock.classList.add('is-entering');
    entries.set(dock,{control,end,timer:setTimeout(function(){clearEntry(dock);},1100)});
  }
  function clearExit(dock){const timer=timers.get(dock);if(timer!==undefined){clearTimeout(timer);timers.delete(dock);}dock.classList.remove('is-exiting');}
  function cancelSwap(){
    if(!swap)return;cancelAnimationFrame(swap.frame);swap.to.style.removeProperty('visibility');swap.to.hidden=true;swap.to.inert=true;
    swap.from.hidden=false;swap.from.inert=false;swap=null;
  }
  function hide(dock){
    if(dock.hidden||timers.has(dock))return;
    clearEntry(dock);dock.inert=true;
    if(document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches){dock.hidden=true;return;}
    dock.classList.add('is-exiting');
    timers.set(dock,setTimeout(function(){dock.hidden=true;dock.classList.remove('is-exiting');timers.delete(dock);},320));
  }
  return function(dock,visible){
    if(swap&&!visible&&dock!==swap.to){if(dock!==swap.from)hide(dock);return;}
    if(swap&&dock===swap.to&&visible)return;
    if(swap){const old=swap.from;cancelSwap();if(old!==dock)hide(old);}
    if(!visible){hide(dock);return;}
    clearExit(dock);
    if(!dock.hidden){dock.inert=false;return;}
    const previous=[...document.querySelectorAll('nav.home-category-dock')].find(other=>other!==dock&&!other.hidden&&other.isConnected);
    if(!previous||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(!previous&&!document.hidden&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)enter(dock);
      dock.inert=false;dock.hidden=false;return;
    }
    clearExit(previous);clearEntry(previous);
    previous.inert=true;dock.hidden=false;dock.inert=true;dock.style.visibility='hidden';
    const pending=swap={from:previous,to:dock,frame:0};
    pending.frame=requestAnimationFrame(function(){pending.frame=requestAnimationFrame(function(){
      if(swap!==pending)return;
      const from=previous.querySelector('.fl-segmented-thumb'),control=dock.querySelector('.fl-segmented-control'),thumb=control?.querySelector('.fl-segmented-thumb');
      const a=from?.getBoundingClientRect(),b=thumb?.getBoundingClientRect();
      const delta=a&&b?(a.left+a.right-b.left-b.right)/2:0;
      previous.hidden=true;previous.inert=true;dock.style.removeProperty('visibility');dock.inert=false;swap=null;
      if(!thumb||!Number.isFinite(delta)||Math.abs(delta)<1)return;
      const controller=control.__flSegmentedControl,motion=controller?.motion;
      if(motion){
        const target=parseFloat(getComputedStyle(thumb).translate)||0;
        const scale=control.getBoundingClientRect().width/control.offsetWidth||1;
        motion.snap(target+delta/scale);motion.begin(target);motion.settle(target);
      }else{
        const animation=thumb.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0px)'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
        control.addEventListener('pointerdown',()=>animation.cancel(),{once:true});
      }
    });});
  };
})();
window.flHomeDockExtraWidth=(function(){
  const mobile=window.matchMedia('(max-width:600px)');
  return function(size){return mobile.matches?Math.max(0,size.controlWidth*.30-size.optionWidth):-8;};
})();
window.flBindHomeDockInteractions=function(control,dock){
  if(!control||!dock||control.__flHomeDockInteractions)return;
  control.__flHomeDockInteractions=true;
  // 选中后只动画图标内部的线条和形状，不缩放整个图标。
  let selected=control.querySelector('.fl-segmented-option.is-active, .fl-segmented-option.active');
  let landedSelection=selected, iconAnimations=[];
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  function animateIcon(icon,button){
    const value=button.dataset.value||button.dataset.cat||button.dataset.type||button.dataset.tab;
    const parts=[...icon.children];
    const play=(node,frames,options)=>{if(node)iconAnimations.push(node.animate(frames,options));};
    const timing={duration:650,easing:'ease-in-out'};
    if(value==='all'&&parts.length===4){
      // 四个方块向中心错开旋转，重新组成网格。
      const moves=[['3px','3px'],['-3px','3px'],['3px','-3px'],['-3px','-3px']];
      parts.forEach((part,i)=>play(part,[
        {transform:'translate(0,0) rotate(0deg)',transformBox:'fill-box',transformOrigin:'center'},
        {transform:'translate('+moves[i][0]+','+moves[i][1]+') rotate(45deg)',transformBox:'fill-box',transformOrigin:'center',offset:.48},
        {transform:'translate(0,0) rotate(0deg)',transformBox:'fill-box',transformOrigin:'center'}
      ],{...timing,delay:i*35}));
    }else if(value==='network'){
      // 地球外轮廓不动，经线收窄再展开，像球体转了一圈。
      play(parts[1],[{transform:'scaleX(1)'},{transform:'scaleX(.08)',offset:.45},{transform:'scaleX(1)'}],{...timing,duration:800});
      parts[1]?.style.setProperty('transform-origin','12px 12px');
    }else if(value==='text'){
      // 字母 A 和数字 1 的笔画收缩、伸展，图标轮廓会实际变化。
      play(parts[0],[
        {d:'path("m3 18 5-12 5 12M5 14h6M16 9l3-2v11M16 18h6")'},
        {d:'path("m3 18 5-9 5 9M5 15h6M16 10l3-2v10M16 18h6")',offset:.5},
        {d:'path("m3 18 5-12 5 12M5 14h6M16 9l3-2v11M16 18h6")'}
      ],{...timing,duration:750});
    }else if(value==='life'){
      // 房门围绕左边缘打开、关上，屋顶和墙保持原位。
      parts[0]?.style.setProperty('transform-origin','9px 16px');
      play(parts[0],[{transform:'scaleX(1)'},{transform:'scaleX(.15)',offset:.5},{transform:'scaleX(1)'}],{...timing,duration:750});
    }else{
      // 其余分类按图标的各条轮廓依次绘制，形成图形自身的变化。
      parts.forEach((part,i)=>{
        if(typeof part.getTotalLength!=='function')return;
        const length=part.getTotalLength();if(!length)return;
        play(part,[{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:520,delay:Math.min(i*75,225),easing:'ease-out'});
      });
    }
  }
  function cancelIconAnimations(){iconAnimations.forEach(animation=>animation.cancel());iconAnimations=[];}
  control.addEventListener('pointerdown',cancelIconAnimations,{capture:true});
  new MutationObserver(function(){
    const next=control.querySelector('.fl-segmented-option.is-active, .fl-segmented-option.active');
    if(!next||next===selected)return;
    selected=next;cancelIconAnimations();
  }).observe(control,{subtree:true,attributes:true,attributeFilter:['class']});
  control.addEventListener('fl:dock-landed',function(){
    const next=control.querySelector('.fl-segmented-option.is-active, .fl-segmented-option.active');
    if(!next||next===landedSelection||control.__flSegmentedControl?.state)return;
    selected=next;landedSelection=next;cancelIconAnimations();
    if(reducedMotion.matches||!control.isConnected||!control.getClientRects().length||!next.isConnected)return;
    const icon=next.querySelector('.home-dock-icon');if(!icon)return;
    animateIcon(icon,next);
  });
  function updateDockWidth(){
    const count=control.querySelectorAll(':scope > .fl-segmented-option').length;
    if(!count)return;
    const slots=Math.min(count,4);dock.classList.toggle('is-short-dock',slots<4);
    dock.style.setProperty('--dock-width-percent',(slots*25)+'%');
    dock.style.setProperty('--dock-max-width',(slots*180)+'px');
    dock.style.setProperty('--dock-edge-extension',slots<4?'0%':'3%');
  }
  updateDockWidth();new MutationObserver(updateDockWidth).observe(control,{childList:true});
  dock.addEventListener('pointerdown',function(){dock.classList.add('is-pointer');},{capture:true});
  dock.addEventListener('keydown',function(){dock.classList.remove('is-pointer');},{capture:true});
  let swayPointer=null,swayLastX=0,swayTimer=null;
  function resetSway(){if(swayTimer!==null){clearTimeout(swayTimer);swayTimer=null;}control.style.removeProperty('--dock-sway-x');}
  control.addEventListener('pointerdown',function(event){
    if(!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
    swayPointer=event.pointerId;swayLastX=event.clientX;resetSway();
  });
  control.addEventListener('pointermove',function(event){
    if(event.pointerId!==swayPointer||!control.classList.contains('is-dragging'))return;
    const delta=event.clientX-swayLastX;swayLastX=event.clientX;
    if(Math.abs(delta)<.5)return;
    const strength=Math.max(-1,Math.min(1,delta/8));control.style.setProperty('--dock-sway-x',(strength*3).toFixed(2)+'px');
    if(swayTimer!==null)clearTimeout(swayTimer);swayTimer=setTimeout(resetSway,140);
  });
  function stopSway(event){if(event.pointerId!==swayPointer)return;swayPointer=null;resetSway();}
  control.addEventListener('pointerup',stopSway);control.addEventListener('pointercancel',stopSway);control.addEventListener('lostpointercapture',stopSway);
};
(function(){
  const control=document.getElementById('homeCategoryDock');
  const home=document.querySelector('.page-home');
  const grid=document.querySelector('.page-home > .home-buttons');
  const dock=control&&control.closest('.home-category-dock');
  if(!control||!home||!grid||!dock||typeof window.flInitSegmentedControl!=='function')return;
  function syncVisibility(){
    const visible=getComputedStyle(home).display!=='none';
    window.flSetDockVisible(dock,visible);
    if(visible)requestAnimationFrame(function(){control.flSegmentedSync?.(control.querySelector('.is-active')?.dataset.value||'all');});
  }
  new MutationObserver(syncVisibility).observe(home,{attributes:true,attributeFilter:['style','class']});
  syncVisibility();
  window.flBindHomeDockInteractions(control,dock);
  const network=new Set(['currency','iplookup','dnsquery','domaincheck','weather','translate','sitecheck','oilprice','videoparse','imghost','qq','qqgroup','downloadAssist']);
  const text=new Set(['aes','textutil','random','base64','passwordPage','morsePage','numgen','pwcheck','caesarPage','hexconvert','uuidgen','jsonfmt','timestamp','reverseTextPage']);
  function filter(category){
    grid.querySelectorAll('.home-btn').forEach(function(card){
      const match=(card.getAttribute('onclick')||'').match(/openPage\(['"]([^'"]+)['"]\)/);
      const route=match&&match[1];
      const group=network.has(route)?'network':text.has(route)?'text':'life';
      card.style.display=category==='all'||category===group?'':'none';
    });
  }
  window.flInitSegmentedControl(control,{
    liquid:true,
    getThumbExtraWidth:window.flHomeDockExtraWidth,
    getValue:function(){return control.querySelector('.is-active')?.dataset.value||'all';},
    getOptionValue:function(button){return button.dataset.value;},
    handleClick:true,
    onChange:filter
  });
  window.addEventListener('fl:tool-page-enter',function(event){if(event.detail&&event.detail.name==='home')control.flSegmentedSync?.(control.querySelector('.is-active')?.dataset.value||'all');});
})();
