// 视频转 GIF：所有选中的视频共用一组转换参数。
(function(){
  window.flRegisterToolPage('flPage-videoGif', `<section class="tool-page fl-new-tool" id="flPage-videoGif" style="display:none">
    <div class="tool-header"><button class="back-btn" onclick="goHome()">← 返回首页</button></div>
    <div class="breadcrumb"><a onclick="goHome()">首页</a><span class="sep">/</span><span class="current">视频转 GIF</span></div>
    <div class="common-block"><h3>🎞️ 视频转 GIF</h3><div class="fl-new-form">
      <input id="gifFile" type="file" accept="video/*" multiple class="fl-new-input"><label class="logo-file-trigger" for="gifFile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span class="logo-file-action">选择文件</span><span id="gifFileName" class="logo-file-name">未选择文件（可多选）</span></label><div id="gifSelection" class="fl-gif-selection" hidden></div><div id="gifPreviewCaption" class="fl-new-note fl-gif-preview-caption" hidden></div><video id="gifVideo" controls class="fl-new-video" hidden></video>
      <label>开始时间（秒）</label><input id="gifStart" type="number" min="0" value="0" class="fl-new-input">
      <label id="gifDurationLabel" for="gifDuration">时长（最多 10 秒）</label><input id="gifDuration" type="number" min="0.01" max="10" step="0.01" placeholder="选择视频后自动填写" class="fl-new-input" disabled>
      <label>宽度（就算是长方形也保持默认即可）</label><input id="gifWidth" type="number" min="120" max="640" value="360" class="fl-new-input">
      <div class="fl-gif-section-title">压缩区</div><div class="fl-gif-modes" role="group" aria-label="GIF 压缩模式"><button id="gifModePlain" class="common-btn is-active" type="button" aria-pressed="true">不压缩</button><button id="gifModeCompress" class="common-btn" type="button" aria-pressed="false">压缩</button></div><div id="gifTargetSettings" class="fl-gif-target" hidden><label for="gifTargetMb">目标大小上限（MB）</label><input id="gifTargetMb" type="number" min="0.0001" step="0.0001" inputmode="decimal" placeholder="请先选择视频" class="fl-new-input" disabled></div>
      <div class="fl-gif-section-title">生成与危险区</div><div class="fl-gif-actions"><button class="common-btn" id="gifMake" type="button">生成 GIF</button><button class="common-btn" id="gifClear" type="button">清除</button></div><div id="gifStatus" class="fl-new-note" role="status">选择压缩后会按需降低尺寸或帧率；结果可能无法达到目标大小。</div>
      <div id="gifResults" class="fl-gif-results" hidden></div><a id="gifDownload" class="common-btn" hidden download="clip.gif">下载 GIF</a>
    </div></div>
  </section>`);
  const $=id=>document.getElementById(id),toast=message=>window.showToast?showToast(message):alert(message);
  const defaultStatus=$('gifStatus').textContent;
  let selected=[],results=[],previewUrl=null,zipUrl=null,compressGif=false,sourceBytes=0,sourceSizeMb=0,selectionRevision=0,durationLimit=0;

  function setSourceSize(files){
    sourceBytes=files.length?files.reduce((min,file)=>Math.min(min,file.size),Infinity):0;
    sourceSizeMb=sourceBytes?Math.max(0.0001,Number((sourceBytes/1024/1024).toFixed(4))):0;
    const input=$('gifTargetMb');
    if(sourceBytes){input.max=String(sourceSizeMb);input.value=String(sourceSizeMb);}
    else{input.value='';input.removeAttribute('max');}
    input.disabled=!compressGif||!sourceBytes;
  }
  function clampTargetSize(){
    const input=$('gifTargetMb');
    if(!sourceBytes||input.value==='')return;
    const value=Number(input.value);
    if(!Number.isFinite(value))return;
    if(/e/i.test(input.value)||/\.\d{5,}/.test(input.value))input.value=String(Number(value.toFixed(4)));
    if(Number(input.value)>sourceSizeMb)input.value=String(sourceSizeMb);
  }
  $('gifTargetMb').addEventListener('input',clampTargetSize);
  function setCompression(enabled){
    compressGif=enabled;
    $('gifModePlain').classList.toggle('is-active',!enabled);$('gifModePlain').setAttribute('aria-pressed',String(!enabled));
    $('gifModeCompress').classList.toggle('is-active',enabled);$('gifModeCompress').setAttribute('aria-pressed',String(enabled));
    $('gifTargetSettings').hidden=!enabled;$('gifTargetMb').disabled=!enabled||!sourceBytes;
  }
  $('gifModePlain').addEventListener('click',()=>setCompression(false));
  $('gifModeCompress').addEventListener('click',()=>setCompression(true));
  $('gifDuration').addEventListener('input',()=>{
    const input=$('gifDuration');
    if(durationLimit&&input.value!==''&&Number(input.value)>durationLimit)input.value=String(durationLimit);
  });
  function clearResults(){
    results.forEach(item=>URL.revokeObjectURL(item.url));results=[];
    if(zipUrl)URL.revokeObjectURL(zipUrl);zipUrl=null;
    $('gifResults').replaceChildren();$('gifResults').hidden=true;
    $('gifDownload').hidden=true;$('gifDownload').removeAttribute('href');
  }
  function clearPreview(){
    const video=$('gifVideo');video.pause();video.removeAttribute('src');video.load();video.hidden=true;
    $('gifPreviewCaption').hidden=true;$('gifPreviewCaption').textContent='';
    if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;
  }
  function loadVideo(file,waitForFrame){
    return new Promise((resolve,reject)=>{
      const video=document.createElement('video'),url=URL.createObjectURL(file);
      video.preload=waitForFrame?'auto':'metadata';video.muted=true;video.playsInline=true;
      let timer;
      const cleanup=()=>{clearTimeout(timer);video.removeEventListener(waitForFrame?'loadeddata':'loadedmetadata',onReady);video.removeEventListener('error',onError);};
      const close=()=>{video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);};
      const onReady=()=>{
        if(!Number.isFinite(video.duration)||video.duration<=0){cleanup();close();reject(new Error('无法读取视频时长'));return;}
        if(!video.videoWidth||!video.videoHeight){cleanup();close();reject(new Error('没有可用视频画面'));return;}
        cleanup();resolve({video,duration:video.duration,close});
      };
      const onError=()=>{cleanup();close();reject(new Error('无法读取此视频'));};
      video.addEventListener(waitForFrame?'loadeddata':'loadedmetadata',onReady,{once:true});
      video.addEventListener('error',onError,{once:true});
      timer=setTimeout(()=>{cleanup();close();reject(new Error('读取视频超时'));},15000);
      video.src=url;video.load();
    });
  }
  $('gifFile').addEventListener('change',async event=>{
    const files=Array.from(event.target.files||[]);if(!files.length)return;
    const revision=++selectionRevision;
    selected=[];clearResults();clearPreview();setSourceSize([]);durationLimit=0;
    $('gifSelection').replaceChildren();$('gifSelection').hidden=true;
    $('gifDuration').value='';$('gifDuration').max='10';$('gifDurationLabel').textContent='时长（最多 10 秒）';$('gifDuration').disabled=true;$('gifMake').disabled=true;
    $('gifFileName').textContent=files.length===1?files[0].name:`已选择 ${files.length} 个视频`;
    $('gifFileName').title=files.map(file=>file.name).join('\n');
    const found=[];
    for(let i=0;i<files.length;i++){
      if(revision!==selectionRevision)return;
      $('gifStatus').textContent=`正在读取视频信息 ${i+1}/${files.length}…`;
      try{const opened=await loadVideo(files[i],false);found.push({file:files[i],duration:opened.duration,index:i});opened.close();}
      catch(error){found.push({file:files[i],error:error.message,index:i});}
    }
    if(revision!==selectionRevision)return;
    selected=found;const valid=selected.filter(item=>!item.error);
    if(selected.length>1){
      const list=$('gifSelection'),hint=document.createElement('div');hint.className='fl-gif-selection-hint';hint.textContent='以下视频共用一组转换参数';list.appendChild(hint);
      selected.forEach(item=>{const row=document.createElement('div');row.className='fl-gif-selection-item';row.textContent=item.file.name+' · '+(item.error?'无法读取':(Math.round(item.duration*100)/100)+' 秒');list.appendChild(row);});
      list.hidden=false;
    }
    if(valid.length){
      durationLimit=Math.max(0.01,Math.floor(Math.min(10,valid.reduce((max,item)=>Math.max(max,item.duration),0))*100)/100);
      $('gifDuration').max=String(durationLimit);$('gifDuration').value=String(durationLimit);$('gifDurationLabel').textContent=`时长（最多 ${durationLimit} 秒）`;$('gifDuration').disabled=false;
      previewUrl=URL.createObjectURL(valid[0].file);$('gifVideo').src=previewUrl;$('gifVideo').hidden=false;
      $('gifPreviewCaption').textContent='预览：'+valid[0].file.name;$('gifPreviewCaption').hidden=selected.length<2;
      setSourceSize(valid.map(item=>item.file));
      const failed=selected.length-valid.length;
      $('gifStatus').textContent=failed?`已选择 ${valid.length} 个可读取视频，${failed} 个无法读取，生成时将跳过。`:defaultStatus;
    }else{$('gifStatus').textContent='所选视频无法读取，请重新选择。';}
    $('gifMake').disabled=false;
  });
  $('gifClear').addEventListener('click',()=>{
    ++selectionRevision;selected=[];clearPreview();clearResults();setSourceSize([]);durationLimit=0;
    $('gifSelection').replaceChildren();$('gifSelection').hidden=true;
    $('gifFile').value='';$('gifFileName').textContent='未选择文件（可多选）';$('gifFileName').removeAttribute('title');
    $('gifDuration').value='';$('gifDuration').max='10';$('gifDurationLabel').textContent='时长（最多 10 秒）';$('gifDuration').disabled=true;
    $('gifMake').disabled=false;$('gifStatus').textContent=defaultStatus;
  });
  function seekVideo(video,time){
    if(!video.seeking && video.readyState>=2 && Math.abs(video.currentTime-time)<0.001)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      let timer;
      const cleanup=()=>{clearTimeout(timer);video.removeEventListener('seeked',onSeeked);video.removeEventListener('error',onError);};
      const onSeeked=()=>{cleanup();resolve();};
      const onError=()=>{cleanup();reject(new Error('无法读取视频画面'));};
      video.addEventListener('seeked',onSeeked,{once:true});
      video.addEventListener('error',onError,{once:true});
      timer=setTimeout(()=>{cleanup();reject(new Error('读取视频画面超时，请尝试其他视频'));},10000);
      try{video.currentTime=time;}catch(error){cleanup();reject(error);}
    });
  }
  async function encodeGif(video,start,end,width,step,workerUrl,attempt){
    let gif=null;
    try{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      canvas.width=width;canvas.height=Math.max(1,Math.round(width*video.videoHeight/video.videoWidth));
      gif=new GIF({workers:2,quality:10,width,height:canvas.height,workerScript:workerUrl});
      $('gifStatus').textContent=batchPrefix+(attempt>1?`正在压缩（第 ${attempt} 次）…`:'正在逐帧处理…');
      for(let t=start;t<end;t+=step){
        await seekVideo(video,t);
        ctx.drawImage(video,0,0,canvas.width,canvas.height);
        gif.addFrame(canvas,{copy:true,delay:Math.max(10,Math.round(Math.min(step,end-t)*1000))});
      }
      $('gifStatus').textContent=batchPrefix+(attempt>1?`正在编码压缩结果（第 ${attempt} 次）…`:'正在编码 GIF…');
      return await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(new Error('GIF 编码超时，请尝试较短的视频')),120000);
        gif.on('finished',value=>{clearTimeout(timer);resolve(value);});
        try{
          gif.render();
          [...gif.activeWorkers,...gif.freeWorkers].forEach(worker=>{worker.onerror=event=>{event.preventDefault();clearTimeout(timer);reject(new Error('GIF 编码器加载失败，请刷新后重试'));};});
        }catch(error){clearTimeout(timer);reject(error);}
      });
    }finally{
      if(gif)[...gif.activeWorkers,...gif.freeWorkers].forEach(worker=>worker.terminate());
    }
  }
  // ZIP 使用 store 模式：GIF 本身已压缩，无需再次压缩。
  const zipEncoder=new TextEncoder();
  const zipCrcTable=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}return table;})();
  async function zipCrc(blob){let crc=0xffffffff;for(let offset=0;offset<blob.size;offset+=4*1024*1024){const bytes=new Uint8Array(await blob.slice(offset,offset+4*1024*1024).arrayBuffer());for(let i=0;i<bytes.length;i++)crc=zipCrcTable[(crc^bytes[i])&255]^(crc>>>8);}return (crc^0xffffffff)>>>0;}
  async function buildGifZip(items){
    if(items.length>65535)throw new Error('文件数量超过 ZIP 支持范围');
    const localParts=[],centralParts=[];let offset=0;
    const u16=(view,pos,value)=>view.setUint16(pos,value,true),u32=(view,pos,value)=>view.setUint32(pos,value>>>0,true);
    const now=new Date(),time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),date=((Math.min(2107,Math.max(1980,now.getFullYear()))-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
    for(let i=0;i<items.length;i++){
      const item=items[i],size=item.blob.size,name=zipEncoder.encode(item.name);
      if(size>0xffffffff||name.length>65535||offset+size>0xffffffff)throw new Error('文件大小或名称超过 ZIP 支持范围');
      $('gifStatus').textContent=`正在打包 ${i+1}/${items.length}…`;
      const crc=await zipCrc(item.blob),local=new Uint8Array(30+name.length),lv=new DataView(local.buffer);
      u32(lv,0,0x04034b50);u16(lv,4,20);u16(lv,6,0x0800);u16(lv,8,0);u16(lv,10,time);u16(lv,12,date);u32(lv,14,crc);u32(lv,18,size);u32(lv,22,size);u16(lv,26,name.length);u16(lv,28,0);local.set(name,30);localParts.push(local,item.blob);
      const central=new Uint8Array(46+name.length),cv=new DataView(central.buffer);
      u32(cv,0,0x02014b50);u16(cv,4,20);u16(cv,6,20);u16(cv,8,0x0800);u16(cv,10,0);u16(cv,12,time);u16(cv,14,date);u32(cv,16,crc);u32(cv,20,size);u32(cv,24,size);u16(cv,28,name.length);u16(cv,30,0);u16(cv,32,0);u16(cv,34,0);u16(cv,36,0);u32(cv,38,0);u32(cv,42,offset);central.set(name,46);centralParts.push(central);offset+=local.length+size;
    }
    const centralSize=centralParts.reduce((sum,part)=>sum+part.length,0);
    if(offset+centralSize+22>0xffffffff)throw new Error('文件总大小超过 ZIP 支持范围');
    const end=new Uint8Array(22),ev=new DataView(end.buffer);u32(ev,0,0x06054b50);u16(ev,4,0);u16(ev,6,0);u16(ev,8,items.length);u16(ev,10,items.length);u32(ev,12,centralSize);u32(ev,16,offset);u16(ev,20,0);
    return new Blob([...localParts,...centralParts,end],{type:'application/zip'});
  }
  function assignNames(items){
    const used=new Set();
    items.forEach(item=>{
      let base=item.file.name.replace(/\.[^.]*$/,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim()||'视频';
      let name=base+'.gif',number=2;
      while(used.has(name.toLocaleLowerCase()))name=base+' ('+(number++)+').gif';
      used.add(name.toLocaleLowerCase());item.name=name;
    });
  }
  function renderResults(items,failures,targetBytes){
    const list=$('gifResults');list.replaceChildren();
    if(selected.length<2){list.hidden=true;return;}
    const byIndex=new Map(items.map(item=>[item.index,item]));
    selected.forEach(item=>{
      const result=byIndex.get(item.index),row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('div'),note=document.createElement('div');
      row.className='fl-gif-result';info.className='fl-gif-result-info';name.className='fl-gif-result-name';note.className='fl-gif-result-note';
      name.textContent=result?result.name:item.file.name;name.title=name.textContent;
      note.textContent=result?((result.blob.size/1024/1024).toFixed(2)+' MB'+(targetBytes&&result.blob.size>targetBytes?' · 未达到目标':'')):(failures.get(item.index)||'未生成');
      info.append(name,note);row.appendChild(info);
      if(result){const link=document.createElement('a');link.className='common-btn fl-gif-result-download';link.href=result.url;link.download=result.name;link.textContent='下载';row.appendChild(link);}
      list.appendChild(row);
    });
    list.hidden=false;
  }
  function setBusy(busy){
    ['gifMake','gifClear','gifFile','gifModePlain','gifModeCompress','gifStart','gifWidth'].forEach(id=>{$(id).disabled=busy;});
    $('gifDuration').disabled=busy||!durationLimit;$('gifTargetMb').disabled=busy||!compressGif||!sourceBytes;
  }
  let batchPrefix='';
  $('gifMake').addEventListener('click',async()=>{
    if(!selected.length||!window.GIF||!window.flGifWorkerSource)return toast('请选择视频并等待转换组件加载完成');
    const valid=selected.filter(item=>!item.error);
    if(!valid.length)return toast('没有可读取的视频');
    const start=Math.max(0,Number($('gifStart').value)||0),durationValue=Number($('gifDuration').value),width=Math.min(640,Math.max(120,Number($('gifWidth').value)||360));
    if(!Number.isFinite(durationValue)||durationValue<0.01)return toast('请输入有效的时长');
    const duration=Math.min(durationLimit,10,durationValue);$('gifDuration').value=String(duration);
    if(compressGif)clampTargetSize();
    const targetText=compressGif?$('gifTargetMb').value.trim():'',targetMb=Number(targetText);
    if(compressGif&&(!sourceBytes||!targetText||!Number.isFinite(targetMb)||targetMb<0.0001))return toast('请输入有效的目标大小');
    const targetBytes=targetText?(targetMb===sourceSizeMb?sourceBytes:Math.max(1,Math.min(sourceBytes,Math.floor(targetMb*1024*1024)))):null;
    const failures=new Map();
    selected.forEach(item=>{if(item.error)failures.set(item.index,item.error);else if(start>=item.duration)failures.set(item.index,'开始时间超出视频时长');});
    let active=valid.filter(item=>!failures.has(item.index));
    if(!active.length)return toast('开始时间超出所有可读取视频的时长');
    assignNames(selected);clearResults();setBusy(true);$('gifStatus').textContent='正在准备转换…';
    let workerUrl=null;
    try{
      workerUrl=URL.createObjectURL(new Blob([window.flGifWorkerSource],{type:'text/javascript'}));
      let best=null,outputWidth=width,step=0.12;
      for(let attempt=1;attempt<=6;attempt++){
        const current=[];let retryFailed=false;
        for(let index=0;index<active.length;index++){
          const item=active[index];let opened=null;
          batchPrefix=selected.length>1?`视频 ${index+1}/${active.length}：`:'';
          try{
            opened=await loadVideo(item.file,true);
            const end=Math.min(opened.duration,start+duration);
            const blob=await encodeGif(opened.video,start,end,outputWidth,step,workerUrl,attempt);
            current.push({index:item.index,name:item.name,blob});
          }catch(error){
            if(attempt===1)failures.set(item.index,error.message||'转换失败');
            else{retryFailed=true;break;}
          }finally{if(opened)opened.close();}
        }
        if(retryFailed)break;
        if(attempt===1)active=active.filter(item=>!failures.has(item.index));
        if(!current.length)break;
        const largest=current.reduce((max,item)=>Math.max(max,item.blob.size),0);
        if(!best||largest<best.largest)best={items:current,largest};
        if(!targetBytes||largest<=targetBytes||attempt===6)break;
        const factor=Math.min(0.85,Math.max(0.45,Math.sqrt(targetBytes/largest)*0.9));
        const nextWidth=Math.max(64,Math.floor(outputWidth*factor));
        if(nextWidth===outputWidth&&step>=0.6)break;
        outputWidth=nextWidth;
        if(attempt>=2||nextWidth===64)step=Math.min(0.6,step*1.5);
      }
      batchPrefix='';
      if(!best){renderResults([],failures,targetBytes);$('gifStatus').textContent=selected.length===1?(failures.get(selected[0].index)||'转换失败'):'没有成功转换的视频，请检查文件。';return;}
      let zip=null,zipError=false;
      if(best.items.length>1){try{zip=await buildGifZip(best.items);}catch(error){zipError=true;}}
      results=best.items.map(item=>({...item,url:URL.createObjectURL(item.blob)}));
      renderResults(results,failures,targetBytes);
      const download=$('gifDownload');
      if(results.length===1){download.href=results[0].url;download.download=results[0].name;download.textContent='下载 GIF';download.hidden=false;}
      else if(zip){zipUrl=URL.createObjectURL(zip);download.href=zipUrl;download.download='GIF转换结果.zip';download.textContent='下载全部（ZIP）';download.hidden=false;}
      const unmet=targetBytes?results.filter(item=>item.blob.size>targetBytes).length:0,failed=selected.length-results.length;
      if(selected.length===1){const size=(results[0].blob.size/1024/1024).toFixed(2);$('gifStatus').textContent=unmet?`完成，文件大小 ${size} MB，未达到目标大小；可缩短时长或调高目标。`:`完成，文件大小 ${size} MB`;}
      else $('gifStatus').textContent=`完成：成功 ${results.length} 个${failed?`，跳过或失败 ${failed} 个`:''}${unmet?`，${unmet} 个未达到目标大小`:''}${zipError?'；打包失败，请逐个下载':''}。`;
    }catch(error){$('gifStatus').textContent='转换失败：'+error.message;}
    finally{batchPrefix='';if(workerUrl)URL.revokeObjectURL(workerUrl);setBusy(false);}
  });
})();
