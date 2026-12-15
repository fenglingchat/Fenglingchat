/* 二维码与条形码共用批量内容列表、批量添加弹窗和图片预览。沿用 qr-batch 样式类。 */
(function(){
  if(window.flCreateCodeBatchInputs)return;
  window.flCreateCodeBatchInputs=function(options){
    const itemLabel=options.itemLabel;
    const idPrefix=options.idPrefix;
    const storagePrefix=options.storagePrefix;
    const inputPlaceholder=options.inputPlaceholder;
    const qrBatchInputPanel=document.createElement('section');
    qrBatchInputPanel.className='qr-batch-input-panel';
    qrBatchInputPanel.hidden=true;
    const qrBatchInputHint=document.createElement('p');
    qrBatchInputHint.className='qr-batch-input-hint';
    qrBatchInputHint.textContent=`每个输入框对应一张${itemLabel}`;
    const qrBatchInputHeader=document.createElement('div');
    qrBatchInputHeader.className='qr-batch-input-header';
    const qrBatchInputList=document.createElement('div');
    qrBatchInputList.className='qr-batch-input-list';
    const qrBatchAddBtn=document.createElement('button');
    qrBatchAddBtn.type='button';
    qrBatchAddBtn.className='qr-batch-add-btn';
    qrBatchAddBtn.innerHTML=`<span aria-hidden="true">＋</span> 添加${itemLabel}`;
    const qrBatchBulkAddBtn=document.createElement('button');
    qrBatchBulkAddBtn.type='button';
    qrBatchBulkAddBtn.className='qr-batch-add-btn qr-batch-bulk-add-btn';
    qrBatchBulkAddBtn.innerHTML='<svg class="qr-batch-add-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.4"/><path d="M5.5 5.5h2M5.5 7.5h2M12 3.5h5.2a1.8 1.8 0 0 1 1.8 1.8v4.2M3.5 12h4.7a1.8 1.8 0 0 1 1.8 1.8V19M16.5 14v7M13 17.5h7"/></svg>批量添加';
    const qrBatchAddActions=document.createElement('div');
    qrBatchAddActions.className='qr-batch-add-actions';
    qrBatchAddActions.append(qrBatchAddBtn,qrBatchBulkAddBtn);
    qrBatchInputHeader.append(qrBatchInputHint,qrBatchAddActions);
    qrBatchInputPanel.append(qrBatchInputHeader,qrBatchInputList);
    options.content.after(qrBatchInputPanel);
    function updateQrBatchInputLabels(){
      Array.from(qrBatchInputList.children).forEach((row,index)=>{
        const input=row.querySelector('input');
        const indexLabel=row.querySelector('.qr-batch-input-index');
        const removeButton=row.querySelector('.qr-batch-remove-btn');
        const number=index+1;
        if(indexLabel)indexLabel.textContent=`${itemLabel} `+number;
        if(input){
          input.setAttribute('aria-label','第 '+number+` 个${itemLabel}内容`);
          input.placeholder=`${itemLabel} `+number+`：${inputPlaceholder}`;
        }
        if(removeButton)removeButton.disabled=qrBatchInputList.children.length===1;
      });
    }
    function getQrBatchLayoutSnapshot(){
      return {
        panelHeight:qrBatchInputPanel.getBoundingClientRect().height,
        rowPositions:new Map(
          Array.from(qrBatchInputList.children).map(row=>[row,row.getBoundingClientRect()])
        )
      };
    }
    function animateQrBatchPanelHeight(previousHeight){
      if(!previousHeight||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||typeof qrBatchInputPanel.animate!=='function')return;
      const nextHeight=qrBatchInputPanel.getBoundingClientRect().height;
      if(Math.abs(previousHeight-nextHeight)<1)return;
      qrBatchInputPanel._flResizeAnimation?.cancel();
      qrBatchInputPanel.classList.add('is-resizing');
      const animation=qrBatchInputPanel.animate([
        {height:`${previousHeight}px`},
        {height:`${nextHeight}px`}
      ],{
        duration:280,
        easing:'cubic-bezier(.22,.78,.32,1)',
        fill:'none'
      });
      qrBatchInputPanel._flResizeAnimation=animation;
      const clearResizeState=()=>{
        if(qrBatchInputPanel._flResizeAnimation!==animation)return;
        qrBatchInputPanel.classList.remove('is-resizing');
        qrBatchInputPanel._flResizeAnimation=null;
      };
      animation.onfinish=clearResizeState;
      animation.oncancel=clearResizeState;
    }
    function animateQrBatchReflow(previousPositions,rowsToAnimate=[]){
      if(!previousPositions?.size||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
      const selectedRows=[...new Set(rowsToAnimate)].filter(row=>row?.isConnected).slice(0,3);
      selectedRows.forEach(row=>{
        const before=previousPositions.get(row);
        if(!before||typeof row.animate!=='function')return;
        const after=row.getBoundingClientRect();
        const offsetX=before.left-after.left;
        const offsetY=before.top-after.top;
        const widthChanged=Math.abs(before.width-after.width)>=1;
        if(Math.abs(offsetX)<1&&Math.abs(offsetY)<1&&!widthChanged)return;
        const from={transform:`translate(${offsetX}px, ${offsetY}px)`};
        const to={transform:'translate(0, 0)'};
        if(widthChanged){
          from.width=`${before.width}px`;
          to.width=`${after.width}px`;
        }
        row.animate([from,to],{
          duration:340,
          easing:'cubic-bezier(.22,.78,.32,1)',
          fill:'none'
        });
      });
    }
    function addQrBatchInput(value='',shouldAnimate=true){
      if(qrBatchInputList.children.length>=100){
        showToast(`最多添加 100 个${itemLabel}内容`);
        return null;
      }
      const layoutSnapshot=shouldAnimate?getQrBatchLayoutSnapshot():null;
      const row=document.createElement('div');
      row.className='qr-batch-input-row'+(shouldAnimate?' is-entering':'');
      if(shouldAnimate){
        row.addEventListener('animationend',event=>{
          if(event.animationName==='flQrBatchRowIn')row.classList.remove('is-entering');
        });
      }
      const inputWrap=document.createElement('div');
      inputWrap.className='qr-batch-input-wrap';
      const indexLabel=document.createElement('span');
      indexLabel.className='qr-batch-input-index';
      const input=document.createElement('input');
      input.type='text';
      input.value=value;
      input.placeholder=`${inputPlaceholder}`;
      input.autocomplete='off';
      inputWrap.append(indexLabel,input);
      const removeButton=document.createElement('button');
      removeButton.type='button';
      removeButton.className='qr-batch-remove-btn';
      removeButton.setAttribute('aria-label',`删除此${itemLabel}内容`);
      removeButton.title=`删除此${itemLabel}内容`;
      removeButton.textContent='×';
      removeButton.addEventListener('click',()=>{
        if(qrBatchInputList.children.length===1){
          input.value='';
          input.focus();
          return;
        }
        if(row.classList.contains('is-leaving'))return;
        const finishRemoval=()=>{
          if(!row.isConnected)return;
          const removalIndex=Array.from(qrBatchInputList.children).indexOf(row);
          const layoutSnapshot=getQrBatchLayoutSnapshot();
          row.remove();
          updateQrBatchInputLabels();
          const rows=Array.from(qrBatchInputList.children);
          animateQrBatchReflow(layoutSnapshot.rowPositions,[
            rows[removalIndex],
            rows[removalIndex+1],
            rows.at(-1)
          ]);
          animateQrBatchPanelHeight(layoutSnapshot.panelHeight);
        };
        if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
          finishRemoval();
          return;
        }
        row.classList.remove('is-entering');
        row.classList.add('is-leaving');
        row.addEventListener('animationend',event=>{
          if(event.animationName==='flQrBatchRowOut')finishRemoval();
        },{once:true});
        window.setTimeout(finishRemoval,280);
      });
      row.append(inputWrap,removeButton);
      qrBatchInputList.append(row);
      updateQrBatchInputLabels();
      if(layoutSnapshot){
        const rows=Array.from(qrBatchInputList.children);
        animateQrBatchReflow(layoutSnapshot.rowPositions,[rows.at(-2),rows.at(-1)]);
        animateQrBatchPanelHeight(layoutSnapshot.panelHeight);
      }
      return input;
    }
    function resetQrBatchInputs(){
      qrBatchInputList.replaceChildren();
      for(let index=0;index<3;index+=1)addQrBatchInput('',false);
    }
    function buildQrBatchSequence(fields){
      const type=fields.type.value;
      const prefix=fields.prefix.value;
      const suffix=fields.suffix.value;
      const items=[];
      if(type==='custom'){
        const customItems=fields.custom.value.split(/\r?\n/).map(item=>item.trim()).filter(Boolean);
        if(!customItems.length)return {error:`请至少填写一行${itemLabel}内容`};
        if(customItems.length>100)return {error:`一次最多填写 100 行${itemLabel}内容`};
        items.push(...customItems);
      }else if(type==='random'){
        const countText=fields.randomCount.value.trim(), lengthText=fields.randomLength.value.trim();
        const count=Number(countText), length=Number(lengthText);
        if(!/^\d+$/.test(countText)||!Number.isSafeInteger(count)||count<1||count>100)return {error:'随机数量需要是 1 到 100 的整数'};
        if(!/^\d+$/.test(lengthText)||!Number.isSafeInteger(length)||length<1||length>32)return {error:'随机码长度需要是 1 到 32'};
        const alphabets={digits:'0123456789',upperNum:'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',mixed:'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'};
        const alphabet=alphabets[fields.randomAlphabet.value]||alphabets.upperNum;
        const combinations=length<=12?alphabet.length**length:Infinity;
        if(combinations<count)return {error:'当前随机码长度不足以生成不重复内容'};
        const generated=new Set();
        const randomIndex=max=>{
          if(globalThis.crypto?.getRandomValues){
            const range=0x100000000,limit=Math.floor(range/max)*max,buffer=new Uint32Array(1);
            do{globalThis.crypto.getRandomValues(buffer);}while(buffer[0]>=limit);
            return buffer[0]%max;
          }
          return Math.floor(Math.random()*max);
        };
        while(generated.size<count){
          let code='';
          for(let index=0;index<length;index+=1)code+=alphabet[randomIndex(alphabet.length)];
          generated.add(prefix+code+suffix);
        }
        items.push(...generated);
      }else{
        const stepText=fields.step.value.trim();
        const step=Number(stepText);
        if(!/^\d+$/.test(stepText)||!Number.isSafeInteger(step)||step<1)return {error:'步长需要是大于 0 的整数'};
        if(type==='num'){
        const startText=fields.start.value.trim(), endText=fields.end.value.trim();
        if(!/^-?\d+$/.test(startText)||!/^\-?\d+$/.test(endText))return {error:'请输入有效的开始数字和结束数字'};
        const start=Number(startText), end=Number(endText);
        if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end))return {error:'数字范围过大，请重新填写'};
        const padText=fields.pad.value.trim();
        if(padText!==''&&!/^\d+$/.test(padText))return {error:'补零位数只能填写非负整数'};
        if(padText!==''&&Number(padText)>20)return {error:'补零位数最多为 20'};
        const pad=padText===''?String(Math.max(Math.abs(start),Math.abs(end))).length:Number(padText);
        const direction=start<=end?1:-1;
        for(let value=start;direction>0?value<=end:value>=end;value+=direction*step){
          const sign=value<0?'-':'';
          items.push(prefix+sign+String(Math.abs(value)).padStart(pad,'0')+suffix);
          if(items.length>100)return {error:`一次最多生成 100 个${itemLabel}内容`};
        }
        }else{
        const startText=fields.start.value.trim().toUpperCase(), endText=fields.end.value.trim().toUpperCase();
        if(!/^[A-Z]$/.test(startText)||!/^[A-Z]$/.test(endText))return {error:'请输入 A-Z 范围内的字母'};
        const start=startText.charCodeAt(0), end=endText.charCodeAt(0), lower=type==='lower', direction=start<=end?1:-1;
        for(let value=start;direction>0?value<=end:value>=end;value+=direction*step){
          const letter=String.fromCharCode(value);
          items.push(prefix+(lower?letter.toLowerCase():letter)+suffix);
          if(items.length>100)return {error:`一次最多生成 100 个${itemLabel}内容`};
        }
        }
      }
      if(fields.shuffle.getAttribute('aria-checked')==='true'){
        for(let index=items.length-1;index>0;index-=1){
          const target=Math.floor(Math.random()*(index+1));
          [items[index],items[target]]=[items[target],items[index]];
        }
      }
      return {items};
    }
    function getQrBatchAvailableSlots(){
      const inputs=Array.from(qrBatchInputList.querySelectorAll('input'));
      return inputs.filter(input=>!input.value.trim()).length+Math.max(0,100-inputs.length);
    }
    function getQrBatchAdditionPlan(items,skipDuplicates){
      const existingItems=Array.from(qrBatchInputList.querySelectorAll('input')).map(input=>input.value.trim()).filter(Boolean);
      const seen=new Set(existingItems), addItems=[];
      let duplicateCount=0;
      items.forEach(item=>{
        const value=String(item).trim();
        const duplicate=seen.has(value);
        if(duplicate)duplicateCount+=1;
        if(!duplicate||!skipDuplicates)addItems.push(value);
        seen.add(value);
      });
      return {addItems,duplicateCount,occupied:existingItems.length,available:Math.max(0,100-existingItems.length)};
    }
    function buildQrBatchManualItems(content){
      const items=String(content||'').split(/\r?\n/).map(item=>item.trim()).filter(Boolean);
      if(!items.length)return {error:`请至少填写一行${itemLabel}内容`};
      if(items.length>100)return {error:'自定义内容最多 100 行'};
      return {items};
    }
    function createQrBatchAddModal(){
      document.getElementById(idPrefix+'BatchAddModal')?.remove();
      const modal=document.createElement('div');
      modal.id=idPrefix+'BatchAddModal';
      modal.className='modal-mask qr-batch-add-modal';
      modal.style.display='none';
      modal.innerHTML=`
        <div class="modal-box qr-batch-add-modal-box fl-modal-progressive-footer" role="dialog" aria-modal="true" aria-labelledby="qrBatchAddModalTitle">
          <div class="qr-batch-modal-header">
            <div><h4 id="qrBatchAddModalTitle">批量添加${itemLabel}</h4></div>
          </div>
          <div class="qr-batch-modal-scroll">
            <div class="qr-batch-modal-summary" aria-live="polite"><strong data-qr-batch-summary>将添加 100 个${itemLabel}内容</strong><span data-qr-batch-capacity></span></div>
            <div class="qr-batch-modal-preset">
              <label for="qrBatchPreset">常用格式</label>
              <div class="qr-batch-preset-controls"><select id="qrBatchPreset" data-qr-batch-preset></select><button type="button" class="qr-batch-small-btn" data-qr-batch-preset-save>保存</button><button type="button" class="qr-batch-small-btn" data-qr-batch-preset-delete disabled>删除</button></div>
            </div>
            <div class="qr-batch-modal-fields">
              <div><label for="qrBatchSequenceType">内容类型</label><select id="qrBatchSequenceType" data-qr-batch-field="type"><option value="num">数字序列</option><option value="upper">大写字母 A-Z</option><option value="lower">小写字母 a-z</option><option value="custom">自定义多行内容</option><option value="random">随机码</option></select></div>
              <div data-qr-batch-sequence-field><label for="qrBatchSequenceStep">步长</label><input id="qrBatchSequenceStep" data-qr-batch-field="step" value="1" inputmode="numeric"></div>
              <div data-qr-batch-sequence-field><label for="qrBatchSequenceStart" data-qr-batch-start-label>开始数字</label><input id="qrBatchSequenceStart" data-qr-batch-field="start" value="1" inputmode="numeric"></div>
              <div data-qr-batch-sequence-field><label for="qrBatchSequenceEnd" data-qr-batch-end-label>结束数字</label><input id="qrBatchSequenceEnd" data-qr-batch-field="end" value="100" inputmode="numeric"></div>
              <div data-qr-batch-generated-field><label for="qrBatchSequencePrefix">前缀</label><input id="qrBatchSequencePrefix" data-qr-batch-field="prefix" placeholder="可选，例如 https://.com/"></div>
              <div data-qr-batch-generated-field><label for="qrBatchSequenceSuffix">后缀</label><input id="qrBatchSequenceSuffix" data-qr-batch-field="suffix" placeholder="可选"></div>
              <div data-qr-batch-pad-wrap><label for="qrBatchSequencePad">补零位数</label><input id="qrBatchSequencePad" data-qr-batch-field="pad" placeholder="自动（0=不补）" inputmode="numeric"></div>
              <div class="qr-batch-manual-toggle"><span>启用自定义</span><button class="fl-ios-switch" type="button" role="switch" aria-checked="false" aria-label="启用自定义预览" data-qr-batch-field="manualPreview"><span class="fl-ios-switch-track" aria-hidden="true"></span></button></div>
              <div class="qr-batch-custom-field" data-qr-batch-custom-wrap hidden><label for="qrBatchCustomContent">${itemLabel}内容（每行一个）</label><textarea id="qrBatchCustomContent" data-qr-batch-field="custom" rows="5" placeholder="每行一个网址或文字，最多 100 行"></textarea></div>
              <div data-qr-batch-random-field hidden><label for="qrBatchRandomCount">随机数量</label><input id="qrBatchRandomCount" data-qr-batch-field="randomCount" value="10" inputmode="numeric"></div>
              <div data-qr-batch-random-field hidden><label for="qrBatchRandomLength">随机码长度</label><input id="qrBatchRandomLength" data-qr-batch-field="randomLength" value="8" inputmode="numeric"></div>
              <div class="qr-batch-random-alphabet" data-qr-batch-random-field hidden><label for="qrBatchRandomAlphabet">字符组成</label><select id="qrBatchRandomAlphabet" data-qr-batch-field="randomAlphabet"><option value="upperNum">大写字母 + 数字</option><option value="digits">纯数字</option><option value="mixed">大小写字母 + 数字</option></select></div>
              <div class="qr-batch-modal-preview"><div class="qr-batch-modal-preview-head"><span class="qr-batch-modal-preview-label" data-qr-batch-preview-label>生成预览</span><div class="qr-batch-preview-actions"><button type="button" class="qr-batch-toggle-preview" data-qr-batch-toggle-preview aria-expanded="false" hidden>全部显示</button><button type="button" class="qr-batch-copy-preview" data-qr-batch-copy-preview>复制预览</button></div></div><output class="qr-batch-modal-preview-value" data-qr-batch-preview aria-live="polite">等待填写参数</output><textarea class="qr-batch-manual-preview" data-qr-batch-manual-preview rows="7" placeholder="一行代表一个${itemLabel}内容，最多 100 行" hidden></textarea></div>
            </div>
            <div class="qr-batch-modal-switch-row"><span>打乱顺序</span><button class="fl-ios-switch" type="button" role="switch" aria-checked="false" aria-label="打乱顺序" data-qr-batch-field="shuffle"><span class="fl-ios-switch-track" aria-hidden="true"></span></button></div>
            <div class="qr-batch-modal-switch-row"><span>自动跳过重复内容</span><button class="fl-ios-switch" type="button" role="switch" aria-checked="true" aria-label="自动跳过重复内容" data-qr-batch-field="skipDuplicates"><span class="fl-ios-switch-track" aria-hidden="true"></span></button></div>
          </div>
          <div class="qr-batch-modal-actions"><button class="common-btn fl-personal-confirm-material" type="button" data-qr-batch-modal-cancel>取消</button><button class="common-btn qr-batch-modal-confirm fl-personal-confirm-material" type="button" data-qr-batch-modal-confirm>添加${itemLabel}</button></div>
        </div>`.replaceAll('qrBatch',idPrefix+'Batch');
      document.body.append(modal);
      const fields={};
      modal.querySelectorAll('[data-qr-batch-field]').forEach(field=>{fields[field.dataset.qrBatchField]=field;});
      if(options.prefixPlaceholder)fields.prefix.placeholder=options.prefixPlaceholder;
      if(options.customPlaceholder)fields.custom.placeholder=options.customPlaceholder;
      const summary=modal.querySelector('[data-qr-batch-summary]');
      const capacity=modal.querySelector('[data-qr-batch-capacity]');
      const preview=modal.querySelector('[data-qr-batch-preview]');
      const previewLabel=modal.querySelector('[data-qr-batch-preview-label]');
      const previewToggleButton=modal.querySelector('[data-qr-batch-toggle-preview]');
      const manualPreviewInput=modal.querySelector('[data-qr-batch-manual-preview]');
      const previewCopyButton=modal.querySelector('[data-qr-batch-copy-preview]');
      const confirmButton=modal.querySelector('[data-qr-batch-modal-confirm]');
      const modalHeader=modal.querySelector('.qr-batch-modal-header');
      const modalScroll=modal.querySelector('.qr-batch-modal-scroll');
      const resizeManualPreviewInput=()=>{
        if(manualPreviewInput.hidden)return;
        manualPreviewInput.style.height='auto';
        const styles=getComputedStyle(manualPreviewInput);
        const borderHeight=(parseFloat(styles.borderTopWidth)||0)+(parseFloat(styles.borderBottomWidth)||0);
        manualPreviewInput.style.height=`${Math.ceil(manualPreviewInput.scrollHeight+borderHeight)}px`;
      };
      const renderGeneratedPreview=items=>{
        preview.replaceChildren();
        if(!items.length){previewToggleButton.hidden=true;preview.textContent=`没有新的${itemLabel}内容可添加`;return;}
        const visibleItems=previewExpanded?items:items.slice(0,24);
        const grid=document.createElement('div');
        grid.className='qr-batch-preview-grid';
        visibleItems.forEach(value=>{
          const item=document.createElement('span');
          item.className='qr-batch-preview-item';
          item.textContent=value;
          item.title=value;
          grid.append(item);
        });
        preview.append(grid);
        if(items.length>visibleItems.length){
          const more=document.createElement('div');
          more.className='qr-batch-preview-more';
          more.textContent=`另有 ${items.length-visibleItems.length} 项`;
          preview.append(more);
        }
        previewToggleButton.hidden=items.length<=24;
        previewToggleButton.textContent=previewExpanded?'部分收起':'全部显示';
        previewToggleButton.setAttribute('aria-expanded',String(previewExpanded));
      };
      const startLabel=modal.querySelector('[data-qr-batch-start-label]');
      const endLabel=modal.querySelector('[data-qr-batch-end-label]');
      const padWrap=modal.querySelector('[data-qr-batch-pad-wrap]');
      const sequenceFields=modal.querySelectorAll('[data-qr-batch-sequence-field]');
      const generatedFields=modal.querySelectorAll('[data-qr-batch-generated-field]');
      const customWrap=modal.querySelector('[data-qr-batch-custom-wrap]');
      const randomFields=modal.querySelectorAll('[data-qr-batch-random-field]');
      const presetSelect=modal.querySelector('[data-qr-batch-preset]');
      const presetSaveButton=modal.querySelector('[data-qr-batch-preset-save]');
      const presetDeleteButton=modal.querySelector('[data-qr-batch-preset-delete]');
      const settingsKey=storagePrefix+'_batch_add_settings_v2';
      const presetsKey=storagePrefix+'_batch_add_presets_v1';
      const defaultPresets=[
        {id:'order',name:'订单编号 · ORDER-001',values:{type:'num',step:'1',start:'1',end:'100',prefix:'ORDER-',suffix:'',pad:'3'}},
        {id:'student',name:'学号 / 工号 · STU-001',values:{type:'num',step:'1',start:'1',end:'100',prefix:'STU-',suffix:'',pad:'3'}},
        {id:'url',name:'网址编号 · https://.com/001',values:{type:'num',step:'1',start:'1',end:'100',prefix:'https://.com/',suffix:'',pad:'3'}},
        {id:'gift',name:'兑换码 · GIFT-001',values:{type:'num',step:'1',start:'1',end:'100',prefix:'GIFT-',suffix:'',pad:'3'}}
      ];
      let opener=null;
      let latestSequenceResult=null;
      let previewExpanded=false;
      const readStorage=(key,fallback)=>{
        try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch(error){return fallback;}
      };
      const writeStorage=(key,value)=>{
        try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(error){return false;}
      };
      const setSwitch=(button,checked)=>button.setAttribute('aria-checked',String(Boolean(checked)));
      const getSettings=()=>({
        type:fields.type.value,step:fields.step.value,start:fields.start.value,end:fields.end.value,
        prefix:fields.prefix.value,suffix:fields.suffix.value,pad:fields.pad.value,custom:fields.custom.value,
        randomCount:fields.randomCount.value,randomLength:fields.randomLength.value,randomAlphabet:fields.randomAlphabet.value,
        shuffle:fields.shuffle.getAttribute('aria-checked')==='true',skipDuplicates:fields.skipDuplicates.getAttribute('aria-checked')==='true',
        manualPreview:fields.manualPreview.getAttribute('aria-checked')==='true',manualLines:manualPreviewInput.value
      });
      const applySettings=values=>{
        if(!values||typeof values!=='object')return;
        ['type','step','start','end','prefix','suffix','pad','custom','randomCount','randomLength','randomAlphabet'].forEach(key=>{
          if(typeof values[key]==='string'&&fields[key])fields[key].value=values[key];
        });
        if(typeof values.shuffle==='boolean')setSwitch(fields.shuffle,values.shuffle);
        if(typeof values.skipDuplicates==='boolean')setSwitch(fields.skipDuplicates,values.skipDuplicates);
        if(typeof values.manualPreview==='boolean')setSwitch(fields.manualPreview,values.manualPreview);
        if(typeof values.manualLines==='string')manualPreviewInput.value=values.manualLines;
      };
      const persistSettings=()=>writeStorage(settingsKey,getSettings());
      const savedPresets=()=>{
        const saved=readStorage(presetsKey,[]);
        return Array.isArray(saved)?saved.filter(item=>item&&typeof item.name==='string'&&item.values&&typeof item.values==='object').slice(0,10):[];
      };
      const allPresets=()=>[
        ...defaultPresets.map(item=>({...item,value:`default:${item.id}`})),
        ...savedPresets().map((item,index)=>({id:String(index),name:`自定义 · ${item.name}`,values:item.values,value:`saved:${index}`}))
      ];
      const syncPresetActions=()=>{
        const match=/^saved:(\d+)$/.exec(presetSelect.value);
        presetDeleteButton.disabled=!match||!savedPresets()[Number(match[1])];
      };
      const populatePresets=selectedValue=>{
        const previous=selectedValue??presetSelect.value;
        presetSelect.replaceChildren(new Option('选择常用格式',''));
        allPresets().forEach(item=>presetSelect.add(new Option(item.name,item.value)));
        presetSelect.value=previous;
        syncPresetActions();
      };
      const clampNumericFields=()=>{
        if(fields.type.value==='num'){
          const endText=fields.end.value.trim();
          if(/^\d+$/.test(endText)&&Number(endText)>100)fields.end.value='100';
        }else if(fields.type.value==='random'){
          const countText=fields.randomCount.value.trim(), lengthText=fields.randomLength.value.trim();
          if(/^\d+$/.test(countText)&&Number(countText)>100)fields.randomCount.value='100';
          if(/^\d+$/.test(lengthText)&&Number(lengthText)>32)fields.randomLength.value='32';
        }
      };
      const syncType=()=>{
        const type=fields.type.value, numeric=type==='num', lower=type==='lower';
        const sequence=['num','upper','lower'].includes(type), random=type==='random', custom=type==='custom';
        sequenceFields.forEach(field=>{field.hidden=!sequence;});
        generatedFields.forEach(field=>{field.hidden=!(sequence||random);});
        randomFields.forEach(field=>{field.hidden=!random;});
        customWrap.hidden=!custom;
        startLabel.textContent=numeric?'开始数字':'开始字母';
        endLabel.textContent=numeric?'结束数字':'结束字母';
        padWrap.hidden=!numeric;
        fields.start.inputMode=numeric?'numeric':'text'; fields.end.inputMode=numeric?'numeric':'text';
        if(numeric){
          if(!/^-?\d+$/.test(fields.start.value.trim()))fields.start.value='1';
          if(!/^-?\d+$/.test(fields.end.value.trim()))fields.end.value='100';
          clampNumericFields();
        }else if(sequence){
          if(!/^[A-Za-z]$/.test(fields.start.value.trim()))fields.start.value=lower?'a':'A';
          if(!/^[A-Za-z]$/.test(fields.end.value.trim()))fields.end.value=lower?'z':'Z';
        }
        clampNumericFields();
      };
      const updatePreview=()=>{
        const manualEnabled=fields.manualPreview.getAttribute('aria-checked')==='true';
        const generated=manualEnabled?buildQrBatchManualItems(manualPreviewInput.value):buildQrBatchSequence(fields);
        const available=getQrBatchAvailableSlots(), occupied=100-available;
        capacity.textContent=`已占用 ${occupied} / 100 · 剩余 ${available} 个`;
        if(generated.error){
          latestSequenceResult=generated;
          summary.textContent=generated.error;
          if(!manualEnabled){previewToggleButton.hidden=true;preview.textContent='填写有效参数后显示预览';}
          preview.removeAttribute('title');
          confirmButton.disabled=true;
          previewCopyButton.disabled=true;
          return generated;
        }
        const plan=getQrBatchAdditionPlan(generated.items,fields.skipDuplicates.getAttribute('aria-checked')==='true');
        const result={...generated,...plan};
        latestSequenceResult=result;
        if(!manualEnabled)renderGeneratedPreview(result.addItems);
        preview.removeAttribute('title');
        summary.textContent=result.addItems.length?`将添加 ${result.addItems.length} 个${itemLabel}内容`:'没有可添加的新内容';
        let capacityText=`已占用 ${result.occupied} / 100 · 剩余 ${result.available} 个`;
        if(result.duplicateCount)capacityText+=fields.skipDuplicates.getAttribute('aria-checked')==='true'?` · 已跳过 ${result.duplicateCount} 个重复项`:` · 发现 ${result.duplicateCount} 个重复项`;
        if(result.addItems.length>result.available)capacityText+=` · 本次超出 ${result.addItems.length-result.available} 个`;
        capacity.textContent=capacityText;
        confirmButton.disabled=!result.addItems.length||result.addItems.length>result.available;
        previewCopyButton.disabled=!result.addItems.length;
        return result;
      };
      const syncManualPreviewMode=(seedFromGenerated=false)=>{
        const manualEnabled=fields.manualPreview.getAttribute('aria-checked')==='true';
        if(manualEnabled&&seedFromGenerated&&!manualPreviewInput.value.trim()){
          const generated=buildQrBatchSequence(fields);
          if(!generated.error){
            const plan=getQrBatchAdditionPlan(generated.items,fields.skipDuplicates.getAttribute('aria-checked')==='true');
            manualPreviewInput.value=plan.addItems.join('\n');
          }
        }
        preview.hidden=manualEnabled;
        manualPreviewInput.hidden=!manualEnabled;
        if(manualEnabled)previewExpanded=false;
        previewToggleButton.hidden=manualEnabled;
        previewLabel.textContent=manualEnabled?'自定义内容（一行一个）':'生成预览';
        if(manualEnabled)resizeManualPreviewInput();
      };
      const refresh=()=>{clampNumericFields();updatePreview();persistSettings();};
      const copyPreview=async()=>{
        const items=latestSequenceResult?.addItems||[];
        if(!items.length)return;
        const text=items.join('\n');
        try{
          if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
          else{
            const fallback=document.createElement('textarea');
            fallback.value=text;fallback.style.cssText='position:fixed;opacity:0;pointer-events:none;';document.body.append(fallback);
            fallback.select();document.execCommand('copy');fallback.remove();
          }
          showToast(`已复制 ${items.length} 个${itemLabel}内容`);
        }catch(error){showToast('复制失败，请手动复制预览内容');}
      };
      const close=()=>{
        if(modal.style.display==='none')return;
        if(typeof closeModalAnimated==='function')closeModalAnimated(modal);
        else {modal.style.display='none';document.body.style.overflow='';}
        setTimeout(()=>opener?.focus?.(),220);
      };
      const open=button=>{
        opener=button||document.activeElement;
        previewExpanded=false;
        modal.classList.remove('closing');
        modal.style.display='flex';
        document.body.style.overflow='hidden';
        modalScroll.scrollTop=0;
        modalHeader.classList.remove('is-scrolled');
        syncType();
        syncManualPreviewMode();
        updatePreview();
        requestAnimationFrame(()=>fields.type.focus());
      };
      modal.querySelector('[data-qr-batch-modal-cancel]').addEventListener('click',close);
      modal.addEventListener('click',event=>{if(event.target===modal)close();});
      modalScroll.addEventListener('scroll',()=>modalHeader.classList.toggle('is-scrolled',modalScroll.scrollTop>4),{passive:true});
      modal.addEventListener('input',event=>{
        if(event.target===manualPreviewInput){resizeManualPreviewInput();updatePreview();persistSettings();return;}
        refresh();
      });
      modal.addEventListener('change',event=>{
        if(event.target===fields.manualPreview){syncManualPreviewMode(true);updatePreview();persistSettings();return;}
        if(event.target===presetSelect){
          const preset=allPresets().find(item=>item.value===presetSelect.value);
          syncPresetActions();
          if(!preset)return;
          applySettings(preset.values);syncType();syncManualPreviewMode();refresh();
          showToast(`已自动应用${preset.name.replace(/^(自定义|已保存) · /,'')}`);
          return;
        }
        if(event.target===fields.type)syncType();
        refresh();
      });
      modal.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}});
      previewToggleButton.addEventListener('click',()=>{
        previewExpanded=!previewExpanded;
        renderGeneratedPreview(latestSequenceResult?.addItems||[]);
      });
      previewCopyButton.addEventListener('click',copyPreview);
      presetSaveButton.addEventListener('click',async()=>{
        const enteredName=await window.flPrompt({
          title:'保存自定义格式',label:'格式名称',
          value:`我的${itemLabel}格式`,confirmText:'保存',maxLength:24,required:true
        });
        const name=String(enteredName||'').trim();
        if(!name)return;
        const saved=savedPresets();
        saved.unshift({name:name.slice(0,24),values:getSettings()});
        if(!writeStorage(presetsKey,saved.slice(0,10))){showToast('保存自定义格式失败');return;}
        populatePresets('saved:0');
        showToast('已保存自定义格式');
      });
      presetDeleteButton.addEventListener('click',()=>{
        const match=/^saved:(\d+)$/.exec(presetSelect.value);
        if(!match)return;
        const saved=savedPresets(),index=Number(match[1]);
        if(!saved[index]){syncPresetActions();return;}
        saved.splice(index,1);
        if(!writeStorage(presetsKey,saved)){showToast('删除自定义格式失败');return;}
        populatePresets('');
        showToast('已删除自定义格式');
      });
      confirmButton.addEventListener('click',()=>{
        const result=latestSequenceResult||updatePreview();
        if(result.error){showToast(result.error);return;}
        if(result.addItems.length>result.available){showToast(`当前最多还能添加 ${result.available} 个${itemLabel}内容`);return;}
        const layoutSnapshot=getQrBatchLayoutSnapshot();
        const previousLastRow=Array.from(qrBatchInputList.children).at(-1);
        const emptyInputs=Array.from(qrBatchInputList.querySelectorAll('input')).filter(input=>!input.value.trim());
        result.addItems.forEach((item,index)=>{
          if(emptyInputs[index])emptyInputs[index].value=item;
          else addQrBatchInput(item,false);
        });
        updateQrBatchInputLabels();
        const rows=Array.from(qrBatchInputList.children);
        animateQrBatchReflow(layoutSnapshot.rowPositions,[previousLastRow,rows.at(-1)]);
        animateQrBatchPanelHeight(layoutSnapshot.panelHeight);
        close();
        showToast(`已添加 ${result.addItems.length} 个${itemLabel}内容${result.duplicateCount&&fields.skipDuplicates.getAttribute('aria-checked')==='true'?`，跳过 ${result.duplicateCount} 个重复项`:''}`);
      });
      populatePresets();
      applySettings(readStorage(settingsKey,{}));
      syncType();
      syncManualPreviewMode();
      updatePreview();
      return {open};
    }
    const qrBatchAddModal=createQrBatchAddModal();
    qrBatchAddBtn.addEventListener('click',()=>{
      addQrBatchInput();
    });
    qrBatchBulkAddBtn.addEventListener('click',()=>qrBatchAddModal.open(qrBatchBulkAddBtn));
    resetQrBatchInputs();
    
    return {panel:qrBatchInputPanel,list:qrBatchInputList,reset:resetQrBatchInputs};
  };
