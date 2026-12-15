/* 浏览器本地批量重命名：预览后导出 ZIP，不上传也不修改原文件。 */
window.flRegisterToolPage('pageBatchRename', `
<div class="tool-page fl-batch-rename" id="pageBatchRename">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div>
  <div class="breadcrumb"></div>
  <div class="common-block fl-br-wrap">
    <h3>🗂️ 文件批量命名</h3>
    <p class="fl-br-intro">选择文件或文件夹，设置命名规则，确认预览后下载重命名后的 ZIP。</p>
    <section class="fl-br-panel">
      <div class="fl-br-section-title"><span class="fl-br-icon">＋</span><div><h4>添加文件</h4><p>支持多选文件，也可以一次选择整个文件夹。</p></div></div>
      <div class="fl-br-pick-actions">
        <label class="common-btn fl-br-pick" for="flBrFiles">选择文件</label>
        <input id="flBrFiles" type="file" multiple hidden>
        <label class="common-btn fl-br-pick fl-br-pick-secondary" for="flBrFolder">选择文件夹</label>
        <input id="flBrFolder" type="file" webkitdirectory directory multiple hidden>
        <button class="common-btn fl-br-clear" id="flBrClear" type="button" disabled>清空</button>
      </div>
      <div class="fl-br-drop" id="flBrDrop" tabindex="0" role="button" aria-label="拖放文件到此处">也可以把文件拖到这里</div>
      <div class="fl-br-file-count" id="flBrFileCount" aria-live="polite">尚未选择文件</div>
    </section>

    <section class="fl-br-panel">
      <div class="fl-br-section-title"><span class="fl-br-icon">✎</span><div><h4>命名规则</h4><p>扩展名会自动保留；文件夹选择会保留原有目录结构。</p></div></div>
      <label class="fl-br-label" for="flBrMode">规则类型</label>
      <select class="fl-br-input" id="flBrMode">
        <option value="sequence">按序号重命名</option>
        <option value="affix">添加前缀 / 后缀</option>
        <option value="replace">查找并替换</option>
      </select>
      <div class="fl-br-rule" data-rule="sequence">
        <label class="fl-br-label" for="flBrBase">文件名模板</label>
        <input class="fl-br-input" id="flBrBase" type="text" value="文件_{n}" maxlength="120" placeholder="例如：照片_{n}">
        <p class="fl-br-hint">可用 <code>{n}</code> 表示序号，<code>{name}</code> 表示原文件名；序号会按位数补零。</p>
        <div class="fl-br-inline-fields">
          <div><label class="fl-br-label" for="flBrStart">起始序号</label><input class="fl-br-input" id="flBrStart" type="number" min="0" max="999999999" value="1"></div>
          <div><label class="fl-br-label" for="flBrDigits">序号位数</label><input class="fl-br-input" id="flBrDigits" type="number" min="1" max="8" value="3"></div>
        </div>
      </div>
      <div class="fl-br-rule" data-rule="affix" hidden>
        <div class="fl-br-inline-fields">
          <div><label class="fl-br-label" for="flBrPrefix">添加前缀</label><input class="fl-br-input" id="flBrPrefix" type="text" maxlength="80" placeholder="例如：旅行_"></div>
          <div><label class="fl-br-label" for="flBrSuffix">添加后缀</label><input class="fl-br-input" id="flBrSuffix" type="text" maxlength="80" placeholder="例如：_备份"></div>
        </div>
      </div>
      <div class="fl-br-rule" data-rule="replace" hidden>
        <div class="fl-br-inline-fields">
          <div><label class="fl-br-label" for="flBrFind">查找文字</label><input class="fl-br-input" id="flBrFind" type="text" maxlength="80" placeholder="要替换的文字"></div>
          <div><label class="fl-br-label" for="flBrReplacement">替换为</label><input class="fl-br-input" id="flBrReplacement" type="text" maxlength="80" placeholder="可以留空"></div>
        </div>
        <label class="fl-br-check"><input id="flBrCase" type="checkbox"> 区分大小写</label>
      </div>
    </section>

    <section class="fl-br-panel fl-br-preview-panel">
      <div class="fl-br-preview-heading"><div class="fl-br-section-title"><span class="fl-br-icon">⌕</span><div><h4>重命名预览</h4><p id="flBrPreviewSummary">选择文件后显示预览。</p></div></div></div>
      <div class="fl-br-table-wrap"><table class="fl-br-table"><thead><tr><th>原文件名</th><th aria-label="箭头"></th><th>新文件名</th></tr></thead><tbody id="flBrPreview"><tr><td colspan="3" class="fl-br-empty">尚未添加文件</td></tr></tbody></table></div>
      <div class="fl-br-status" id="flBrStatus" role="status" aria-live="polite"></div>
      <div class="fl-br-export"><button class="common-btn fl-br-export-btn" id="flBrExport" type="button" disabled>下载重命名 ZIP</button><span>文件在浏览器本地处理，不会上传。</span></div>
    </section>
    <aside class="fl-br-note"><strong>说明</strong><span>导出的是重命名后的文件副本压缩包，原文件保持不变。ZIP 使用无损存储，文件内容不会被压缩或修改。</span></aside>
  </div>
</div>`);

