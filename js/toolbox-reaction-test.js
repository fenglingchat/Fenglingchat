/* 百宝箱：五次视觉反应测试。 */
(function(){
  'use strict';
  if(document.getElementById('pageReactionTest'))return;
  const style=document.createElement('style');style.textContent=`
    .fl-reaction-wrap{max-width:720px;margin:0 auto;padding:0 16px 48px;box-sizing:border-box}
    .fl-reaction-head h3{margin:8px 0 8px;color:var(--text-main)}
    .fl-reaction-head p,.fl-reaction-hint{color:var(--text-secondary);font-size:14px;line-height:1.7}
    .fl-reaction-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}
    .fl-reaction-stat{padding:13px 8px;text-align:center;border:1px solid var(--border-color,rgba(99,102,241,.15));border-radius:16px;background:var(--bg-card,rgba(255,255,255,.7))}
    .fl-reaction-stat span{display:block;color:var(--text-secondary);font-size:12px}.fl-reaction-stat strong{display:block;margin-top:5px;font-size:clamp(16px,4vw,22px);color:var(--text-main)}
    .fl-reaction-pad{width:100%;min-height:250px;padding:30px 16px;border:0;border-radius:24px;background:linear-gradient(145deg,#7779ea,#a282ee);box-shadow:0 12px 32px rgba(100,100,200,.18);color:#fff;font:inherit;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transition:background .1s ease,box-shadow .2s ease}
    #pageReactionTest #reactionPad{background-image:linear-gradient(145deg,#7779ea,#a282ee)!important;background-color:#7779ea!important;color:#fff!important;border:0!important;border-radius:24px!important;box-shadow:0 12px 32px rgba(100,100,200,.18)!important;transition:none!important}
    #pageReactionTest #reactionPad:active{transform:none!important;scale:1!important;-webkit-tap-highlight-color:transparent}
    #pageReactionTest #reactionPad[data-state="waiting"]{background-image:linear-gradient(145deg,#e67b80,#ec9892)!important;background-color:#e67b80!important}
    #pageReactionTest #reactionPad[data-state="ready"]{background-image:linear-gradient(145deg,#15956a,#42bd8d)!important;background-color:#15956a!important}
    #pageReactionTest #reactionPad[data-state="early"]{background-image:linear-gradient(145deg,#536eb2,#728ac4)!important;background-color:#536eb2!important}
    #pageReactionTest #reactionPad .fl-reaction-icon{color:inherit!important}
    .fl-reaction-pad[data-state="waiting"]{background:linear-gradient(145deg,#e67b80,#ec9892)}
    .fl-reaction-pad[data-state="ready"]{background:linear-gradient(145deg,#27b989,#57cc9d)}
    .fl-reaction-pad[data-state="early"]{background:linear-gradient(145deg,#536eb2,#728ac4)}
    .fl-reaction-pad:focus-visible{outline:3px solid var(--primary);outline-offset:4px}.fl-reaction-icon{font-size:43px;line-height:1}.fl-reaction-title{font-size:24px;font-weight:750}.fl-reaction-sub{font-size:14px;opacity:.94;line-height:1.5}
    .fl-reaction-history{margin-top:17px;display:flex;flex-wrap:wrap;gap:8px;min-height:30px}.fl-reaction-history span{padding:6px 10px;border:1px solid var(--border-color,rgba(99,102,241,.15));border-radius:16px;background:var(--bg-card,rgba(255,255,255,.7));color:var(--text-main);font-size:13px;font-weight:600}
    .fl-reaction-actions{display:flex;justify-content:center;margin-top:12px}.fl-reaction-hint{text-align:center;margin:16px 0 0}
    @media(max-width:480px){.fl-reaction-wrap{padding-inline:12px}.fl-reaction-pad{min-height:220px}.fl-reaction-title{font-size:21px}}
    @media(prefers-reduced-motion:reduce){.fl-reaction-pad{transition:none}}
  `;document.head.appendChild(style);
  window.flRegisterToolPage('pageReactionTest',`<div class="tool-page" id="pageReactionTest">
    <div class="tool-header"><button class="back-btn" type="button" onclick="openPage('chestHome')"><span>←</span> 返回百宝箱</button></div><div class="breadcrumb"></div>
    <main class="fl-reaction-wrap"><div class="fl-reaction-head"><h3>⚡ 反应力测试</h3><p>等待画面变绿，看到提示后尽快点击。完成 5 次，看看你的平均反应时间。<span style="white-space:nowrap">当前进度：<span id="reactionCount">0 / 5</span></span>。</p></div>
    <div class="fl-reaction-stats"><div class="fl-reaction-stat"><span>历史最佳</span><strong id="reactionRecord">—</strong></div><div class="fl-reaction-stat"><span>平均用时</span><strong id="reactionAverage">—</strong></div><div class="fl-reaction-stat"><span>本组最快</span><strong id="reactionBest">—</strong></div></div>
    <button class="fl-reaction-pad" id="reactionPad" type="button" data-state="idle"><span class="fl-reaction-icon" id="reactionIcon" aria-hidden="true">⚡</span><span class="fl-reaction-title" id="reactionTitle">点击开始</span><span class="fl-reaction-sub" id="reactionSub">准备好后点击这里</span></button>
    <div class="fl-reaction-history" id="reactionHistory" aria-label="各次反应时间"></div><div class="fl-reaction-actions"><button class="common-btn" type="button" id="reactionReset">重新开始</button></div>
    <p class="fl-reaction-hint">提前点击不计入成绩。屏幕、设备和浏览器可能影响结果。</p><div id="reactionAnnounce" class="fl-reaction-sr" role="status" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></div></main></div>`);
  const $=id=>document.getElementById(id),pad=$('reactionPad');
  const recordKey='fl_reaction_best_ms_v1';
  function readRecord(){try{const value=localStorage.getItem(recordKey);if(value===null)return null;const n=Number(value);return Number.isInteger(n)&&n>=0?n:null;}catch{return null;}}
  let state='idle',timer=0,cueFrame=0,startedAt=0,results=[],record=readRecord();
  function updateRecord(time){if(record!==null&&time>=record)return;record=time;try{localStorage.setItem(recordKey,String(time));}catch{}}

  function clearPending(){clearTimeout(timer);timer=0;if(cueFrame)cancelAnimationFrame(cueFrame);cueFrame=0;}
  function display(next,icon,title,sub){state=next;pad.dataset.state=next;$('reactionIcon').textContent=icon;$('reactionTitle').textContent=title;$('reactionSub').textContent=sub;$('reactionAnnounce').textContent=title+'。'+sub;}
  function renderStats(){
    $('reactionCount').textContent=results.length+' / 5';
    $('reactionRecord').textContent=record===null?'—':record+' ms';
    $('reactionAverage').textContent=results.length?Math.round(results.reduce((a,b)=>a+b,0)/results.length)+' ms':'—';
    $('reactionBest').textContent=results.length?Math.min(...results)+' ms':'—';
    $('reactionHistory').replaceChildren(...results.map((value,index)=>{const tag=document.createElement('span');tag.textContent='第 '+(index+1)+' 次 · '+value+' ms';return tag;}));
  }
  function reset(){clearPending();results=[];renderStats();display('idle','⚡','点击开始','准备好后点击这里');}
  function wait(){
    clearPending();display('waiting','⏳','等待变绿…','请先不要点击');
    timer=setTimeout(()=>{timer=0;cueFrame=requestAnimationFrame(()=>{cueFrame=0;if(state!=='waiting'||document.hidden)return;display('ready','👆','现在点击！','越快越好');startedAt=performance.now();});},1500+Math.random()*2500);
  }
  pad.addEventListener('click',()=>{
    if(state==='waiting'){clearPending();display('early','🙈','点早啦','点击这里重新尝试，本次不计入成绩');return;}
    if(state==='ready'){
      const time=Math.max(0,Math.round(performance.now()-startedAt));results.push(time);updateRecord(time);renderStats();
      if(results.length===5)display('complete','🎉','测试完成', '最后一次 '+time+' ms · 点击再测一组');
      else display('result','✨',time+' ms','点击继续第 '+(results.length+1)+' 次');
      return;
    }
    if(state==='complete'){results=[];renderStats();}
    wait();
  });
  renderStats();
  window.addEventListener('storage',event=>{if(event.key===recordKey){record=readRecord();renderStats();}});
  $('reactionReset').addEventListener('click',reset);
  function interrupt(){if(state==='waiting'||state==='ready'){clearPending();display('idle','⚡','测试已暂停','点击这里继续，当前次数不计入');}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
  window.addEventListener('fl:tool-page-enter',e=>{if(e.detail?.name!=='reactionTest')interrupt();});
})();