function openImageViewer(dataUrl, title, downloadName){
  const mask=document.getElementById('imageViewerMask');
  const img=document.getElementById('imageViewerImg');
  const titleEl=document.getElementById('imageViewerTitle');
  const dlBtn=document.getElementById('imageViewerDownload');
  img.src=dataUrl;
  titleEl.textContent=title||'';
  titleEl.title=title||'';
  dlBtn.onclick=()=>{
    const a=document.createElement('a'); a.download=downloadName||'image.png'; a.href=dataUrl; a.click();
  };
  mask.style.display='flex';
  document.body.style.overflow='hidden';
}
function closeImageViewer(e){
  if(e && e.target && e.target.closest('.modal-box') && e.type==='click') return;
  closeModalAnimated('imageViewerMask');
}
// SVG转PNG dataURL
function svgToPngDataUrl(svgEl, bgColor){
  return new Promise((resolve)=>{
    const svgData=new XMLSerializer().serializeToString(svgEl);
    const img=new Image();
    const svgBlob=new Blob([svgData],{type:'image/svg+xml;charset=utf-8'});
    const url=URL.createObjectURL(svgBlob);
    img.onload=function(){
      const canvas=document.createElement('canvas');
      const bbox=svgEl.getBoundingClientRect();
      canvas.width=Math.max(bbox.width*2, 200); canvas.height=Math.max(bbox.height*2, 100);
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=bgColor||'#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src=url;
  });
}


  window.openImageViewer=openImageViewer;
  window.closeImageViewer=closeImageViewer;
  window.svgToPngDataUrl=svgToPngDataUrl;
})();
