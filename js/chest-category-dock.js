(function(){
  let wrapper=null,page=null,observer=null,wasVisible=false;
  function sync(){
    if(!wrapper||!page)return;
    const visible=getComputedStyle(page).display!=='none';
    const becameVisible=visible&&!wasVisible;wasVisible=visible;
    window.flSetDockVisible(wrapper,visible);
    if(becameVisible)requestAnimationFrame(function(){
      const control=wrapper.querySelector('#chestCategories');
      const active=control?.querySelector('.fl-segmented-option.is-active,.fl-segmented-option.active');
      if(control&&active&&!control.__flSegmentedControl?.state&&!control.classList.contains('is-glass-in-transit'))control.flSegmentedSync?.(active.dataset.cat);
    });
  }
  window.addEventListener('fl:tool-page-enter',function(event){
    if(event.detail?.name!=='chestHome')return;
    const nextPage=document.getElementById('pageChestHome');
    const control=document.getElementById('chestCategories');
    if(!nextPage||!control)return;
    if(!wrapper){
      wrapper=document.createElement('nav');wrapper.className='home-category-dock home-main-category-dock chest-category-dock';
      wrapper.setAttribute('aria-label','百宝箱分类');wrapper.hidden=true;document.body.appendChild(wrapper);
    }
    if(control.parentElement!==wrapper)wrapper.appendChild(control);
    const icons={
      all:'<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>',
      game:'<path d="M7.5 5.2h9c2.4 0 3.8 1.8 4.3 4.2l1 6.4c.4 2.7-2.1 4.2-4 2.5L15 15.7H9l-2.8 2.6c-1.9 1.7-4.4.2-4-2.5l1-6.4c.5-2.4 1.9-4.2 4.3-4.2Z"/><path d="M7 10v4M5 12h4M16 11h.01M18 13h.01"/>',
      fun:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c.8 1.3 2 2 3.5 2s2.7-.7 3.5-2M8.5 9.5h.01M15.5 9.5h.01"/>',
      fortune:'<circle cx="12" cy="10" r="7"/><path d="M8 16.2 6.5 20h11L16 16.2M9 10h.01M12 7v2M11 8h2M15 11h.01"/>'
    };
    control.querySelectorAll('.chest-cat-btn').forEach(function(button){
      if(button.querySelector('.home-dock-label')||!icons[button.dataset.cat])return;
      const title=button.textContent.trim();button.type='button';
      button.innerHTML='<span class="home-dock-label"><svg class="home-dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[button.dataset.cat]+'</svg><span class="home-dock-text">'+title+'</span></span>';
    });
    window.flBindHomeDockInteractions?.(control,wrapper);

    if(page!==nextPage){
      if(observer)observer.disconnect();page=nextPage;wasVisible=false;
      observer=new MutationObserver(sync);observer.observe(page,{attributes:true,attributeFilter:['style','class']});
    }
    sync();
  });
})();
