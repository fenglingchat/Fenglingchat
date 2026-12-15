/* 图片仅在浏览器中处理。 */
window.flRegisterToolPage('pageImageTool', `
<div class="tool-page fl-image-tool" id="pageImageTool">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div><div class="breadcrumb"></div>
  <div class="common-block fl-img-wrap"><h3>🖼️ 图片处理</h3><p class="fl-img-intro">压缩图片、转换格式、调整尺寸，支持批量处理。</p>
    <section class="fl-img-panel"><h4>选择图片</h4><label class="fl-img-drop" for="flImgFiles" id="flImgDrop">＋ 点击选择图片，或拖动图片到这里<input id="flImgFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label><p class="fl-img-hint">支持 JPG、PNG、WebP；图片只在当前浏览器处理。</p><button class="common-btn" id="flImgClear" type="button">清空图片</button><div id="flImgList" class="fl-img-list"></div></section>
    <section class="fl-img-panel"><h4>处理设置</h4><div class="fl-img-grid"><label>输出格式<select id="flImgFormat"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label><label>图片质量 <span id="flImgQualityValue">85%</span><input id="flImgQuality" type="range" min="10" max="100" value="85"></label><label>最大宽度（像素）<input id="flImgWidth" type="number" min="1" max="10000" placeholder="留空保持原尺寸"></label><label>最大高度（像素）<input id="flImgHeight" type="number" min="1" max="10000" placeholder="留空保持原尺寸"></label><label>居中裁剪<select id="flImgCrop"><option value="0">不裁剪</option><option value="1">正方形 1:1</option><option value="1.3333333333">横向 4:3</option><option value="1.7777777778">横向 16:9</option><option value="0.75">竖向 3:4</option></select></label><label>旋转<select id="flImgRotate"><option value="0">不旋转</option><option value="90">顺时针 90°</option><option value="180">旋转 180°</option><option value="270">逆时针 90°</option></select></label></div><p class="fl-img-hint">先居中裁剪、再旋转，最后等比例缩小，不会放大原图。PNG 为无损格式，质量设置仅适用于 JPG / WebP。透明图片转 JPG 时背景为白色。</p><button class="common-btn fl-img-primary" id="flImgProcess" type="button">开始处理</button><div id="flImgStatus" class="fl-img-hint" role="status" aria-live="polite"></div></section>
    <section class="fl-img-panel"><h4>处理结果</h4><div id="flImgResults" class="fl-img-results">处理后在这里预览和下载。</div><button class="common-btn fl-img-primary" id="flImgZip" type="button" hidden>打包下载 ZIP</button><p class="fl-img-hint">导出的是新文件，不会修改原图；浏览器重新编码后文件可能变大，且不会保留原图元数据。</p></section>
  </div>
</div>`);
(function(){
  'use strict';
  const $=id=>document.getElementById(id), input=$('flImgFiles'), drop=$('flImgDrop'), list=$('flImgList'), results=$('flImgResults'), status=$('flImgStatus'), processButton=$('flImgProcess'), clear=$('flImgClear'), zipButton=$('flImgZip'), format=$('flImgFormat'), quality=$('flImgQuality'), width=$('flImgWidth'), height=$('flImgHeight');
  let files=[], output=[], busy=false;
  const bytes=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
  function release(){output.forEach(x=>URL.revokeObjectURL(x.url));output=[];zipButton.hidden=true;results.textContent='处理后在这里预览和下载。';}
  function controls(on){busy=on;[input,clear,processButton,zipButton,format,quality,width,height,$('flImgCrop'),$('flImgRotate')].forEach(el=>el.disabled=on);}
  function render(){list.replaceChildren();files.forEach((f,i)=>{const row=document.createElement('div'); row.className='fl-img-file';const name=document.createElement('span');name.textContent=f.name+' · '+bytes(f.size);const del=document.createElement('button');del.type='button';del.textContent='移除';del.disabled=busy;del.addEventListener('click',()=>{files.splice(i,1);release();render();});row.append(name,del);list.append(row);});}
  function add(incoming){if(busy)return;const arr=Array.from(incoming), valid=arr.filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type));files.push(...valid);release();render();status.textContent=valid.length<arr.length?'部分文件格式不支持，已跳过。':'已选择 '+files.length+' 张图片。';}
  input.addEventListener('change',()=>{add(input.files);input.value='';});clear.addEventListener('click',()=>{files=[];release();render();status.textContent='已清空。';});
  ['dragenter','dragover'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.add('is-drag');}));['dragleave','drop'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.remove('is-drag');}));drop.addEventListener('drop',ev=>add(ev.dataTransfer.files));
  quality.addEventListener('input',()=>{$('flImgQualityValue').textContent=quality.value+'%';});
  function load(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file), img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('无法读取图片'));};img.src=url;});}
  function encode(canvas,type,q){return new Promise((resolve,reject)=>canvas.toBlob(blob=>{if(!blob||blob.type!==type)reject(new Error('浏览器不支持该输出格式或图片过大'));else resolve(blob);},type,q));}
  processButton.addEventListener('click',async()=>{if(busy)return;if(!files.length){status.textContent='请先选择图片。';return;}const w=width.value?Number(width.value):Infinity,h=height.value?Number(height.value):Infinity;if((w!==Infinity&&(!Number.isInteger(w)||w<1||w>10000))||(h!==Infinity&&(!Number.isInteger(h)||h<1||h>10000))){status.textContent='请输入 1 到 10000 之间的整数尺寸。';return;}
    release();results.replaceChildren();controls(true);render();let failed=0;const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[format.value];
    for(let i=0;i<files.length;i++){const file=files[i];status.textContent='正在处理 '+(i+1)+' / '+files.length+'…';try{const img=await load(file),ratio=Number($('flImgCrop').value),angle=Number($('flImgRotate').value);let sw=img.naturalWidth,sh=img.naturalHeight;if(ratio){if(sw/sh>ratio)sw=sh*ratio;else sh=sw/ratio;}const sx=(img.naturalWidth-sw)/2,sy=(img.naturalHeight-sh)/2,rotated=angle===90||angle===270,rw=rotated?sh:sw,rh=rotated?sw:sh,scale=Math.min(1,w/rw,h/rh),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(rw*scale));canvas.height=Math.max(1,Math.round(rh*scale));if(canvas.width*canvas.height>40000000)throw new Error('图片尺寸过大，请设置较小的最大尺寸');const ctx=canvas.getContext('2d');if(!ctx)throw new Error('无法创建画布');if(format.value==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle*Math.PI/180);const dw=rotated?canvas.height:canvas.width,dh=rotated?canvas.width:canvas.height;ctx.drawImage(img,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);const blob=await encode(canvas,format.value,Number(quality.value)/100),name=(file.name.replace(/\.[^.]+$/,'')||'图片')+'_'+(i+1)+'.'+ext;output.push({file:blob,newPath:name,url:URL.createObjectURL(blob),original:file.size,w:canvas.width,h:canvas.height});canvas.width=canvas.height=1;}catch(e){failed++;const p=document.createElement('p');p.textContent=file.name+'：'+e.message;if(output.length===0&&failed===1)results.replaceChildren();results.append(p);}}
    if(output.length){output.forEach(x=>{const row=document.createElement('div');row.className='fl-img-result';const img=document.createElement('img');img.src=x.url;img.alt='处理后的图片预览';const info=document.createElement('span');info.textContent=x.newPath+' · '+x.w+' × '+x.h+' · '+bytes(x.original)+' → '+bytes(x.file.size);const a=document.createElement('a');a.className='common-btn';a.href=x.url;a.download=x.newPath;a.textContent='下载';row.append(img,info,a);results.append(row);});zipButton.hidden=output.length<2;}status.textContent='处理完成：成功 '+output.length+' 张'+(failed?'，'+failed+' 张失败':'')+'。';controls(false);render();
  });
  const encoder=new TextEncoder();
  const crcTable=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}return table;})();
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
      status.textContent=`正在打包 ${index+1}/${exportRows.length}…`;
    }
    const centralSize=centralParts.reduce((size,part)=>size+part.length,0);
    if(offset+centralSize+22>0xffffffff)throw new Error('ZIP 总大小超过标准支持范围（4 GB）。');
    const end=new Uint8Array(22);const endView=new DataView(end.buffer);put32(endView,0,0x06054b50);put16(endView,4,0);put16(endView,6,0);put16(endView,8,exportRows.length);put16(endView,10,exportRows.length);put32(endView,12,centralSize);put32(endView,16,offset);put16(endView,20,0);
    return new Blob([...localParts,...centralParts,end],{type:'application/zip'});
  }

  zipButton.addEventListener('click',async()=>{if(busy||!output.length)return;controls(true);render();try{const blob=await buildZip(output),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='图片处理结果.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='ZIP 已准备完成。';}catch(e){status.textContent='打包失败：'+e.message;}finally{controls(false);render();}});
})();
