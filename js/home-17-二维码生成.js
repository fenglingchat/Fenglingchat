window.flRegisterToolPage('pageQrcode', "<!-- qrContent -->\n<div class=\"tool-page page-qrcode\" id=\"pageQrcode\">\n    <div class=\"tool-header\">\n      <button class=\"back-btn\" onclick=\"goHome()\"><span>←</span> 返回首页</button>\n    </div>\n    <div class=\"breadcrumb\"></div>\n    <div class=\"common-block\" style=\"padding:0 28px 0;display:flex;align-items:flex-start;justify-content:space-between;\">\n      <h3>📷 二维码生成</h3>\n      <div class=\"qr-extra-tools\" style=\"display:flex;flex-direction:column;gap:6px;\">\n        <button class=\"common-btn\" type=\"button\" onclick=\"openToolWithReturn('scanner','qrcode')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">📷 扫码</button>\n        <button class=\"common-btn\" id=\"qrExtraToolsToggle\" type=\"button\" aria-expanded=\"false\" aria-controls=\"qrExtraToolsMenu\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">▾ 展开</button>\n        <div id=\"qrExtraToolsMenu\" aria-hidden=\"true\" inert style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;\">\n          <button class=\"common-btn\" onclick=\"openToolWithReturn('encqrcode','qrcode')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">🔒 加密二维码</button>\n          <button class=\"common-btn\" onclick=\"openToolWithReturn('wifiQr','qrcode')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">📶 WiFi二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('contact')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">👤 联系人二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('sms')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">💬 短信二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('phone')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">📞 拨号二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('email')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">✉️ 邮件二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('location')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">📍 位置二维码</button>\n          <button class=\"common-btn\" onclick=\"flOpenQuickQr('calendar')\" style=\"padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;\">📅 日程二维码</button>\n        </div>\n      </div>\n    </div>\n<div class=\"qr-grid\">\n      <div class=\"qr-form\">\n        <label>输入内容</label>\n        <textarea id=\"qrContent\" placeholder=\"输入网址、文字生成二维码\"></textarea>\n        <div class=\"logo-section-title\">启用二维码中心图片</div><div class=\"logo-row\">\n          <input type=\"file\" id=\"logoFile\" accept=\"image/*\"><label class=\"logo-file-trigger\" for=\"logoFile\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 16V4m-4 4 4-4 4 4\"/><path d=\"M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/></svg><span class=\"logo-file-action\">上传文件</span></label>\n          <button class=\"common-btn\" id=\"clearLogo\">清除Logo</button><button class=\"qr-btn\" id=\"btnClearQr\" type=\"button\" style=\"opacity:0.85\">清空</button><span id=\"logoFileState\" class=\"logo-file-state\" role=\"status\" hidden>已添加</span>\n        </div>\n        <div class=\"qr-preview\">\n        <div id=\"qrcode-box\">\n          <img id=\"logo-preview\" alt=\"logo\">\n        </div>\n        <div class=\"download-wrap\">\n          <button class=\"download-qr\" id=\"btnDownloadPng\">下载PNG</button>\n          <button class=\"download-qr\" id=\"btnDownloadSvg\">下载SVG</button>\n        </div>\n      </div>\n        <div class=\"qr-fields\">\n          <div><label>大小(px)</label><input id=\"qrSize\" type=\"number\" value=\"512\"></div>\n          <div><label>边距</label><input id=\"qrMargin\" type=\"number\" value=\"1\"></div>\n          <div><label>容错级别</label>\n            <select id=\"qrLevel\">\n              <option value=\"L\">L low</option><option value=\"M\">M medium</option>\n              <option value=\"Q\">Q quartile</option><option value=\"H\">H high</option>\n            </select>\n          </div>\n          <div><label>前景色</label><input id=\"qrFg\" type=\"color\" value=\"#000000\"></div>\n          <div><label>背景色</label><input id=\"qrBg\" type=\"color\" value=\"#ffffff\"></div>\n        </div>\n        <div class=\"qr-actions\">\n          <button class=\"qr-btn\" id=\"btnBatchQr\" style=\"background:linear-gradient(135deg,#8b5cf6,#a78bfa);\">📦 批量生成</button>\n        </div>\n      </div>\n    </div>\n    <!-- 批量生成区 -->\n    <div class=\"common-block\" id=\"qrBatchBlock\" style=\"display:none;margin-top:16px;\">\n      <div style=\"display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;\">\n        <h3 style=\"margin:0;font-size:16px;\">📦 批量生成</h3>\n        <div style=\"display:flex;gap:8px;\">\n          <button class=\"common-btn\" id=\"btnDownloadAllQr\" style=\"padding:6px 14px;font-size:13px;min-height:34px;\">⬇️ 全部下载</button>\n          <button class=\"common-btn\" id=\"btnCloseBatchQr\" style=\"padding:6px 14px;font-size:13px;min-height:34px;\">✕ 关闭</button>\n        </div>\n      </div>\n      <div id=\"qrBatchGrid\" style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;\"></div>\n    </div>\n  </div>\n");
// ==================== 二维码生成 ====================
let qrInstance=null, qrDebounceTimer=null, logoImg=null;
window.flOpenQuickQr=function(type){
  const route=Object.keys(window.flQuickQrRoutes||{}).find(name=>window.flQuickQrRoutes[name].type===type);
  if(!route)return;
  if(typeof window.flSetQuickQrType==='function')window.flSetQuickQrType(type);
  else window.__flQuickQrType=type;
  openToolWithReturn(route,'qrcode');
};
const qrBox=document.getElementById('qrcode-box'), qrContent=document.getElementById('qrContent'),
  qrSize=document.getElementById('qrSize'), qrMargin=document.getElementById('qrMargin'),
  qrLevel=document.getElementById('qrLevel'), qrFg=document.getElementById('qrFg'),
  qrBg=document.getElementById('qrBg'), btnBatchQr=document.getElementById('btnBatchQr'),
  btnClearQr=document.getElementById('btnClearQr'), btnDownloadPng=document.getElementById('btnDownloadPng'),
  btnDownloadSvg=document.getElementById('btnDownloadSvg'), logoFile=document.getElementById('logoFile'),
  clearLogoBtn=document.getElementById('clearLogo'), logoPreview=document.getElementById('logo-preview');