(function(){
  'use strict';
  const inputFiles=document.getElementById('flBrFiles');
  const inputFolder=document.getElementById('flBrFolder');
  const mode=document.getElementById('flBrMode');
  const preview=document.getElementById('flBrPreview');
  const summary=document.getElementById('flBrPreviewSummary');
  const status=document.getElementById('flBrStatus');
  const exportButton=document.getElementById('flBrExport');
  const clearButton=document.getElementById('flBrClear');
  const drop=document.getElementById('flBrDrop');
  let files=[];
  let rows=[];
  let isBuilding=false;
  const encoder=new TextEncoder();
  const crcTable=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}return table;})();

  function setStatus(message,kind){status.textContent=message||'';status.dataset.kind=kind||'';}
  function cleanName(value){
    let result=String(value||'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/g,'').trim();
    if(!result)result='文件';
    if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(result))result='_'+result;
    return result;
  }
  function splitName(filename){const dot=filename.lastIndexOf('.');return dot>0?{name:filename.slice(0,dot),ext:filename.slice(dot)}:{name:filename,ext:''};}
  function relativePath(file){return file.webkitRelativePath||file.name;}
  function selectedFiles(fileList){return Array.from(fileList||[]);}
  function calculateRows(){
    const currentMode=mode.value;
    document.querySelectorAll('.fl-br-rule').forEach(rule=>{rule.hidden=rule.dataset.rule!==currentMode;});
    const start=Math.max(0,Math.min(999999999,Number(document.getElementById('flBrStart').value)||0));
    const digits=Math.max(1,Math.min(8,Number(document.getElementById('flBrDigits').value)||1));
    rows=files.map((file,index)=>{
      const rel=relativePath(file);const slash=rel.lastIndexOf('/');const folder=slash>=0?rel.slice(0,slash+1):'';
      const parts=splitName(file.name);let next=parts.name;
      if(currentMode==='sequence'){
        const number=String(start+index).padStart(digits,'0');
        const template=document.getElementById('flBrBase').value||'{name}_{n}';
        next=template.replace(/\{name\}/g,parts.name).replace(/\{n\}/g,number);
      }else if(currentMode==='affix'){
        next=document.getElementById('flBrPrefix').value+parts.name+document.getElementById('flBrSuffix').value;
      }else{
        const find=document.getElementById('flBrFind').value;
        const replacement=document.getElementById('flBrReplacement').value;
        if(find){
          if(document.getElementById('flBrCase').checked)next=next.split(find).join(replacement);
          else next=next.replace(new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),()=>replacement);
        }
      }
      const filename=cleanName(next)+parts.ext;
      return {file,oldPath:rel,newPath:folder+filename,filename};
    });
    const seen=new Set();let duplicates=0;
    rows.forEach(row=>{const key=row.newPath.toLocaleLowerCase();if(seen.has(key)){row.duplicate=true;duplicates++;}else{seen.add(key);row.duplicate=false;}});
    drawPreview(duplicates);
  }
  function drawPreview(duplicates){
    const count=rows.length;
    document.getElementById('flBrFileCount').textContent=count?`已添加 ${count} 个文件`:'尚未选择文件';
    clearButton.disabled=isBuilding||!count;
    summary.textContent=count?`共 ${count} 个文件，显示前 ${Math.min(60,count)} 项${duplicates?`；发现 ${duplicates} 个重名冲突`:''}`:'选择文件后显示预览。';
    exportButton.disabled=isBuilding||!count||duplicates>0;
    if(!count){preview.innerHTML='<tr><td colspan="3" class="fl-br-empty">尚未添加文件</td></tr>';setStatus('','');return;}
    preview.innerHTML='';
    rows.slice(0,60).forEach(row=>{
      const tr=document.createElement('tr');if(row.duplicate)tr.className='is-duplicate';
      const oldCell=document.createElement('td');oldCell.textContent=row.oldPath;oldCell.title=row.oldPath;
      const arrow=document.createElement('td');arrow.className='fl-br-arrow';arrow.textContent='→';
      const newCell=document.createElement('td');newCell.textContent=row.newPath;newCell.title=row.newPath;
      tr.append(oldCell,arrow,newCell);preview.appendChild(tr);
    });
    if(count>60){const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=3;td.className='fl-br-more';td.textContent=`还有 ${count-60} 个文件，导出时会一并处理。`;tr.appendChild(td);preview.appendChild(tr);}
    if(duplicates)setStatus('新文件名有重复，请调整命名规则后再导出。','error');
    else setStatus('预览无重名冲突，可以下载 ZIP。','success');
  }
  function addFiles(fileList){
    const incoming=selectedFiles(fileList);
    if(!incoming.length)return;
    files=files.concat(incoming);
    calculateRows();
  }
  async function crc32File(file){let crc=0xffffffff;const chunkSize=4*1024*1024;for(let offset=0;offset<file.size;offset+=chunkSize){const bytes=new Uint8Array(await file.slice(offset,offset+chunkSize).arrayBuffer());for(let i=0;i<bytes.length;i++)crc=crcTable[(crc^bytes[i])&0xff]^(crc>>>8);}return (crc^0xffffffff)>>>0;}
  function put16(view,offset,value){view.setUint16(offset,value,true);}
  function put32(view,offset,value){view.setUint32(offset,value>>>0,true);}
  function dosDateTime(date){const year=Math.max(1980,date.getFullYear());return {time:(date.getHours()<<11)|(date.getMinutes()<<5)|(date.getSeconds()>>1),date:((year-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate()};}
  async function buildZip(exportRows){
    if(exportRows.length>65535)throw new Error('ZIP 最多支持 65,535 个文件。');
    const localParts=[],centralParts=[];let offset=0;let totalBytes=0;
    for(let index=0;index<exportRows.length;index++){
      const row=exportRows[index];const size=row.file.size;
      if(size>0xffffffff||totalBytes+size>0xffffffff)throw new Error('文件总大小超过 ZIP 标准支持范围（4 GB）。');
      totalBytes+=size;
      const name=encoder.encode(row.newPath);if(name.length>65535)throw new Error('文件名过长，无法写入 ZIP。');
      const crc=await crc32File(row.file),stamp=dosDateTime(new Date(row.file.lastModified||Date.now()));
      const local=new Uint8Array(30+name.length);const localView=new DataView(local.buffer);
      put32(localView,0,0x04034b50);put16(localView,4,20);put16(localView,6,0x0800);put16(localView,8,0);put16(localView,10,stamp.time);put16(localView,12,stamp.date);put32(localView,14,crc);put32(localView,18,size);put32(localView,22,size);put16(localView,26,name.length);put16(localView,28,0);local.set(name,30);
      localParts.push(local,row.file);
      const central=new Uint8Array(46+name.length);const centralView=new DataView(central.buffer);
      put32(centralView,0,0x02014b50);put16(centralView,4,20);put16(centralView,6,20);put16(centralView,8,0x0800);put16(centralView,10,0);put16(centralView,12,stamp.time);put16(centralView,14,stamp.date);put32(centralView,16,crc);put32(centralView,20,size);put32(centralView,24,size);put16(centralView,28,name.length);put16(centralView,30,0);put16(centralView,32,0);put16(centralView,34,0);put16(centralView,36,0);put32(centralView,38,0);put32(centralView,42,offset);central.set(name,46);centralParts.push(central);
      offset+=local.length+size;
      if(offset>0xffffffff)throw new Error('ZIP 总大小超过标准支持范围（4 GB）。');
      setStatus(`正在打包 ${index+1}/${exportRows.length}…`,'');
    }
    const centralSize=centralParts.reduce((size,part)=>size+part.length,0);
    if(offset+centralSize+22>0xffffffff)throw new Error('ZIP 总大小超过标准支持范围（4 GB）。');
    const end=new Uint8Array(22);const endView=new DataView(end.buffer);put32(endView,0,0x06054b50);put16(endView,4,0);put16(endView,6,0);put16(endView,8,exportRows.length);put16(endView,10,exportRows.length);put32(endView,12,centralSize);put32(endView,16,offset);put16(endView,20,0);
    return new Blob([...localParts,...centralParts,end],{type:'application/zip'});
  }
  async function exportZip(){
    if(!rows.length||rows.some(row=>row.duplicate)||isBuilding)return;
    isBuilding=true;const exportRows=rows.slice();
    exportButton.disabled=true;clearButton.disabled=true;setStatus('正在准备 ZIP…','');
    try{
      const blob=await buildZip(exportRows);const url=URL.createObjectURL(blob);const link=document.createElement('a');
      link.href=url;link.download='重命名文件.zip';document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);setStatus(`打包完成，共 ${exportRows.length} 个文件。`,'success');
    }catch(error){setStatus(error.message||'打包失败，请减少文件数量或稍后重试。','error');}
    finally{isBuilding=false;exportButton.disabled=!rows.length||rows.some(row=>row.duplicate);clearButton.disabled=!rows.length;}
  }
  inputFiles.addEventListener('change',()=>{addFiles(inputFiles.files);inputFiles.value='';});
  inputFolder.addEventListener('change',()=>{addFiles(inputFolder.files);inputFolder.value='';});
  mode.addEventListener('change',calculateRows);
  document.querySelectorAll('.fl-br-wrap input:not([type="file"]),.fl-br-wrap select').forEach(control=>control.addEventListener('input',calculateRows));
  clearButton.addEventListener('click',()=>{files=[];rows=[];calculateRows();});
  exportButton.addEventListener('click',exportZip);
  drop.addEventListener('dragover',event=>{event.preventDefault();drop.classList.add('is-dragover');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('is-dragover'));
  drop.addEventListener('drop',event=>{event.preventDefault();drop.classList.remove('is-dragover');addFiles(event.dataTransfer.files);});
  drop.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();inputFiles.click();}});
})();
