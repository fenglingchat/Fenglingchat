/* 2FA / TOTP 验证器：临时模式不保存；本地账户仅写入当前浏览器的 localStorage。 */
window.flRegisterToolPage('pageTotp', `
<div class="tool-page fl-totp-page" id="pageTotp">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div>
  <div class="breadcrumb"></div>
  <div class="common-block fl-totp-block">
    <h3>🛡️ 双重验证器（2FA）</h3>

    <section class="fl-totp-panel fl-totp-temporary" aria-labelledby="flTotpTempTitle">
      <div class="fl-totp-panel-heading"><div><span class="fl-totp-kicker">TEMPORARY</span><h4 id="flTotpTempTitle">临时验证码</h4><p>输入后立即计算，不会保存密钥或历史记录。</p></div><span class="fl-totp-panel-mark" aria-hidden="true">⌁</span></div>
      <input id="flTotpLiveInput" class="fl-totp-single-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="输入 Base32 密钥或 otpauth:// 地址，即时生成">
      <div class="fl-totp-code-box">
        <span class="fl-totp-code-caption">当前验证码</span>
        <div class="fl-totp-temporary-result"><output id="flTotpLiveCode" class="fl-totp-code">— — — — — —</output><button id="flTotpLiveCopy" class="fl-totp-copy" type="button" disabled>复制</button></div>
        <div class="fl-totp-countdown-row"><span id="flTotpLiveMessage">等待输入密钥</span><div class="fl-totp-countdown-ring" id="flTotpLiveRing"><span id="flTotpLiveCountdown">30s</span></div></div>
      </div>
      <div class="fl-totp-status" id="flTotpLiveStatus" role="status" aria-live="polite"></div>
    </section>

    <section class="fl-totp-panel fl-totp-local" aria-labelledby="flTotpLocalTitle">
      <div class="fl-totp-panel-heading"><div><span class="fl-totp-kicker">ON THIS DEVICE</span><h4 id="flTotpLocalTitle">本地保存的账户</h4><p id="flTotpSavedSummary">添加后会保存在当前浏览器，刷新后仍可使用。</p></div><span class="fl-totp-panel-mark" aria-hidden="true">▤</span></div>
      <div class="fl-totp-save-form">
        <input id="flTotpSavedLabel" type="text" maxlength="100" autocomplete="off" aria-label="账户名称（可选）" placeholder="账户名称（可选）">
        <label>Base32 密钥或 otpauth 地址<input id="flTotpSavedSecret" type="password" maxlength="1024" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="输入密钥或粘贴 otpauth:// 地址"></label>
        <button class="common-btn fl-totp-save-button" type="button" onclick="flTotpSaveAccount()">保存到本地</button>
      </div>
      <div class="fl-totp-status" id="flTotpSavedStatus" role="status" aria-live="polite"></div>
      <div class="fl-totp-saved-head"><h5>已记住的账户</h5><button class="common-btn fl-totp-clear-all" id="flTotpClearAll" type="button" onclick="flTotpClearSaved()" hidden>清空本地账户</button></div>
      <div class="fl-totp-list" id="flTotpSavedList"><div class="fl-totp-empty"><strong>还没有本地账户</strong><p>添加账户后会保存在这个浏览器中</p></div></div>
      <p class="fl-totp-local-note"><strong>仅保存在此浏览器（未加密）</strong> · 不会上传。清除浏览器站点数据会删除这些记录；请勿在公用设备保存重要账户。</p>
    </section>
  </div>
</div>`);

