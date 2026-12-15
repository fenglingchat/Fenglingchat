(function(){
  const types = {
    contact: { title:'联系人二维码', fields:[['name','姓名','text',true],['phone','电话','tel',false],['email','邮箱','email',false],['org','组织（选填）','text',false]] },
    sms: { title:'短信二维码', fields:[['phone','收件号码','tel',true],['message','短信内容','textarea',false]] },
    phone: { title:'拨号二维码', fields:[['phone','电话号码','tel',true]] },
    email: { title:'邮件二维码', fields:[['address','收件邮箱','email',true],['subject','邮件主题','text',false],['body','邮件正文','textarea',false]] },
    location: { title:'位置二维码', fields:[['location','位置地址或地图链接','text',true]] },
    calendar: { title:'日程二维码', fields:[['title','日程名称','text',true],['start','开始时间','datetime-local',true],['end','结束时间','datetime-local',true],['location','地点（选填）','text',false],['description','备注（选填）','textarea',false]] },
    social: { title:'社交账号二维码', fields:[['platform','平台名称（选填）','text',false],['url','个人主页链接','url',true]] }
  };
  window.flRegisterToolPage('pageQuickQr', `<section class="tool-page fl-quick-qr" id="pageQuickQr" style="display:none">
    <div class="tool-header"><button class="back-btn" type="button" onclick="backFromTool()">← 返回二维码页</button></div>
    <div class="breadcrumb"></div>
    <div class="common-block"><h3>🔗 快捷二维码</h3>
      <div class="fl-quick-qr__panel">
        <div id="quickQrFields"></div>
        <div id="quickQrPreview" class="fl-quick-qr__preview">填写信息后生成二维码</div>
        <button type="button" class="common-btn" id="quickQrDownload">下载二维码</button>
        <p class="fl-quick-qr__hint">扫码应用对联系人、日程和位置格式的支持可能不同；位置可填写地图链接以获得更稳定的打开效果。</p>
      </div>
    </div>
  </section>`);

  const heading = document.querySelector('#pageQuickQr .common-block > h3');
  const typeIcons = {contact:'👤',sms:'💬',phone:'📞',email:'✉️',location:'📍',calendar:'📅',social:'🔗'};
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
    preview.replaceChildren(document.createTextNode('填写信息后生成二维码'));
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
    if(selectedType==='social'){const url=value('url');return /^https?:\/\//i.test(url)?url:'';}
    return '';
  }
  function makeQr(){
    if(!preview)return;
    const data=makeValue();
    if(!data){preview.classList.remove('has-qr');preview.textContent='填写必填信息后生成二维码';return;}
    if(!window.QRCode){preview.textContent='二维码组件加载失败，请返回重试';return;}
    preview.replaceChildren();
    try{new QRCode(preview,{text:data,width:240,height:240,correctLevel:QRCode.CorrectLevel.M});preview.classList.add('has-qr');}
    catch(error){preview.classList.remove('has-qr');preview.textContent='内容过长，暂时无法生成二维码';}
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


