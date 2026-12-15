// 麦克风与摄像头检测
(function(){
  window.flRegisterToolPage('flPage-deviceCheck', `<section class="tool-page fl-new-tool" id="flPage-deviceCheck" style="display:none">
    <div class="tool-header"><button class="back-btn" onclick="goHome()">← 返回首页</button></div>
    <div class="breadcrumb"><a onclick="goHome()">首页</a><span class="sep">/</span><span class="current">麦克风与摄像头检测</span></div>
    <div class="common-block"><h3>🎙️ 麦克风与摄像头检测</h3><div class="fl-new-form">
      <button class="common-btn" id="deviceStart">开始检测并授权</button><div id="deviceStatus" class="fl-new-note">需要浏览器授权；部分浏览器仅在 HTTPS 或 localhost 下支持。</div>
      <video id="deviceVideo" autoplay muted playsinline class="fl-new-video"></video><div>麦克风音量</div><meter id="micLevel" min="0" max="1" value="0" class="fl-new-meter"></meter>
      <button class="common-btn" id="deviceStop">停止检测</button>
    </div></div>
  </section>`);
  const $=id=>document.getElementById(id);
  let stream=null,audioCtx=null,analyser=null,levelTimer=null;
  $('deviceStart').addEventListener('click',async()=>{
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true});$('deviceVideo').srcObject=stream;
      audioCtx=new AudioContext();analyser=audioCtx.createAnalyser();audioCtx.createMediaStreamSource(stream).connect(analyser);
      const data=new Uint8Array(analyser.fftSize);clearInterval(levelTimer);
      levelTimer=setInterval(()=>{
        analyser.getByteTimeDomainData(data);let sum=0;
        for(const x of data){const n=(x-128)/128;sum+=n*n;}
        $('micLevel').value=Math.min(1,Math.sqrt(sum/data.length)*4);
      },100);
      $('deviceStatus').textContent='摄像头与麦克风已连接。请确认画面和音量条有响应。';
    }catch(error){$('deviceStatus').textContent='无法访问设备：'+error.message+'。请检查权限，并使用 HTTPS 或 localhost。';}
  });
  $('deviceStop').addEventListener('click',()=>{
    if(stream)stream.getTracks().forEach(track=>track.stop());stream=null;clearInterval(levelTimer);
    if(audioCtx)audioCtx.close();$('deviceVideo').srcObject=null;$('micLevel').value=0;$('deviceStatus').textContent='检测已停止。';
  });
})();