qrMargin.value='0';
const qrContentLabel=qrContent.previousElementSibling, qrForm=qrContent.closest('.qr-form'), qrPreview=qrBox.closest('.qr-preview');
const qrActions=qrForm?.querySelector('.qr-actions');
const qrBatchBlock=document.getElementById('qrBatchBlock'), qrBatchGrid=document.getElementById('qrBatchGrid');
const qrGenerationModes=document.createElement('div');
qrGenerationModes.className='qr-generation-modes';
qrGenerationModes.setAttribute('role','group');
qrGenerationModes.setAttribute('aria-label','二维码生成模式');
const qrSingleModeBtn=document.createElement('button');
qrSingleModeBtn.type='button';
qrSingleModeBtn.className='qr-generation-mode';
qrSingleModeBtn.dataset.mode='single';
qrSingleModeBtn.textContent='普通生成';
const qrBatchModeBtn=document.createElement('button');
qrBatchModeBtn.type='button';
qrBatchModeBtn.className='qr-generation-mode';
qrBatchModeBtn.dataset.mode='batch';
qrBatchModeBtn.textContent='批量生成';
qrGenerationModes.append(qrSingleModeBtn,qrBatchModeBtn);
qrContentLabel.before(qrGenerationModes);
const {panel:qrBatchInputPanel,list:qrBatchInputList,reset:resetQrBatchInputs}=window.flCreateCodeBatchInputs({
  content:qrContent,itemLabel:'二维码',idPrefix:'qr',storagePrefix:'fl_qr',inputPlaceholder:'输入网址或文字'
});
let qrGenerationMode='single';
function setQrGenerationMode(mode){
  qrGenerationMode=mode==='batch'?'batch':'single';
  const isBatch=qrGenerationMode==='batch';
  qrSingleModeBtn.classList.toggle('is-active',!isBatch);
  qrBatchModeBtn.classList.toggle('is-active',isBatch);
  qrSingleModeBtn.setAttribute('aria-pressed',String(!isBatch));
  qrBatchModeBtn.setAttribute('aria-pressed',String(isBatch));
  qrContentLabel.textContent=isBatch?'批量内容':'输入内容';
  qrContent.placeholder='输入网址、文字生成二维码';
  qrContent.hidden=isBatch;
  qrBatchInputPanel.hidden=!isBatch;
  qrBatchBlock.hidden=!isBatch;
  qrForm?.classList.toggle('is-batch-mode',isBatch);
  if(qrPreview)qrPreview.hidden=isBatch;
  btnBatchQr.hidden=!isBatch;
  if(qrActions)qrActions.hidden=!isBatch;
  clearLogoBtn.after(btnClearQr);
  if(isBatch){
    clearTimeout(qrDebounceTimer);
    qrBox.replaceChildren();
    qrBox.classList.add('qr-empty');
    qrBox.classList.remove('has-qr');
  }else{
    makeQr();
  }
}
qrSingleModeBtn.addEventListener('click',()=>setQrGenerationMode('single'));
qrBatchModeBtn.addEventListener('click',()=>setQrGenerationMode('batch'));
const logoFileState=document.getElementById('logoFileState');
const qrExtraToolsToggle=document.getElementById('qrExtraToolsToggle'), qrExtraToolsMenu=document.getElementById('qrExtraToolsMenu'), qrToolsPage=document.getElementById('pageQrcode');
if(qrExtraToolsToggle&&qrExtraToolsMenu){
  let qrMenuCloseTimer=null;
  const positionQrMenuOrigin=()=>{
    const oldTransition=qrExtraToolsMenu.style.transition;
    const oldTransform=qrExtraToolsMenu.style.transform;
    qrExtraToolsMenu.style.transition='none';
    qrExtraToolsMenu.style.transform='none';
    const menuRect=qrExtraToolsMenu.getBoundingClientRect();
    const toggleRect=qrExtraToolsToggle.getBoundingClientRect();
    qrExtraToolsMenu.style.transition=oldTransition;
    qrExtraToolsMenu.style.transform=oldTransform;
    qrExtraToolsMenu.style.setProperty('--qr-menu-origin-x',(toggleRect.left+toggleRect.width/2-menuRect.left)+'px');
    qrExtraToolsMenu.style.setProperty('--qr-menu-origin-y',(toggleRect.top+toggleRect.height/2-menuRect.top)+'px');
  };
  const closeQrToolsMenu=()=>{
    if(qrExtraToolsToggle.getAttribute('aria-expanded')!=='true')return;
    window.__flQrExtraToolsRestoreExpandedOnReturn=false;
    positionQrMenuOrigin();
    qrExtraToolsToggle.setAttribute('aria-expanded','false');
    qrExtraToolsMenu.inert=true;
    qrExtraToolsMenu.setAttribute('aria-hidden','true');
    qrExtraToolsToggle.textContent='▾ 展开';
    qrExtraToolsMenu.classList.remove('is-open','is-closing','is-opening','is-restoring');
    if(window.matchMedia?.('(prefers-reduced-motion:reduce)').matches){
      qrExtraToolsMenu.style.visibility='hidden';
      return;
    }
    qrExtraToolsMenu.classList.add('is-closing');
    clearTimeout(qrMenuCloseTimer);
    qrMenuCloseTimer=setTimeout(()=>{
      if(qrExtraToolsToggle.getAttribute('aria-expanded')==='true')return;
      qrExtraToolsMenu.classList.remove('is-closing');
      qrExtraToolsMenu.style.visibility='hidden';
    },360);
  };
  const openQrToolsMenu=(playAnimation=true)=>{
    clearTimeout(qrMenuCloseTimer);
    qrExtraToolsMenu.classList.remove('is-closing','is-opening');
    if(playAnimation)qrExtraToolsMenu.classList.remove('is-restoring');
    else qrExtraToolsMenu.classList.add('is-restoring');
    qrExtraToolsMenu.style.removeProperty('visibility');
    positionQrMenuOrigin();
    qrExtraToolsToggle.setAttribute('aria-expanded','true');
    qrExtraToolsMenu.classList.add('is-open');
    qrExtraToolsMenu.inert=false;
    qrExtraToolsMenu.setAttribute('aria-hidden','false');
    qrExtraToolsToggle.textContent='▴ 收起';
    if(playAnimation&&!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches){
      void qrExtraToolsMenu.offsetWidth;
      qrExtraToolsMenu.classList.add('is-opening');
    }else{
      requestAnimationFrame(()=>qrExtraToolsMenu.classList.remove('is-restoring'));
    }
  };
  qrExtraToolsMenu.addEventListener('animationend',event=>{
    if(event.target===qrExtraToolsMenu&&event.animationName==='flQrMenuBubbleIn')qrExtraToolsMenu.classList.remove('is-opening');
  });
  qrExtraToolsToggle.addEventListener('click',()=>{
    const expanded=qrExtraToolsToggle.getAttribute('aria-expanded')!=='true';
    if(!expanded){closeQrToolsMenu();return;}
    openQrToolsMenu(true);
  });
  qrExtraToolsMenu.parentElement?.addEventListener('click',event=>{
    const button=event.target instanceof Element?event.target.closest('button'):null;
    if(!button||button===qrExtraToolsToggle||qrExtraToolsToggle.getAttribute('aria-expanded')!=='true')return;
    window.__flQrExtraToolsRestoreExpandedOnReturn=true;
  });
  window.addEventListener('fl:tool-page-enter',event=>{
    if(event.detail?.name!=='qrcode'){
      qrToolsPage.classList.remove('fl-qr-menu-return');
      qrExtraToolsMenu.classList.remove('is-opening','is-restoring');
      return;
    }
    qrToolsPage.classList.remove('fl-qr-menu-return');
    if(!window.__flQrExtraToolsRestoreExpandedOnReturn)return;
    window.__flQrExtraToolsRestoreExpandedOnReturn=false;
    if(qrToolsPage.getClientRects().length){
      // 模糊动画即使被 filter:none 覆盖，也可能阻断子元素的 backdrop-filter。
      const pageAnimation=getComputedStyle(qrToolsPage).getPropertyValue('--page-anim-name').trim();
      qrToolsPage.style.setProperty('--qr-menu-return-anim',pageAnimation==='pageAnimBlur'?'pageAnimDefault':pageAnimation||'pageAnimDefault');
      qrToolsPage.classList.add('fl-qr-menu-return');
      openQrToolsMenu(false);
    }
  });
  // 在页面跳转处理前判断点击目标，避免返回页的同一次点击关闭刚恢复的菜单。
  document.addEventListener('click',event=>{
    if(!qrToolsPage||!qrToolsPage.getClientRects().length)return;
    if(qrExtraToolsToggle.getAttribute('aria-expanded')!=='true')return;
    if(event.target instanceof Element&&event.target.closest('#qrExtraToolsToggle, #qrExtraToolsMenu'))return;
    closeQrToolsMenu();
  },true);
}
let logoReadToken=0, qrLevelBeforeLogo=null, qrRenderedModel=null, qrRenderedLogo=null;
setQrGenerationMode('single');
logoFile.onchange=function(e){
  const file=e.target.files[0], token=++logoReadToken; if(!file)return;
  const reader=new FileReader();
  reader.onload=ev=>{
    const image=new Image();
    image.onload=()=>{
      if(token!==logoReadToken)return;
      if(!logoImg)qrLevelBeforeLogo=qrLevel.value;
      logoImg=image; logoFileState.hidden=false; qrLevel.value='H'; refreshQrVisuals();
    };
    image.onerror=()=>{if(token===logoReadToken)showToast('Logo 图片无法读取');};
    image.src=ev.target.result;
  };
  reader.onerror=()=>{if(token===logoReadToken)showToast('Logo 图片无法读取');};
  reader.readAsDataURL(file);
};
clearLogoBtn.onclick=()=>{
  ++logoReadToken; logoFile.value=''; logoImg=null;
  logoFileState.hidden=true;
  if(qrLevelBeforeLogo!==null)qrLevel.value=qrLevelBeforeLogo;
  qrLevelBeforeLogo=null; refreshQrVisuals();
};
function debounceMakeQr(){clearTimeout(qrDebounceTimer);qrDebounceTimer=setTimeout(makeQr,180);}
function qrLogoGeometry(count,margin){
  const logoSize=count*0.12,pad=count*0.012,center=margin+count/2;
  const scale=Math.min(logoSize/logoImg.naturalWidth,logoSize/logoImg.naturalHeight);
  const width=logoImg.naturalWidth*scale,height=logoImg.naturalHeight*scale;
  return {x:center-width/2,y:center-height/2,width,height,bgX:center-logoSize/2-pad,bgY:center-logoSize/2-pad,bgSize:logoSize+pad*2};
}
function renderQrModelToCanvas(model,size,marginValue,foreground,background){
  const count=model.getModuleCount();
  const requestedMargin=Math.max(0,Math.floor(Number(marginValue)||0));
  const margin=logoImg?Math.max(4,requestedMargin):requestedMargin;
  const quiet=Math.min(margin,32),total=count+quiet*2,scale=size/total;
  const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,size,size);ctx.fillStyle=foreground;
  for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(model.isDark(row,col)){
    const x=Math.round((col+quiet)*scale),y=Math.round((row+quiet)*scale);
    ctx.fillRect(x,y,Math.round((col+quiet+1)*scale)-x,Math.round((row+quiet+1)*scale)-y);
  }
  let logo=null;
  if(logoImg){
    logo=qrLogoGeometry(count,quiet);
    ctx.fillStyle=background;ctx.fillRect(logo.bgX*scale,logo.bgY*scale,logo.bgSize*scale,logo.bgSize*scale);
    ctx.drawImage(logoImg,logo.x*scale,logo.y*scale,logo.width*scale,logo.height*scale);
  }
  return {canvas,count,quiet,total,logo};
}
function makeQr(){
  clearTimeout(qrDebounceTimer);
  const text=qrContent.value.trim();
  qrBox.replaceChildren();qrInstance=null;qrRenderedModel=null;qrRenderedLogo=null;
  if(!text){qrBox.classList.add('qr-empty');qrBox.classList.remove('has-qr');return;}
  try{
    if(logoImg)qrLevel.value='H';
    const size=Math.max(64,Math.min(4096,Math.round(Number(qrSize.value)||512)));
    const holder=document.createElement('div');
    qrInstance=new QRCode(holder,{text,width:size,height:size,colorDark:qrFg.value,colorLight:qrBg.value,correctLevel:QRCode.CorrectLevel[qrLevel.value]});
    const model=qrInstance._oQRCode,rendered=renderQrModelToCanvas(model,size,qrMargin.value,qrFg.value,qrBg.value);
    const {canvas,count,quiet,total,logo}=rendered;
    if(logo)qrRenderedLogo={...logo,src:logoImg.src};
    qrRenderedModel={model,count,quiet,total,size,fg:qrFg.value,bg:qrBg.value};
    qrBox.appendChild(canvas);qrBox.classList.remove('qr-empty');qrBox.classList.add('has-qr');
  }catch(error){qrBox.classList.add('qr-empty');qrBox.classList.remove('has-qr');showToast('二维码生成失败，请检查内容或大小');}
}
const refreshSingleQr=()=>{if(qrGenerationMode==='single')debounceMakeQr();};
qrContent.addEventListener('input',refreshSingleQr);qrFg.addEventListener('input',refreshSingleQr);
qrBg.addEventListener('input',refreshSingleQr);qrLevel.addEventListener('change',()=>{
  if(logoImg&&qrLevel.value!=='H'){qrLevel.value='H';showToast('添加 Logo 时使用 H 级容错');}
  refreshSingleQr();
});
qrSize.addEventListener('input',refreshSingleQr);qrMargin.addEventListener('input',refreshSingleQr);
makeQr();
btnClearQr.onclick=()=>{
  qrContent.value='';
  if(qrGenerationMode==='batch'){
    resetQrBatchInputs();
    qrBatchGrid.replaceChildren();
    qrBatchBlock.style.display='none';
    return;
  }
  makeQr();
};
btnDownloadPng.onclick=()=>{
  makeQr();const canvas=qrBox.querySelector('canvas');
  if(!canvas){showToast('请先生成二维码');return;}
  const a=document.createElement('a');a.download='qrcode.png';a.href=canvas.toDataURL('image/png');a.click();showToast('已下载PNG');
};
btnDownloadSvg.onclick=()=>{
  makeQr();if(!qrRenderedModel){showToast('请先生成二维码');return;}
  const {model,count,quiet,total,size,fg,bg}=qrRenderedModel;
  let path='';for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(model.isDark(row,col))path+=`M${col+quiet} ${row+quiet}h1v1h-1z`;
  let logo='';if(qrRenderedLogo){const g=qrRenderedLogo;logo=`<rect x="${g.bgX}" y="${g.bgY}" width="${g.bgSize}" height="${g.bgSize}" fill="${bg}"/><image x="${g.x}" y="${g.y}" width="${g.width}" height="${g.height}" href="${g.src}"/>`;}
  const svgText=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}" shape-rendering="crispEdges"/>${logo}</svg>`;
  const url=URL.createObjectURL(new Blob([svgText],{type:'image/svg+xml'})),a=document.createElement('a');a.href=url;a.download='qrcode.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('已下载SVG');
};

