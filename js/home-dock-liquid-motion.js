/* 首页 dock 的弹簧运动；坐标、速度均使用 CSS 像素和秒。 */
window.flCreateLiquidDockMotion=function(control,thumb){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let x=parseFloat(getComputedStyle(thumb).translate)||0,target=x,velocity=0;
  let pressure=0,pressureVelocity=0,dragging=false,frame=0,lastTime=0;
  let deformation=0,deformationVelocity=0;
  let approach=null;
  let glassInTransit=false, landingPending=false;
  let transitStartedAt=0,transitStartDistance=0;
  const lens=typeof window.flCreateDockLens==='function'?window.flCreateDockLens(control,thumb):null;
  const bounds=()=>{
    const options=control.querySelectorAll('.fl-segmented-option');
    return options.length>1?options[options.length-1].offsetLeft-options[0].offsetLeft:0;
  };
  let maximum=bounds();
  function render(){
    thumb.style.translate=x.toFixed(3)+'px 0';
    if(reduced.matches){
      thumb.style.removeProperty('transform');
      control.style.removeProperty('--dock-liquid-pressure');
      lens?.update({x,scaleX:1,scaleY:1,skew:0,lift:0,pressure:0});
      return;
    }
    const press=clamp(pressure,0,1.12),body=clamp(deformation,-.055,.23);
    // 形变使用独立的软弹簧：加速时拉长，停顿或反向时压缩、回弹。
    const stretch=1+press*.14+body;
    const height=1+press*.38-body*.48;
    const lean=clamp(velocity/420,-3.2,3.2)*press;
    // 围绕 dock 中线放大，镜片轮廓和内容均不额外向上偏移。
    const lift=0;
    thumb.style.transform='translateY('+(-lift).toFixed(3)+'px) scale('+stretch.toFixed(4)+','+height.toFixed(4)+') skewX('+lean.toFixed(3)+'deg)';
    control.style.setProperty('--dock-liquid-pressure',press.toFixed(4));
    lens?.update({x,scaleX:stretch,scaleY:height,skew:lean,lift,pressure:press});
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;lastTime=0;
  }
  function snap(offset){
    stop();maximum=bounds();target=x=offset;velocity=0;
    pressure=pressureVelocity=0;deformation=deformationVelocity=0;dragging=false;approach=null;glassInTransit=false;landingPending=false;
    control.classList.remove('is-glass-in-transit');lens?.refresh();render();
  }
  function tick(time){
    frame=0;
    if(reduced.matches||!control.isConnected||!control.offsetWidth||document.hidden){snap(target);return;}
    let remaining=Math.min((time-(lastTime||time-1000/60))/1000,.032);
    lastTime=time;
    const approaching=approach!==null;
    let approachProgress=0;
    if(approaching){
      // 从当前滑块位置柔和地靠近手指；目标可随手指在途中更新。
      const progress=clamp((time-approach.startedAt)/approach.duration,0,1);
      approachProgress=progress;
      const eased=progress*progress*(3-2*progress);
      const next=approach.from+(target-approach.from)*eased;
      velocity=(next-x)/Math.max(remaining,1/240);
      x=next;
      if(progress>=1)approach=null;
    }
    if(glassInTransit&&!dragging){
      const nearGoal=approaching?approachProgress>=.8:
        Math.abs(target-x)<=Math.max(4,transitStartDistance*.35)||time-transitStartedAt>=120;
      if(nearGoal)beginLanding();
    }
    // 小步长积分让 60/120Hz 屏幕和偶发掉帧得到一致的回弹。
    while(remaining>0){
      const dt=Math.min(remaining,1/120);remaining-=dt;
      const stiffness=dragging?900:340,damping=dragging?32:23;
      if(!approaching){
        velocity+=((target-x)*stiffness-velocity*damping)*dt;
        x+=velocity*dt;
      }
      const limited=clamp(x,-18,maximum+18);
      if(limited!==x){x=limited;velocity*=.35;}
      // 拾起和放下使用柔和的弹簧回弹，中心位置保持不变。
      pressureVelocity+=((((dragging||glassInTransit)?1:0)-pressure)*340-pressureVelocity*20)*dt;
      pressure+=pressureVelocity*dt;
      // 落下接近零时停止压力回弹，避免镜片隐藏后又被微小反弹重新显示。
      if(!dragging&&!glassInTransit&&pressure<.003&&pressureVelocity<0){pressure=0;pressureVelocity=0;}
      // 轻微拾起回弹有上限，防止落下时仍在向外胀大。
      if(pressure>1.03){pressure=1.03;if(pressureVelocity>0)pressureVelocity=0;}
      const bodyTarget=(dragging||glassInTransit)?Math.min(Math.abs(velocity)/1100,1)*.18:0;
      deformationVelocity+=((bodyTarget-deformation)*240-deformationVelocity*13)*dt;
      deformation+=deformationVelocity*dt;
    }
    render();
    // 镜片已落下且接近目标时立即播放，无需等待细微的位置回弹完全停止。
    if(landingPending&&!dragging&&!glassInTransit&&!approach&&pressure<.003&&Math.abs(target-x)<3){
      landingPending=false;control.dispatchEvent(new CustomEvent('fl:dock-landed'));
    }
    const raised=dragging||glassInTransit;
    const still=!approach&&!glassInTransit&&Math.abs(target-x)<.035&&Math.abs(velocity)<.4&&Math.abs((raised?1:0)-pressure)<.001&&Math.abs(pressureVelocity)<.015&&Math.abs(deformation)<.0005&&Math.abs(deformationVelocity)<.006;
    if(still){
      x=target;velocity=0;pressure=dragging?1:0;pressureVelocity=0;deformation=deformationVelocity=0;render();lastTime=0;
      return;
    }
    frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame){lastTime=0;frame=requestAnimationFrame(tick);}}
  function beginLanding(){
    glassInTransit=false;control.classList.remove('is-glass-in-transit');
    // 松手后立即建立向内的速度，避免等弹簧先停止向外运动。
    if(pressure>0)pressureVelocity=Math.min(pressureVelocity,-3);
  }
  function begin(offset){
    glassInTransit=false;landingPending=false;control.classList.remove('is-glass-in-transit');
    maximum=bounds();dragging=true;target=clamp(offset,0,maximum);lens?.refresh();
    approach=Math.abs(target-x)>8?{from:x,startedAt:performance.now(),duration:250}:null;
    if(reduced.matches){approach=null;x=target;velocity=0;render();return;}
    start();
  }
  function drag(offset){
    // 越过两端时增加阻力，最多向外牵拉约 16px。
    target=offset<0?-16*(1-Math.exp(offset/70)):offset>maximum?maximum+16*(1-Math.exp(-(offset-maximum)/70)):offset;
    if(reduced.matches){approach=null;x=clamp(offset,0,maximum);velocity=0;render();return;}
    start();
  }
  function settle(offset){
    const wasDragging=dragging,previousTarget=target;
    dragging=false;target=clamp(offset,0,maximum);landingPending=true;
    if(approach&&Math.abs(target-previousTarget)>.5){
      // 取消或松手时目标可能变化，从当前位置续接，避免镜片跳回起点。
      const now=performance.now(),remaining=Math.max(50,approach.duration-(now-approach.startedAt));
      approach={from:x,startedAt:now,duration:remaining};
    }
    glassInTransit=wasDragging&&(!!approach||Math.abs(target-x)>1||Math.abs(velocity)>20);
    control.classList.toggle('is-glass-in-transit',glassInTransit);
    transitStartedAt=performance.now();transitStartDistance=Math.abs(target-x);
    if(wasDragging&&!glassInTransit)beginLanding();
    velocity=clamp(velocity,-1800,1800);
    if(reduced.matches){snap(target);return;}
    start();
  }
  reduced.addEventListener('change',()=>snap(target));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)snap(target);});
  control.classList.add('has-liquid-motion');
  return {snap,begin,drag,settle};
};
