// 网络测速
(function(){
  window.flRegisterToolPage('flPage-netSpeed', `<section class="tool-page fl-new-tool" id="flPage-netSpeed" style="display:none">
    <div class="tool-header"><button class="back-btn" onclick="goHome()">← 返回首页</button></div>
    <div class="breadcrumb"><a onclick="goHome()">首页</a><span class="sep">/</span><span class="current">网络测速</span></div>
    <div class="common-block"><h3>🚀 网络测速</h3><div class="fl-new-form">
      <p>测速会从 Cloudflare 下载约 10 MB 测试数据，请确保网络允许访问该服务。</p><button class="common-btn" id="speedStart">开始测速</button>
      <div id="speedResult" class="fl-new-result">— Mbps</div><div id="speedStatus" class="fl-new-note">测速结果受服务器线路、网络波动和设备影响。</div>
    </div></div>
  </section>`);
  const $=id=>document.getElementById(id);
  $('speedStart').addEventListener('click',async()=>{
    const button=$('speedStart');button.disabled=true;$('speedStatus').textContent='测速中…';
    try{
      const bytes=10*1024*1024,url='https://speed.cloudflare.com/__down?bytes='+bytes+'&t='+Date.now(),start=performance.now(),response=await fetch(url,{cache:'no-store'});
      if(!response.ok)throw Error('测速服务器返回 '+response.status);
      const data=await response.arrayBuffer(),seconds=(performance.now()-start)/1000,mbps=data.byteLength*8/seconds/1e6;
      $('speedResult').textContent=mbps.toFixed(2)+' Mbps';$('speedStatus').textContent=`已下载 ${(data.byteLength/1024/1024).toFixed(1)} MB，用时 ${seconds.toFixed(2)} 秒。`;
    }catch(error){$('speedStatus').textContent='测速失败：'+error.message+'。请检查网络或跨域限制。';}
    finally{button.disabled=false;}
  });
})();
