// 屏幕录制
(function(){
  window.flRegisterToolPage('flPage-screenRecord', `<section class="tool-page fl-new-tool" id="flPage-screenRecord" style="display:none">
    <div class="tool-header"><button class="back-btn" onclick="goHome()">← 返回首页</button></div>
    <div class="breadcrumb"><a onclick="goHome()">首页</a><span class="sep">/</span><span class="current">屏幕录制</span></div>
    <div class="common-block"><h3>⏺️ 屏幕录制</h3><div class="fl-new-form">
      <p>点击开始后选择要共享的屏幕或窗口。浏览器会显示系统共享提示。</p><label>录制声音</label><select id="recordAudio" class="fl-new-input"><option value="true">包含系统音频（若浏览器支持）</option><option value="false">不包含系统音频</option></select>
      <button class="common-btn" id="recordStart">开始录制</button><button class="common-btn" id="recordStop" disabled>停止并保存</button>
      <div id="recordStatus" class="fl-new-note">准备就绪</div><video id="recordPreview" controls class="fl-new-video" hidden></video>
    </div></div>
  </section>`);
  const $=id=>document.getElementById(id);
  let stream=null,recorder=null,chunks=[];
  $('recordStart').addEventListener('click',async()=>{
    try{
      if(!navigator.mediaDevices?.getDisplayMedia)throw Error('当前浏览器不支持屏幕录制');
      stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:$('recordAudio').value==='true'});
      chunks=[];recorder=new MediaRecorder(stream);
      recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
      recorder.onstop=()=>{
        const blob=new Blob(chunks,{type:recorder.mimeType||'video/webm'}),url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='screen-recording.webm';a.click();$('recordPreview').src=url;$('recordPreview').hidden=false;
        $('recordStatus').textContent=`录制完成，已保存 ${(blob.size/1024/1024).toFixed(2)} MB。`;stream.getTracks().forEach(track=>track.stop());
      };
      stream.getVideoTracks()[0].addEventListener('ended',()=>{if(recorder?.state==='recording')recorder.stop();});
      recorder.start();$('recordStart').disabled=true;$('recordStop').disabled=false;$('recordStatus').textContent='正在录制…';
    }catch(error){$('recordStatus').textContent='无法开始录制：'+error.message;}
  });
  $('recordStop').addEventListener('click',()=>{
    if(recorder?.state==='recording'){recorder.stop();$('recordStart').disabled=false;$('recordStop').disabled=true;}
  });
})();
