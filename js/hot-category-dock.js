(function(){
  let wrapper=null,section=null,page=null,original=null,observer=null,control=null,wasVisible=false;
  function sync(){
    if(!wrapper||!section||!page)return;
    const visible=getComputedStyle(page).display!=='none'&&getComputedStyle(section).display!=='none';
    const becameVisible=visible&&!wasVisible;wasVisible=visible;
    window.flSetDockVisible(wrapper,visible);
    if(becameVisible)requestAnimationFrame(function(){
      const selected=original.querySelector('.hot-tab.is-active,.hot-tab.active');
      if(!control.__flSegmentedControl?.state&&!control.classList.contains('is-glass-in-transit'))control.flSegmentedSync?.(selected?.dataset.type||'weibo');
    });
  }
  window.addEventListener('fl:tool-page-enter',function(event){
    if(event.detail?.name!=='introHot')return;
    const nextPage=document.getElementById('pageIntroPage');
    const nextSection=document.getElementById('sectionHot');
    const nextOriginal=nextSection?.querySelector('.fl-hot-segmented-control');
    if(!nextPage||!nextSection||!nextOriginal)return;
    nextOriginal.querySelector('[data-type="zhihu"]')?.remove();
    if(!wrapper){
      wrapper=document.createElement('nav');wrapper.className='home-category-dock home-main-category-dock hot-category-dock';
      wrapper.setAttribute('aria-label','热搜平台');wrapper.hidden=true;document.body.appendChild(wrapper);
    }
    if(original!==nextOriginal){
      original=nextOriginal;original.style.display='none';
      control=original.cloneNode(true);control.style.display='';control.id='hotDockControl';
      const icons={
        weibo:'<circle cx="10" cy="15" r="5"/><circle cx="10" cy="15" r="1.2"/><path d="M14 8c3-1 5 1 5 3M15 4c4-1 7 2 7 6M4 13c1-3 5-6 8-5"/>',
        bilibili:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="m7 3 3 4m7-4-3 4M8.5 12v2M15.5 12v2M9 17h6"/>',
        baidu:'<circle cx="6" cy="8" r="1.7"/><circle cx="11" cy="5" r="1.7"/><circle cx="16" cy="6" r="1.7"/><circle cx="20" cy="10" r="1.7"/><path d="M5.5 16.5c.5-2.3 3-4.5 5.4-4.8 2.2-.3 4.6 1.4 6.1 3.5 1.4 2-.3 4.1-2.5 3.8l-2.3-.7-2.4 1c-2.1.7-4.7-.4-4.3-2.8Z"/>',
        douyin:'<path d="M13.5 4v11.8a3.5 3.5 0 1 1-3-3.5M13.5 4c.5 3 2.2 4.5 5.5 4.8"/>'
      };
      control.querySelectorAll('.fl-segmented-option').forEach(button=>{
        const title=button.textContent.trim(),icon=icons[button.dataset.type];if(!icon)return;
        button.innerHTML='<span class="home-dock-label"><svg class="home-dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icon+'</svg><span class="home-dock-text">'+title+'</span></span>';
      });
      control.querySelectorAll('.fl-segmented-option').forEach(function(button){button.removeAttribute('onclick');});
      wrapper.replaceChildren(control);
      window.flBindHomeDockInteractions?.(control,wrapper);
      window.flInitSegmentedControl(control,{
        liquid:true,
        getThumbExtraWidth:window.flHomeDockExtraWidth,
        getValue:function(){return control.querySelector('.hot-tab.is-active,.hot-tab.active')?.dataset.type||'weibo';},
        getOptionValue:function(button){return button.dataset.type;},
        handleClick:true,
        onChange:function(value){
          const source=original.querySelector('.hot-tab[data-type="'+value+'"]');
          if(source&&typeof window.loadHot==='function')window.loadHot(value,source);
        }
      });
    }
    if(section!==nextSection||page!==nextPage){
      if(observer)observer.disconnect();section=nextSection;page=nextPage;wasVisible=false;
      observer=new MutationObserver(sync);
      observer.observe(section,{attributes:true,attributeFilter:['style','class']});
      observer.observe(page,{attributes:true,attributeFilter:['style','class']});
    }
    sync();
  });
})();
