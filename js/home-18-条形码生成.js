window.flRegisterToolPage('pageBarcode', `
<div class="tool-page page-barcode" id="pageBarcode">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div>
  <div class="breadcrumb"></div>
  <div class="common-block barcode-heading" style="padding:0 28px;display:flex;align-items:center;justify-content:space-between;">
    <h3>📊 条形码生成</h3>
    <div><button class="common-btn" type="button" onclick="openToolWithReturn('scanner','barcode')" style="padding:6px 12px;font-size:13px;min-height:34px;white-space:nowrap;">📷 扫码</button></div>
  </div>
  <div class="qr-grid">
    <div class="qr-form">
      <div class="qr-generation-modes" role="group" aria-label="条形码生成模式">
        <button class="qr-generation-mode is-active" id="barcodeSingleMode" type="button" data-mode="single" aria-pressed="true">普通生成</button>
        <button class="qr-generation-mode" id="barcodeBatchMode" type="button" data-mode="batch" aria-pressed="false">批量生成</button>
      </div>
      <label for="barcodeContent" id="barcodeContentLabel">输入内容</label>
      <textarea id="barcodeContent" placeholder="输入数字、字母生成条形码"></textarea>
      <div class="qr-preview">
        <div id="barcode-box" class="barcode-empty"></div>
        <div class="download-wrap">
          <button class="download-qr" id="btnDownloadBarcode" type="button">下载PNG</button>
          <button class="download-qr" id="btnDownloadBarcodeSvg" type="button">下载SVG</button>
        </div>
      </div>
      <div class="qr-fields">
        <div><label for="barcodeFormat">格式</label><select id="barcodeFormat">
          <option value="CODE128">CODE128（通用）</option><option value="EAN13">EAN13（13位商品码）</option>
          <option value="EAN8">EAN8（8位商品码）</option><option value="CODE39">CODE39</option>
          <option value="ITF14">ITF14</option><option value="MSI">MSI</option>
          <option value="Pharmacode">Pharmacode</option><option value="codabar">Codabar</option>
        </select></div>
        <div><label for="barcodeWidth">条宽</label><input id="barcodeWidth" type="number" value="2" min="1" max="5"></div>
        <div><label for="barcodeHeight">高度(px)</label><input id="barcodeHeight" type="number" value="60" min="30" max="300"></div>
        <div><label for="barcodeDisplay">显示文字</label><select id="barcodeDisplay"><option value="true">显示</option><option value="false" selected>隐藏</option></select></div>
        <div><label for="barcodeFg">前景色</label><input id="barcodeFg" type="color" value="#000000"></div>
        <div><label for="barcodeBg">背景色</label><input id="barcodeBg" type="color" value="#ffffff"></div>
      </div>
      <div class="qr-actions">
        <button class="qr-btn" id="btnGenBarcode" type="button">生成条形码</button>
        <button class="qr-btn" id="btnBatchBarcode" type="button" hidden>📦 批量生成</button>
        <button class="qr-btn" id="btnClearBarcode" type="button" style="opacity:.85;">清空</button>
      </div>
    </div>
  </div>
  <div class="common-block" id="barcodeBatchBlock" style="display:none;margin-top:16px;" hidden>
    <div class="barcode-batch-result-header">
      <h3 style="margin:0;font-size:16px;">📦 批量生成结果</h3>
      <div class="barcode-batch-result-actions">
        <button class="common-btn" id="btnDownloadAllBarcode" type="button">⬇️ 全部下载</button>
        <button class="common-btn" id="btnCloseBatchBarcode" type="button">✕ 关闭</button>
      </div>
    </div>
    <div id="barcodeBatchGrid"></div>
  </div>
</div>`);