// 图片放大查看器
function fallbackCopyText(text){
  const ta=document.createElement('textarea');
  ta.value=text; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); showToast('✅ Base64已复制到剪贴板（'+(text.length/1024).toFixed(1)+'KB）'); }
  catch(e){ showToast('❌ 复制失败'); }
  document.body.removeChild(ta);
}
// 批量生成二维码
btnBatchQr.onclick=()=>{
  const lines=Array.from(qrBatchInputList.querySelectorAll('input')).map(input=>input.value.trim()).filter(Boolean);
  if(lines.length===0){ showToast('请至少填写一个二维码内容'); return; }
  qrBatchGrid.innerHTML='';
  qrBatchBlock.style.display='block';
  let success=0, fail=0;
  lines.forEach((line,idx)=>{
    const card=document.createElement('div');
    card.style.cssText='background:var(--bg-card,#fff);border:1px solid var(--border-color);border-radius:12px;padding:10px;text-align:center;';
    const title=document.createElement('div');
    title.style.cssText='font-size:11px;color:var(--text-secondary);margin-bottom:6px;word-break:break-all;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    title.textContent=line; title.title=line;
    const box=document.createElement('div');
    box.style.cssText='display:flex;align-items:center;justify-content:center;min-height:100px;background:#fff;border-radius:8px;margin-bottom:6px;cursor:pointer;transition:transform .2s;';
    box.onmouseover=()=>{ box.style.transform='scale(1.03)'; };
    box.onmouseout=()=>{ box.style.transform='scale(1)'; };
    const dlBtn=document.createElement('button');
    dlBtn.style.cssText='width:100%;padding:5px;font-size:11px;background:var(--primary);color:#fff;border:none;border-radius:6px;cursor:pointer;';
    dlBtn.textContent='下载';
    card.appendChild(title); card.appendChild(box); card.appendChild(dlBtn);
    qrBatchGrid.appendChild(card);
    try{
      if(logoImg){
        qrLevel.value='H';
        const holder=document.createElement('div');
        const instance=new QRCode(holder,{text:line,width:120,height:120,colorDark:qrFg.value,colorLight:qrBg.value,correctLevel:QRCode.CorrectLevel.H});
        const rendered=renderQrModelToCanvas(instance._oQRCode,120,qrMargin.value,qrFg.value,qrBg.value);
        box.appendChild(rendered.canvas);
      }else{
        new QRCode(box,{text:line,width:120,height:120,colorDark:qrFg.value,colorLight:qrBg.value,correctLevel:QRCode.CorrectLevel[qrLevel.value]});
      }
      success++;
      // 点击放大查看
      box.onclick=()=>{
        const el=box.querySelector('canvas')||box.querySelector('img');
        if(!el)return;
        const dataUrl=el.toDataURL?el.toDataURL('image/png'):el.src;
        openImageViewer(dataUrl, line, 'qrcode_'+(idx+1)+'.png');
      };
      dlBtn.onclick=(ev)=>{
        ev.stopPropagation();
        const el=box.querySelector('canvas')||box.querySelector('img');
        if(!el)return;
        const a=document.createElement('a'); a.download='qrcode_'+(idx+1)+'.png';
        a.href=el.toDataURL?el.toDataURL('image/png'):el.src; a.click();
      };
    }catch(e){ fail++; box.innerHTML='<span style="color:#ef4444;font-size:11px;">失败</span>'; box.style.cursor='default'; dlBtn.style.opacity='0.4'; dlBtn.disabled=true; }
  });
  showToast('批量生成完成：成功'+success+'个，失败'+fail+'个');
  qrBatchBlock.scrollIntoView({behavior:'smooth',block:'start'});
};
function refreshQrVisuals(){
  if(qrGenerationMode==='single')makeQr();
}
document.getElementById('btnCloseBatchQr').onclick=()=>{ qrBatchBlock.style.display='none'; };
document.getElementById('btnDownloadAllQr').onclick=()=>{
  const cards=qrBatchGrid.querySelectorAll('button');
  if(cards.length===0){ showToast('没有可下载的二维码'); return; }
  showToast('开始批量下载...');
  cards.forEach((btn,i)=>{ if(!btn.disabled) setTimeout(()=>btn.click(), i*200); });
};

