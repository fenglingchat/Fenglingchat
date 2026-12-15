/* 亲戚称呼计算器：基于 relationship.js 中文亲属称谓算法。原库 MIT 许可，见 relationship-LICENSE.txt。 */
window.flRegisterToolPage("pagerelativePage", `
<div class="tool-page fl-relative-calc" id="pagerelativePage">
  <div class="tool-header"><button class="back-btn" onclick="goHome()"><span>←</span> 返回首页</button></div>
  <div class="breadcrumb"></div>
  <div class="common-block fl-rel-wrap">
    <h3>👨‍👩‍👧 亲戚称呼计算器</h3>
    <p class="fl-rel-intro">设置自己的性别，输入关系链或亲属称呼，查询称呼与关系。</p>
    <section class="fl-rel-panel">
      <fieldset class="fl-rel-option-row">
        <legend>计算类型</legend>
        <label><input type="radio" name="flRelType" value="call" checked> 找称呼</label>
        <label><input type="radio" name="flRelType" value="chain"> 找关系</label>
      </fieldset>
      <fieldset class="fl-rel-option-row">
        <legend>我的性别</legend>
        <label><input type="radio" name="flRelSex" value="1" checked> 男</label>
        <label><input type="radio" name="flRelSex" value="0"> 女</label>
      </fieldset>
      <fieldset class="fl-rel-option-row" id="flRelDirectionRow">
        <legend>称呼方式</legend>
        <label><input type="radio" name="flRelReverse" value="false" checked> 我称呼对方</label>
        <label><input type="radio" name="flRelReverse" value="true"> 对方称呼我</label>
      </fieldset>
      <label class="fl-rel-label" for="relInput" id="flRelInputLabel">关系链</label>
      <textarea id="relInput" class="fl-rel-input" rows="3" placeholder="例如：爸爸的哥哥"></textarea>
      <p class="fl-rel-hint" id="flRelHint">输入关系链，或使用下方按钮逐步添加。关系之间用“的”连接。</p>
      <div class="fl-rel-quick" id="flRelQuick" aria-label="快速添加关系">
        <button type="button" class="common-btn" data-rel-token="爸爸">爸爸</button>
        <button type="button" class="common-btn" data-rel-token="妈妈">妈妈</button>
        <button type="button" class="common-btn" data-rel-token="哥哥">哥哥</button>
        <button type="button" class="common-btn" data-rel-token="弟弟">弟弟</button>
        <button type="button" class="common-btn" data-rel-token="姐姐">姐姐</button>
        <button type="button" class="common-btn" data-rel-token="妹妹">妹妹</button>
        <button type="button" class="common-btn" data-rel-token="儿子">儿子</button>
        <button type="button" class="common-btn" data-rel-token="女儿">女儿</button>
        <button type="button" class="common-btn" data-rel-token="妻子">妻子</button>
        <button type="button" class="common-btn" data-rel-token="丈夫">丈夫</button>
      </div>
      <div class="fl-rel-actions">
        <button type="button" class="common-btn" id="relUndo">↩️ 撤销一步</button>
        <button type="button" class="common-btn" id="relClear">🗑️ 清空</button>
        <button type="button" class="common-btn fl-rel-calculate" id="relCalculate">计算</button>
      </div>
    </section>
    <section class="fl-rel-result-card" aria-live="polite">
      <div class="fl-rel-result-label" id="flRelResultLabel">计算结果</div>
      <div class="fl-rel-result" id="relResult" data-state="empty">输入关系后显示结果</div>
      <div class="fl-rel-result-note" id="flRelResultNote">不同地区称谓可能不同；存在多种关系时会列出多个结果。</div>
    </section>
  </div>
</div>`);

(function(){
  'use strict';
  const input=document.getElementById('relInput');
  const result=document.getElementById('relResult');
  const resultLabel=document.getElementById('flRelResultLabel');
  const resultNote=document.getElementById('flRelResultNote');
  const inputLabel=document.getElementById('flRelInputLabel');
  const hint=document.getElementById('flRelHint');
  const quick=document.getElementById('flRelQuick');
  const direction=document.getElementById('flRelDirectionRow');
  function selected(name){return document.querySelector('input[name="'+name+'"]:checked')?.value;}
  function setResult(message,state){result.textContent=message;result.dataset.state=state||'empty';}
  function updateMode(){
    const chainMode=selected('flRelType')==='chain';
    inputLabel.textContent=chainMode?'亲属称呼':'关系链';
    input.placeholder=chainMode?'例如：舅舅、外婆的哥哥':'例如：爸爸的哥哥';
    hint.textContent=chainMode?'输入亲属称呼，查询可能对应的关系链；可用“的”描述复合称谓。':'输入关系链，或使用下方按钮逐步添加。关系之间用“的”连接。';
    quick.hidden=chainMode;
    direction.hidden=chainMode;
    resultLabel.textContent=chainMode?'可能的关系':'称呼结果';
    resultNote.textContent=chainMode?'同一称谓可能对应多种关系，结果会列出算法识别到的关系链。':'不同地区称谓可能不同；存在多种关系时会列出多个结果。';
    calculate();
  }
  function calculate(){
    const text=input.value.trim();
    if(!text){setResult('输入关系后显示结果','empty');return;}
    if(typeof window.relationship!=='function'){setResult('称呼算法加载失败，请刷新页面后重试。','error');return;}
    const chainMode=selected('flRelType')==='chain';
    const sex=Number(selected('flRelSex')||1);
    const reverse=!chainMode&&selected('flRelReverse')==='true';
    try{
      const values=window.relationship({text,sex,type:chainMode?'chain':'default',reverse});
      const answers=(Array.isArray(values)?values:[values]).filter(value=>typeof value==='string'&&value.trim());
      if(!answers.length){setResult(chainMode?'没有找到匹配的关系链，请检查称呼写法。':'没有找到匹配称呼，请检查关系链或尝试更常见的称谓。','error');return;}
      setResult(answers.join(' / '),'success');
    }catch(error){
      console.error('亲戚称呼计算失败',error);
      setResult('暂时无法识别这组关系，请检查输入后重试。','error');
    }
  }
  function addRelation(token){
    const current=input.value.trim().replace(/的+$/,'');
    input.value=current?(current+'的'+token):token;
    input.focus();calculate();
  }
  document.querySelectorAll('[name="flRelType"],[name="flRelSex"],[name="flRelReverse"]').forEach(control=>control.addEventListener('change',updateMode));
  input.addEventListener('input',calculate);
  document.getElementById('relCalculate').addEventListener('click',calculate);
  document.getElementById('relClear').addEventListener('click',()=>{input.value='';calculate();input.focus();});
  document.getElementById('relUndo').addEventListener('click',()=>{const parts=input.value.trim().split('的');parts.pop();input.value=parts.filter(Boolean).join('的');calculate();input.focus();});
  quick.addEventListener('click',event=>{const button=event.target.closest('[data-rel-token]');if(button)addRelation(button.dataset.relToken);});
  updateMode();
})();