const barcodeBox=document.getElementById('barcode-box'),barcodeContent=document.getElementById('barcodeContent');
const barcodeFormat=document.getElementById('barcodeFormat'),barcodeWidth=document.getElementById('barcodeWidth');
const barcodeHeight=document.getElementById('barcodeHeight'),barcodeDisplay=document.getElementById('barcodeDisplay');
const barcodeFg=document.getElementById('barcodeFg'),barcodeBg=document.getElementById('barcodeBg');
const barcodeForm=barcodeContent.closest('.qr-form'),barcodePreview=barcodeBox.closest('.qr-preview');
const barcodeContentLabel=document.getElementById('barcodeContentLabel');
const barcodeSingleModeBtn=document.getElementById('barcodeSingleMode'),barcodeBatchModeBtn=document.getElementById('barcodeBatchMode');
const btnGenBarcode=document.getElementById('btnGenBarcode'),btnBatchBarcode=document.getElementById('btnBatchBarcode');
const barcodeBatchBlock=document.getElementById('barcodeBatchBlock'),barcodeBatchGrid=document.getElementById('barcodeBatchGrid');
const {panel:barcodeBatchInputPanel,list:barcodeBatchInputList,reset:resetBarcodeBatchInputs}=window.flCreateCodeBatchInputs({
  content:barcodeContent,itemLabel:'条形码',idPrefix:'barcode',storagePrefix:'fl_barcode',
  inputPlaceholder:'输入数字或文字',prefixPlaceholder:'可选，例如 ITEM-',customPlaceholder:'每行一个条形码内容，最多 100 行'
});
let barcodeGenerationMode='single',barcodeGenerated=false,barcodeDebounceTimer=null;