// ==================== WiFi 二维码 ====================
(function(){
  window.flRegisterToolPage('flPage-wifiQr', `<section class="tool-page fl-new-tool" id="flPage-wifiQr" style="display:none">
    <div class="tool-header"><button class="back-btn" onclick="backFromTool()">← 返回二维码页</button></div>
    <div class="breadcrumb"><a onclick="goHome()">首页</a><span class="sep">/</span><span class="current">WiFi二维码</span></div>
    <div class="common-block"><h3>📶 WiFi二维码</h3><div class="fl-new-form fl-wifi-layout">
      <div class="fl-wifi-fields"><label>网络名称（SSID）</label><input id="wifiName" class="fl-new-input" placeholder="例如：Home_WiFi">
      <label>密码</label><input id="wifiPass" class="fl-new-input" type="password" placeholder="开放网络可留空">
      <label>加密方式</label><select id="wifiType" class="fl-new-input"><option value="WPA">WPA/WPA2/WPA3</option><option value="WEP">WEP</option></select>
      <div class="fl-wifi-hidden-option"><span>无密码</span><button class="fl-ios-switch" id="wifiNoPassword" type="button" role="switch" aria-checked="false" aria-label="无密码"><span class="fl-ios-switch-track" aria-hidden="true"></span></button></div>
      <div class="fl-wifi-hidden-option"><span>隐藏网络</span><button class="fl-ios-switch" id="wifiHidden" type="button" role="switch" aria-checked="false" aria-label="隐藏网络"><span class="fl-ios-switch-track" aria-hidden="true"></span></button></div>
      <button class="common-btn" id="wifiMake">生成二维码</button></div><div class="fl-qr-side"><div id="wifiQrBox" class="fl-new-preview fl-qr-preview-box qr-empty"></div><button class="common-btn" id="wifiSave">下载二维码</button></div>
    </div></div>
  </section>`);

  const $=id=>document.getElementById(id);
  const toast=message=>window.showToast?showToast(message):alert(message);
  $('wifiNoPassword').addEventListener('change',()=>{
    const open = $('wifiNoPassword').getAttribute('aria-checked') === 'true';
    $('wifiPass').disabled = open;
    $('wifiType').disabled = open;
  });
  $('wifiMake').addEventListener('click',()=>{
    const name=$('wifiName').value.trim(),pass=$('wifiPass').value,type=$('wifiNoPassword').getAttribute('aria-checked')==='true'?'nopass':$('wifiType').value;
    if(!name)return toast('请输入网络名称');
    if(type!=='nopass'&&!pass)return toast('请输入WiFi密码');
    const esc=value=>value.replace(/([\\;,:\"])/g,'\\$1');
    const value=`WIFI:T:${type};S:${esc(name)};P:${type==='nopass'?'':esc(pass)};H:${$('wifiHidden').getAttribute('aria-checked')==='true'?'true':'false'};;`;
    $('wifiQrBox').replaceChildren();
    new QRCode($('wifiQrBox'),{text:value,width:240,height:240,correctLevel:QRCode.CorrectLevel.M});
    $('wifiQrBox').classList.remove('qr-empty');
    $('wifiQrBox').classList.add('has-qr');
    $('wifiQrBox').dataset.ready='1';
  });
  $('wifiSave').addEventListener('click',()=>{
    const el=$('wifiQrBox').querySelector('canvas')||$('wifiQrBox').querySelector('img');
    if(!el)return toast('请先生成二维码');
    const a=document.createElement('a');a.download='wifi-qrcode.png';a.href=el.toDataURL?el.toDataURL('image/png'):el.src;a.click();
  });
})();





















// ==================== 快捷二维码 ====================
(function(){
  const types = {
    contact: { title:'联系人二维码', fields:[['name','姓名','text',true],['phone','电话','tel',false],['email','邮箱','email',false],['org','组织（选填）','text',false]] },
    sms: { title:'短信二维码', fields:[['phone','收件号码','tel',true],['message','短信内容','textarea',false]] },
    phone: { title:'拨号二维码', fields:[['phone','电话号码','tel',true]] },
    email: { title:'邮件二维码', fields:[['address','收件邮箱','email',true],['subject','邮件主题','text',false],['body','邮件正文','textarea',false]] },
    location: { title:'位置二维码', fields:[['location','位置地址或地图链接','text',true]] },
    calendar: { title:'日程二维码', fields:[['title','日程名称','text',true],['start','开始时间','datetime-local',true],['end','结束时间','datetime-local',true],['location','地点（选填）','text',false],['description','备注（选填）','textarea',false]] }
  };
  window.flRegisterToolPage('pageQuickQr', `<section class="tool-page fl-quick-qr" id="pageQuickQr" style="display:none">
    <div class="tool-header"><button class="back-btn" type="button" onclick="backFromTool()">← 返回二维码页</button></div>
    <div class="breadcrumb"></div>
    <div class="common-block"><h3>🔗 快捷二维码</h3>
      <div class="fl-quick-qr__panel">
        <div id="quickQrFields"></div>
        <div class="fl-qr-side"><div id="quickQrPreview" class="fl-quick-qr__preview fl-qr-preview-box qr-empty"></div>
        <button type="button" class="common-btn" id="quickQrDownload">下载二维码</button></div>
        <p class="fl-quick-qr__hint">扫码应用对联系人、日程和位置格式的支持可能不同；位置可填写地图链接以获得更稳定的打开效果。</p>
      </div>
    </div>
  </section>`);

  const heading = document.querySelector('#pageQuickQr .common-block > h3');
  const typeIcons = {contact:'👤',sms:'💬',phone:'📞',email:'✉️',location:'📍',calendar:'📅'};
  const fields = document.getElementById('quickQrFields');
  const preview = document.getElementById('quickQrPreview');
  let selectedType = window.__flQuickQrType || 'contact';
  let debounce;

  function escapeVCard(value){ return String(value||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([;,])/g,'\\$1'); }
  function value(key){ const node=fields.querySelector(`[data-quick-qr="${key}"]`); return node ? node.value.trim() : ''; }
  function renderFields(type){
    selectedType=types[type]?type:'contact';
    heading.textContent=`${typeIcons[selectedType]} ${types[selectedType].title}`;
    fields.innerHTML=types[selectedType].fields.map(([key,label,inputType,required])=>{
      const control=inputType==='textarea'
        ? `<textarea data-quick-qr="${key}" placeholder="${label}" rows="3" ${required?'required':''}></textarea>`
        : `<input data-quick-qr="${key}" type="${inputType}" placeholder="${label}" ${required?'required':''}>`;
      return `<label class="fl-quick-qr__field">${label}${required?' <span>*</span>':''}${control}</label>`;
    }).join('');
    preview.replaceChildren();
    clearTimeout(debounce); makeQr();
  }
  function makeValue(){
    if(selectedType==='contact'){
      const name=value('name'),phone=value('phone'),email=value('email'),org=value('org');
      if(!name)return '';
      return ['BEGIN:VCARD','VERSION:3.0',`FN:${escapeVCard(name)}`,`N:${escapeVCard(name)};;;;`,phone?`TEL;TYPE=CELL:${escapeVCard(phone)}`:'',email?`EMAIL:${escapeVCard(email)}`:'',org?`ORG:${escapeVCard(org)}`:'','END:VCARD'].filter(Boolean).join('\r\n');
    }
    if(selectedType==='sms'){const phone=value('phone');return phone?`SMSTO:${phone}:${value('message')}`:'';}
    if(selectedType==='phone'){const phone=value('phone');return phone?`tel:${phone}`:'';}
    if(selectedType==='email'){const address=value('address');if(!address)return '';const q=new URLSearchParams();if(value('subject'))q.set('subject',value('subject'));if(value('body'))q.set('body',value('body'));return `mailto:${address}${q.size?'?'+q.toString():''}`;}
    if(selectedType==='location'){const place=value('location');if(!place)return '';return /^https?:\/\//i.test(place)?place:`geo:0,0?q=${encodeURIComponent(place)}`;}
    if(selectedType==='calendar'){
      const title=value('title'),start=value('start'),end=value('end');if(!title||!start||!end)return '';
      const toStamp=v=>v.replace(/[-:]/g,'').replace('T','T')+(v.length===16? '00':'');
      const esc=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([;,])/g,'\\$1');
      return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fengling Toolbox//Quick QR//ZH',`BEGIN:VEVENT`,`SUMMARY:${esc(title)}`,`DTSTART:${toStamp(start)}`,`DTEND:${toStamp(end)}`,value('location')?`LOCATION:${esc(value('location'))}`:'',value('description')?`DESCRIPTION:${esc(value('description'))}`:'','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
    }
    return '';
  }
  function makeQr(){
    if(!preview)return;
    const data=makeValue();
    if(!data){preview.replaceChildren();preview.classList.remove('has-qr','qr-error');preview.classList.add('qr-empty');return;}
    if(!window.QRCode){preview.classList.remove('has-qr');preview.classList.add('qr-empty','qr-error');preview.textContent='二维码组件加载失败，请返回重试';return;}
    preview.replaceChildren();
    try{new QRCode(preview,{text:data,width:240,height:240,correctLevel:QRCode.CorrectLevel.M});preview.classList.remove('qr-empty','qr-error');preview.classList.add('has-qr');}
    catch(error){preview.classList.remove('has-qr');preview.classList.add('qr-empty','qr-error');preview.textContent='内容过长，暂时无法生成二维码';}
  }
  window.flSetQuickQrType=function(type){window.__flQuickQrType=type;renderFields(type);};
  fields.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(makeQr,180);});
  document.getElementById('quickQrDownload').addEventListener('click',()=>{
    const canvas=preview.querySelector('canvas'),img=preview.querySelector('img'),el=canvas||img;
    if(!el){window.showToast?showToast('请先填写信息生成二维码'):null;return;}
    const a=document.createElement('a');a.download='quick-qr.png';a.href=el.toDataURL?el.toDataURL('image/png'):el.src;a.click();
  });
  renderFields(selectedType);
})();


