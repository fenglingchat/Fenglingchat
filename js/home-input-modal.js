/* 全站统一的玻璃风格文字输入弹窗。使用 window.flPrompt(options)，返回 Promise<string|null>。 */
(function(){
  if(typeof window.flPrompt==='function')return;

  const mask=document.createElement('div');
  mask.id='flInputTextModal';
  mask.className='modal-mask fl-personal-modal-host fl-input-modal-mask';
  mask.style.display='none';
  mask.innerHTML=`
    <div class="modal-box personal-modal-box fl-input-modal-box" role="dialog" aria-modal="true" aria-labelledby="flInputTextTitle" tabindex="-1">
      <div class="personal-modal-scroll fl-input-modal-scroll">
        <h4 class="fl-input-modal-heading" id="flInputTextTitle"><span class="fl-input-modal-title-icon" aria-hidden="true">✎</span><span data-fl-input-title>输入文字</span></h4>
        <div class="fl-input-modal-content">
          <p id="flInputTextMessage" class="fl-input-modal-message" data-fl-input-message hidden></p>
          <label for="flInputTextField" data-fl-input-label>请输入文字</label>
          <input id="flInputTextField" class="fl-input-modal-field" type="text" autocomplete="off" aria-describedby="flInputTextMessage flInputTextError" data-fl-input-field>
          <span id="flInputTextError" class="fl-input-modal-error" data-fl-input-error role="status" aria-live="polite" hidden></span>
        </div>
      </div>
      <div class="fl-input-modal-actions">
        <button type="button" class="fl-cancel-action-button" data-fl-use-cancel-material="true" data-fl-input-cancel>取消</button>
        <button type="button" class="personal-modal-confirm" data-fl-input-confirm><span aria-hidden="true">✓</span><span data-fl-input-confirm-label>确定</span></button>
      </div>
    </div>`;
  document.body.append(mask);

  const dialog=mask.querySelector('.fl-input-modal-box');
  const field=mask.querySelector('[data-fl-input-field]');
  const title=mask.querySelector('[data-fl-input-title]');
  const message=mask.querySelector('[data-fl-input-message]');
  const label=mask.querySelector('[data-fl-input-label]');
  const error=mask.querySelector('[data-fl-input-error]');
  const confirmLabel=mask.querySelector('[data-fl-input-confirm-label]');
  const cancelButton=mask.querySelector('[data-fl-input-cancel]');
  const confirmButton=mask.querySelector('[data-fl-input-confirm]');
  const requests=[];
  let active=null;
  let lastOpener=null;

  function showNext(){
    if(active||!requests.length)return;
    active=requests.shift();
    const options=active.options;
    title.textContent=options.title||'输入文字';
    message.textContent=options.message||'';
    message.hidden=!options.message;
    label.textContent=options.label||'请输入文字';
    field.value=options.value==null?'':String(options.value);
    field.placeholder=options.placeholder||'';
    field.maxLength=Number.isFinite(Number(options.maxLength))&&Number(options.maxLength)>0
      ?Math.min(1000,Math.floor(Number(options.maxLength))):500;
    field.setAttribute('aria-required',String(Boolean(options.required)));
    error.textContent='';
    error.hidden=true;
    field.removeAttribute('aria-invalid');
    confirmLabel.textContent=options.confirmText||'确定';
    cancelButton.textContent=options.cancelText||'取消';
    mask.classList.remove('closing');
    mask.style.display='flex';
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>dialog.focus({preventScroll:true}));
  }

  function finish(value){
    if(!active)return;
    const completed=active;
    active=null;
    if(typeof window.closeModalAnimated==='function')window.closeModalAnimated(mask);
    else{
      mask.classList.add('closing');
      setTimeout(()=>{mask.style.display='none';mask.classList.remove('closing');},200);
    }
    completed.resolve(value);
    setTimeout(()=>{
      if(requests.length)showNext();
      else completed.opener?.focus?.({preventScroll:true});
    },220);
  }

  function confirm(){
    if(!active)return;
    const value=field.value;
    if(active.options.required&&!value.trim()){
      error.textContent=active.options.requiredMessage||'请输入内容';
      error.hidden=false;
      field.setAttribute('aria-invalid','true');
      field.focus({preventScroll:true});
      return;
    }
    finish(value);
  }

  field.addEventListener('input',()=>{
    if(error.hidden)return;
    error.textContent='';
    error.hidden=true;
    field.removeAttribute('aria-invalid');
  });
  cancelButton.addEventListener('click',()=>finish(null));
  confirmButton.addEventListener('click',confirm);
  mask.addEventListener('click',event=>{if(event.target===mask)finish(null);});
  mask.addEventListener('keydown',event=>{
    if(event.key==='Tab'){
      const focusable=[field,cancelButton,confirmButton];
      const index=focusable.indexOf(document.activeElement);
      if(document.activeElement===dialog){event.preventDefault();(event.shiftKey?confirmButton:field).focus();}
      else if(event.shiftKey&&index===0){event.preventDefault();confirmButton.focus();}
      else if(!event.shiftKey&&index===focusable.length-1){event.preventDefault();field.focus();}
    }else if(event.key==='Escape'){
      event.preventDefault();
      finish(null);
    }else if(event.key==='Enter'&&!event.isComposing){
      event.preventDefault();
      confirm();
    }
  });

  window.flPrompt=function(options={}){
    if(typeof options==='string')options={message:options};
    else if(!options||typeof options!=='object')options={};
    return new Promise(resolve=>{
      const opener=active?.opener||requests[0]?.opener||(mask.contains(document.activeElement)?lastOpener:document.activeElement);
      lastOpener=opener;
      requests.push({options:{...options},resolve,opener});
      showNext();
    });
  };
})();