function getBarcodeOptions(){
  return {
    format:barcodeFormat.value,width:Number(barcodeWidth.value),height:Number(barcodeHeight.value),
    displayValue:barcodeDisplay.value==='true',lineColor:barcodeFg.value,background:barcodeBg.value,margin:10,fontSize:16
  };
}
function genBarcode(){
  clearTimeout(barcodeDebounceTimer);
  if(barcodeGenerationMode!=='single')return;
  const text=barcodeContent.value.trim();
  barcodeBox.replaceChildren();barcodeGenerated=false;
  barcodeBox.classList.add('barcode-empty');barcodeBox.classList.remove('has-barcode','barcode-invalid');
  if(!text)return;
  try{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    JsBarcode(svg,text,getBarcodeOptions());
    barcodeBox.append(svg);barcodeGenerated=true;
    barcodeBox.classList.remove('barcode-empty');barcodeBox.classList.add('has-barcode');
  }catch(error){
    const message=document.createElement('span');message.className='barcode-error';
    message.textContent='生成失败：'+(error.message||String(error));barcodeBox.append(message);barcodeBox.classList.add('barcode-invalid');
  }
}
function debounceGenBarcode(){
  clearTimeout(barcodeDebounceTimer);
  if(barcodeGenerationMode==='single')barcodeDebounceTimer=setTimeout(genBarcode,180);
}
function setBarcodeGenerationMode(mode){
  barcodeGenerationMode=mode==='batch'?'batch':'single';
  const batch=barcodeGenerationMode==='batch';
  clearTimeout(barcodeDebounceTimer);
  barcodeSingleModeBtn.classList.toggle('is-active',!batch);barcodeBatchModeBtn.classList.toggle('is-active',batch);
  barcodeSingleModeBtn.setAttribute('aria-pressed',String(!batch));barcodeBatchModeBtn.setAttribute('aria-pressed',String(batch));
  barcodeContentLabel.textContent=batch?'批量内容':'输入内容';
  barcodeContentLabel.htmlFor=batch?'':barcodeContent.id;
  barcodeContent.hidden=batch;barcodeBatchInputPanel.hidden=!batch;barcodePreview.hidden=batch;
  barcodeBatchBlock.hidden=!batch;barcodeForm.classList.toggle('is-batch-mode',batch);
  btnGenBarcode.hidden=batch;btnBatchBarcode.hidden=!batch;
  if(!batch)genBarcode();
}
barcodeSingleModeBtn.addEventListener('click',()=>setBarcodeGenerationMode('single'));
barcodeBatchModeBtn.addEventListener('click',()=>setBarcodeGenerationMode('batch'));
btnGenBarcode.addEventListener('click',genBarcode);
barcodeContent.addEventListener('input',debounceGenBarcode);
barcodeContent.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();genBarcode();}
});
[barcodeFormat,barcodeDisplay].forEach(input=>input.addEventListener('change',debounceGenBarcode));
[barcodeWidth,barcodeHeight,barcodeFg,barcodeBg].forEach(input=>input.addEventListener('input',debounceGenBarcode));
document.getElementById('btnClearBarcode').addEventListener('click',()=>{
  if(barcodeGenerationMode==='batch'){
    resetBarcodeBatchInputs();barcodeBatchGrid.replaceChildren();barcodeBatchBlock.style.display='none';
  }else{barcodeContent.value='';genBarcode();}
});
function downloadBarcodeImage(dataUrl,name){
  const link=document.createElement('a');link.download=name;link.href=dataUrl;link.click();
}
document.getElementById('btnDownloadBarcode').addEventListener('click',async()=>{
  if(barcodeGenerationMode!=='single')return;
  genBarcode();
  if(!barcodeGenerated){showToast('请先生成有效的条形码');return;}
  const dataUrl=await svgToPngDataUrl(barcodeBox.querySelector('svg'),barcodeBg.value);
  downloadBarcodeImage(dataUrl,'barcode.png');showToast('已下载PNG');
});
document.getElementById('btnDownloadBarcodeSvg').addEventListener('click',()=>{
  if(barcodeGenerationMode!=='single')return;
  genBarcode();
  if(!barcodeGenerated){showToast('请先生成有效的条形码');return;}
  const svgData=new XMLSerializer().serializeToString(barcodeBox.querySelector('svg'));
  const url=URL.createObjectURL(new Blob([svgData],{type:'image/svg+xml;charset=utf-8'}));
  downloadBarcodeImage(url,'barcode.svg');
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  showToast('已下载SVG');
});
btnBatchBarcode.addEventListener('click',()=>{
  if(barcodeGenerationMode!=='batch')return;
  const lines=Array.from(barcodeBatchInputList.querySelectorAll('input')).map(input=>input.value.trim()).filter(Boolean);
  if(!lines.length){showToast('请至少填写一个条形码内容');return;}
  if(lines.length>100){showToast('最多一次生成100个');return;}
  barcodeBatchGrid.replaceChildren();barcodeBatchBlock.style.display='block';
  const options=getBarcodeOptions();
  let success=0,fail=0;
  lines.forEach((line,index)=>{
    const card=document.createElement('div');card.className='barcode-result-card';
    const title=document.createElement('div');title.className='barcode-result-title';title.textContent=line;title.title=line;
    const preview=document.createElement('div');preview.className='barcode-result-preview';
    const download=document.createElement('button');download.type='button';download.className='common-btn barcode-result-download';download.textContent='下载';
    card.append(title,preview,download);barcodeBatchGrid.append(card);
    try{
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      JsBarcode(svg,line,options);preview.append(svg);success++;
      preview.setAttribute('role','button');preview.tabIndex=0;preview.setAttribute('aria-label','查看条形码 '+line);
      const showPreview=async()=>openImageViewer(await svgToPngDataUrl(svg,options.background),line,'barcode_'+(index+1)+'.png');
      preview.addEventListener('click',showPreview);
      preview.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();showPreview();}
      });
      download.addEventListener('click',async()=>{
        downloadBarcodeImage(await svgToPngDataUrl(svg,options.background),'barcode_'+(index+1)+'.png');
      });
    }catch(error){
      fail++;preview.classList.add('is-error');preview.textContent='生成失败';preview.title=error.message;download.disabled=true;
    }
  });
  showToast('批量生成完成：成功'+success+'个，失败'+fail+'个');
  barcodeBatchBlock.scrollIntoView({behavior:'smooth',block:'start'});
});
document.getElementById('btnCloseBatchBarcode').addEventListener('click',()=>{barcodeBatchBlock.style.display='none';});
document.getElementById('btnDownloadAllBarcode').addEventListener('click',()=>{
  const buttons=Array.from(barcodeBatchGrid.querySelectorAll('button:not(:disabled)'));
  if(!buttons.length){showToast('没有可下载的条形码');return;}
  showToast('开始批量下载...');buttons.forEach((button,index)=>setTimeout(()=>button.click(),index*250));
});
setBarcodeGenerationMode('single');