(function(){
  'use strict';
  const STORAGE_KEY='fl.totp.savedAccounts.v1';
  let temporary=null;
  let savedAccounts=[];
  let timer=null;
  let sequence=0;
  let tempBusy=false;
  function el(id){return document.getElementById(id);}
  function setStatus(id,message,kind){const node=el(id);if(node){node.textContent=message||'';node.dataset.kind=kind||'';}}
  function decodeBase32(secret){
    const text=String(secret||'').toUpperCase().replace(/[\s=-]/g,'');
    if(!text||!/^[A-Z2-7]+$/.test(text))throw new Error('密钥格式不正确，请检查 Base32 字符。');
    let bits='';
    for(const char of text)bits+=('ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(char)).toString(2).padStart(5,'0');
    const bytes=[];for(let i=0;i+8<=bits.length;i+=8)bytes.push(parseInt(bits.slice(i,i+8),2));
    if(!bytes.length)throw new Error('密钥长度不足。');
    return new Uint8Array(bytes);
  }
  function safeDecode(text){try{return decodeURIComponent(text.replace(/\+/g,'%20'));}catch(error){return text;}}
  function parseUri(value){
    let uri;try{uri=new URL(String(value||'').trim());}catch(error){throw new Error('地址格式不正确。');}
    if(uri.protocol!=='otpauth:'||uri.hostname.toLowerCase()!=='totp')throw new Error('只支持 TOTP 格式的 otpauth:// 地址。');
    const secret=uri.searchParams.get('secret')||'';if(!secret)throw new Error('地址中没有找到密钥。');
    const label=safeDecode(uri.pathname.replace(/^\//,''));const split=label.indexOf(':');
    const issuer=uri.searchParams.get('issuer')||(split>=0?label.slice(0,split):'');
    const account=split>=0?label.slice(split+1):label;
    const algorithm=(uri.searchParams.get('algorithm')||'SHA1').toUpperCase().replace('-','');
    const digits=Number(uri.searchParams.get('digits')||6);const period=Number(uri.searchParams.get('period')||30);
    if(!['SHA1','SHA256','SHA512'].includes(algorithm))throw new Error('这个地址使用了不支持的算法。');
    if(![6,8].includes(digits))throw new Error('验证码位数只支持 6 位或 8 位。');
    if(!Number.isInteger(period)||period<5||period>300)throw new Error('验证码更新间隔不受支持。');
    decodeBase32(secret);return{secret,issuer,account,algorithm,digits,period};
  }
  function parseInput(value){
    const raw=String(value||'').trim();if(!raw)throw new Error('请输入密钥或 otpauth 地址。');
    if(/^otpauth:/i.test(raw))return parseUri(raw);
    decodeBase32(raw);return{secret:raw,issuer:'',account:'',algorithm:'SHA1',digits:6,period:30};
  }
  async function totp(entry,counter){
    if(!crypto.subtle)throw new Error('当前浏览器不支持安全加密接口。');
    const key=await crypto.subtle.importKey('raw',decodeBase32(entry.secret),{name:'HMAC',hash:{name:'SHA-'+entry.algorithm.slice(3)}},false,['sign']);
    const message=new Uint8Array(8);let value=BigInt(counter);
    for(let i=7;i>=0;i--){message[i]=Number(value&255n);value>>=8n;}
    const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,message));const offset=mac[mac.length-1]&15;
    const binary=((mac[offset]&127)<<24)|((mac[offset+1]&255)<<16)|((mac[offset+2]&255)<<8)|(mac[offset+3]&255);
    return String(binary%(10**entry.digits)).padStart(entry.digits,'0');
  }
  function displayCode(value){return value.length===8?value.slice(0,4)+' '+value.slice(4):value.slice(0,3)+' '+value.slice(3);}
  function ring(id,period,remaining){const node=el(id);if(node)node.style.setProperty('--fl-totp-angle',(360*Math.max(0,Math.min(1,remaining/period)))+'deg');}
  function liveMessage(text,kind){const node=el('flTotpLiveMessage');if(node)node.textContent=text;setStatus('flTotpLiveStatus',kind==='error'?text:'',kind);}
  function resetTemporary(message){temporary=null;tempBusy=false;el('flTotpLiveCode').textContent='— — — — — —';el('flTotpLiveCopy').disabled=true;el('flTotpLiveCountdown').textContent='30s';ring('flTotpLiveRing',30,30);liveMessage(message||'等待输入密钥');if(!savedAccounts.length&&timer){clearInterval(timer);timer=null;}}
  async function updateTemporary(now){
    const entry=temporary;if(!entry)return;
    const counter=Math.floor(now/entry.period);const remaining=entry.period-Math.floor(now%entry.period);
    el('flTotpLiveCountdown').textContent=remaining+'s';ring('flTotpLiveRing',entry.period,remaining);
    if(entry.counter!==counter&&!tempBusy){
      tempBusy=true;try{const code=await totp(entry,counter);if(temporary!==entry)return;entry.code=code;entry.counter=counter;el('flTotpLiveCode').textContent=displayCode(code);el('flTotpLiveCopy').disabled=false;liveMessage('验证码会按周期自动更新。');}
      catch(error){if(temporary===entry){resetTemporary(error.message||'验证码计算失败。');setStatus('flTotpLiveStatus',error.message||'验证码计算失败。','error');}}
      finally{tempBusy=false;}
    }
  }
  function updateSavedCard(account,now){
    const counter=Math.floor(now/account.period);const remaining=account.period-Math.floor(now%account.period);
    const card=el('flTotpSavedList').querySelector(`[data-account-id="${account.id}"]`);if(!card)return;
    card.querySelector('.fl-totp-code').textContent=account.code?displayCode(account.code):'••• •••';
    card.querySelector('.fl-totp-timer-label').textContent=account.error||remaining+' 秒后更新';
    card.querySelector('.fl-totp-progress-bar').style.transform=`scaleX(${remaining/account.period})`;
    if(account.counter!==counter&&!account.busy){
      account.busy=true;totp(account,counter).then(function(code){account.code=code;account.counter=counter;account.error='';if(card.isConnected)card.querySelector('.fl-totp-code').textContent=displayCode(code);})
        .catch(function(){account.error='计算失败';if(card.isConnected)card.querySelector('.fl-totp-timer-label').textContent=account.error;})
        .finally(function(){account.busy=false;});
    }
  }
  function tick(){const now=Date.now()/1000;if(temporary)updateTemporary(now);savedAccounts.forEach(function(item){updateSavedCard(item,now);});}
  function startTimer(){if(timer)return;tick();timer=window.setInterval(tick,1000);}
  function readSaved(){
    savedAccounts=[];
    try{
      const raw=localStorage.getItem(STORAGE_KEY);const rows=raw?JSON.parse(raw):[];
      if(Array.isArray(rows))savedAccounts=rows.filter(function(row){return row&&typeof row.secret==='string'&&row.secret&&typeof row.id==='string';}).map(function(row){
        const item={id:row.id,label:String(row.label||'已保存账户').slice(0,100),secret:row.secret,algorithm:row.algorithm||'SHA1',digits:Number(row.digits)||6,period:Number(row.period)||30,issuer:String(row.issuer||''),account:String(row.account||''),counter:null,code:'',error:''};
        if(!['SHA1','SHA256','SHA512'].includes(item.algorithm)||![6,8].includes(item.digits)||!Number.isInteger(item.period)||item.period<5||item.period>300)throw new Error('本地账户参数无效。');
        decodeBase32(item.secret);return item;
      });
    }catch(error){savedAccounts=[];setStatus('flTotpSavedStatus','无法读取本地账户数据。','error');}
  }
  function persistSaved(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(savedAccounts.map(function(item){return{id:item.id,label:item.label,secret:item.secret,algorithm:item.algorithm,digits:item.digits,period:item.period,issuer:item.issuer,account:item.account};})));return true;}catch(error){setStatus('flTotpSavedStatus','浏览器无法保存本地数据，请检查存储空间或隐私设置。','error');return false;}}
  function makeSavedCard(item){
    const card=document.createElement('article');card.className='fl-totp-entry';card.dataset.accountId=item.id;
    const identity=document.createElement('div');identity.className='fl-totp-identity';
    const title=document.createElement('strong');title.textContent=item.label;
    const subtitle=document.createElement('span');subtitle.textContent=item.issuer&&item.account?item.issuer+' · '+item.account:'TOTP · '+item.period+' 秒更新';identity.append(title,subtitle);
    const remove=document.createElement('button');remove.className='fl-totp-remove';remove.type='button';remove.textContent='删除';remove.addEventListener('click',function(){removeSaved(item.id);});
    const row=document.createElement('div');row.className='fl-totp-code-row';const code=document.createElement('output');code.className='fl-totp-code';code.textContent='••• •••';
    const copy=document.createElement('button');copy.className='fl-totp-copy';copy.type='button';copy.textContent='复制';copy.addEventListener('click',async function(){if(!item.code)return;const ok=await copyText(item.code);if(ok){copy.textContent='已复制';setTimeout(function(){if(copy.isConnected)copy.textContent='复制';},1200);}else setStatus('flTotpSavedStatus','复制失败，请手动选择验证码。','error');});row.append(code,copy);
    const footer=document.createElement('div');footer.className='fl-totp-entry-footer';const label=document.createElement('span');label.className='fl-totp-timer-label';label.textContent='等待验证码';const track=document.createElement('span');track.className='fl-totp-progress';const bar=document.createElement('span');bar.className='fl-totp-progress-bar';track.appendChild(bar);footer.append(label,track);
    card.append(identity,remove,row,footer);return card;
  }
  function renderSaved(){
    const list=el('flTotpSavedList');if(!list)return;list.replaceChildren();
    el('flTotpSavedSummary').textContent=savedAccounts.length?`${savedAccounts.length} 个账户保存在当前浏览器`:'添加后会保存在当前浏览器，刷新后仍可使用。';
    el('flTotpClearAll').hidden=!savedAccounts.length;
    if(!savedAccounts.length){const empty=document.createElement('div');empty.className='fl-totp-empty';const title=document.createElement('strong');title.textContent='还没有本地账户';const note=document.createElement('p');note.textContent='添加账户后会保存在这个浏览器中';empty.append(title,note);list.appendChild(empty);return;}
    savedAccounts.forEach(function(item){list.appendChild(makeSavedCard(item));});
  }
  function uniqueId(){return typeof crypto.randomUUID==='function'?crypto.randomUUID():'totp-'+Date.now()+'-'+(++sequence);}
  window.flTotpActivate=function(){readSaved();renderSaved();if(temporary)startTimer();if(savedAccounts.length)startTimer();};
  window.flTotpLiveInputChanged=function(){
    const value=el('flTotpLiveInput').value.trim();if(!value){resetTemporary('等待输入密钥');return;}
    try{temporary={...parseInput(value),counter:null,code:'',error:''};liveMessage('正在生成验证码…');startTimer();}
    catch(error){resetTemporary('');liveMessage(error.message||'密钥或地址格式不正确。','error');}
  };
  window.flTotpSaveAccount=function(){
    try{
      const parsed=parseInput(el('flTotpSavedSecret').value);const label=el('flTotpSavedLabel').value.trim()||[parsed.issuer,parsed.account].filter(Boolean).join(' · ')||'验证账户 '+(savedAccounts.length+1);
      const entry={...parsed,id:uniqueId(),label,counter:null,code:'',error:''};savedAccounts.push(entry);
      if(!persistSaved()){savedAccounts.pop();return;}
      el('flTotpSavedSecret').value='';el('flTotpSavedLabel').value='';setStatus('flTotpSavedStatus','已保存到当前浏览器。','success');renderSaved();startTimer();
    }catch(error){setStatus('flTotpSavedStatus',error.message||'无法保存账户。','error');}
  };
  function removeSaved(id){const index=savedAccounts.findIndex(function(item){return item.id===id;});if(index<0)return;const removed=savedAccounts.splice(index,1)[0];if(!persistSaved()){savedAccounts.splice(index,0,removed);return;}renderSaved();setStatus('flTotpSavedStatus','账户已从本地移除。','success');if(!savedAccounts.length&&!temporary&&timer){clearInterval(timer);timer=null;}}
  window.flTotpClearSaved=function(){if(!savedAccounts.length)return;const previous=savedAccounts.slice();savedAccounts=[];try{localStorage.removeItem(STORAGE_KEY);}catch(error){savedAccounts=previous;renderSaved();setStatus('flTotpSavedStatus','浏览器未允许清除本地数据。','error');return;}renderSaved();setStatus('flTotpSavedStatus','本地账户已清空。','success');if(!temporary&&timer){clearInterval(timer);timer=null;}};
  window.flTotpClearSession=function(){
    temporary=null;if(timer){clearInterval(timer);timer=null;}resetTemporary('等待输入密钥');el('flTotpLiveInput').value='';
    savedAccounts=[];renderSaved();el('flTotpSavedSecret').value='';el('flTotpSavedLabel').value='';
  };
  document.addEventListener('input',function(event){if(event.target&&event.target.id==='flTotpLiveInput')window.flTotpLiveInputChanged();});
  el('flTotpLiveCopy').addEventListener('click',async function(){if(!temporary||!temporary.code)return;const ok=await copyText(temporary.code);if(ok){this.textContent='已复制';setTimeout(()=>{if(this.isConnected)this.textContent='复制';},1200);}else setStatus('flTotpLiveStatus','复制失败，请手动选择验证码。','error');});
  window.addEventListener('pagehide',window.flTotpClearSession,{once:true});
})();
