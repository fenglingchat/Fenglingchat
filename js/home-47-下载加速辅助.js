/* 本地下载辅助：将直链交给浏览器处理，不代理或保存下载内容。 */
window.flRegisterToolPage('pageDownloadAssist', `
<div class="tool-page fl-download-assist" id="pageDownloadAssist">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div>
  <div class="breadcrumb"></div>
  <div class="common-block fl-da-wrap">
    <h3>⬇️ 下载加速辅助</h3>
    <section class="fl-da-panel">
      <div class="fl-da-heading"><span class="fl-da-icon" aria-hidden="true">↗</span><div><h4>添加下载直链</h4><p>粘贴可直接下载文件的 HTTP 或 HTTPS 链接。</p></div></div>
      <label class="fl-da-url-label" for="flDaUrl">下载链接</label>
      <input id="flDaUrl" class="fl-da-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="请输入文本">
      <div class="fl-da-controls">
        <button class="common-btn fl-da-open" id="flDaDownload" type="button" onclick="flDaDownload()" disabled>下载</button>
      </div>
      <div class="fl-da-status" id="flDaStatus" role="status" aria-live="polite"></div>
    </section>

    <aside class="fl-da-note"><strong>下载说明</strong><span>链接会交给浏览器直接处理，页面不会中转或保存下载内容。实际下载速度取决于你的网络和文件源站；请只下载你有权获取的文件。</span></aside>
  </div>
</div>`);

(function(){
  'use strict';
  const urlInput=document.getElementById('flDaUrl');
  const status=document.getElementById('flDaStatus');
  let validUrl='';
  function setStatus(message,kind){status.textContent=message||'';status.dataset.kind=kind||'';}
  function parseDownloadUrl(value){
    const raw=String(value||'').trim();if(!raw)return'';
    let parsed;try{parsed=new URL(raw);}catch(error){throw new Error('请输入完整的 http:// 或 https:// 下载链接。');}
    if(parsed.protocol!=='http:'&&parsed.protocol!=='https:')throw new Error('只支持 http:// 或 https:// 链接。');
    return parsed.href;
  }
  window.flDaRefresh=function(){
    const download=document.getElementById('flDaDownload');
    try{
      validUrl=parseDownloadUrl(urlInput.value);
      const ready=!!validUrl;download.disabled=!ready;
      setStatus(ready?'链接已就绪，可以开始下载。':'','');
    }catch(error){validUrl='';download.disabled=true;setStatus(error.message,'error');}
  };
  window.flDaDownload=function(){if(!validUrl)return;const link=document.createElement('a');link.href=validUrl;link.download='';link.target='_blank';link.rel='noopener noreferrer';document.body.appendChild(link);link.click();link.remove();};
  urlInput.addEventListener('input',window.flDaRefresh);
  urlInput.addEventListener('keydown',function(event){if(event.key==='Enter'&&!document.getElementById('flDaDownload').disabled)window.flDaDownload();});
})();
