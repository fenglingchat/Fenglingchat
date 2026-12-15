/* 透明镜片只重绘经过的图标与文字；按钮及其可访问名称仍由原 DOM 提供。 */
window.flCreateDockLens=(function(){
  let sequence=0;
  const SVG='http://www.w3.org/2000/svg';
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const number=value=>Number.isFinite(value)?value:0;
  const maskProperties=['mask-image','-webkit-mask-image','mask-mode','mask-repeat','-webkit-mask-repeat'];
  function svg(tag,attributes){
    const node=document.createElementNS(SVG,tag);
    Object.entries(attributes||{}).forEach(([name,value])=>node.setAttribute(name,String(value)));
    return node;
  }
  return function(control,thumb){
    if(!(control instanceof Element)||!(thumb instanceof Element))return null;
    if(thumb.__flDockLens)return thumb.__flDockLens;
    const prefix='fl-dock-lens-'+(++sequence)+'-';
    const viewport=document.createElement('span');
    viewport.className='fl-dock-lens';
    viewport.setAttribute('aria-hidden','true');
    viewport.setAttribute('inert','');
    const scene=document.createElement('span');
    scene.className='fl-dock-lens-scene';
    viewport.appendChild(scene);thumb.appendChild(viewport);
    const definitions=svg('svg',{'aria-hidden':'true',focusable:'false',class:'fl-dock-lens-definitions',width:0,height:0});
    const defs=svg('defs'),shape=svg('rect',{id:prefix+'shape',x:0,y:0,width:1,height:1,rx:1,fill:'#000'});
    defs.appendChild(shape);definitions.appendChild(defs);control.appendChild(definitions);
    const entries=[];
    let active=false,ready=false,baseX=0,baseY=0,width=1,height=1;
    let last={x:0,scaleX:1,scaleY:1,skew:0,lift:0,pressure:0};
    function restoreMasks(){
      entries.forEach(entry=>entry.saved.forEach(([name,value,priority])=>{
        if(value)entry.label.style.setProperty(name,value,priority);
        else entry.label.style.removeProperty(name);
      }));
    }
    function setActive(value){
      if(value===active)return;
      active=value;viewport.classList.toggle('is-visible',value);control.classList.toggle('is-dock-lens-active',value);
      if(!value){restoreMasks();return;}
      entries.forEach(entry=>{
        const reference='url("#'+entry.id+'")';
        entry.label.style.setProperty('mask-image',reference);
        entry.label.style.setProperty('-webkit-mask-image',reference);
        entry.label.style.setProperty('mask-mode','luminance');
        entry.label.style.setProperty('mask-repeat','no-repeat');
        entry.label.style.setProperty('-webkit-mask-repeat','no-repeat');
      });
    }
    function cloneLabel(label){
      const clone=label.cloneNode(true);
      clone.classList.add('fl-dock-lens-label');
      [clone,...clone.querySelectorAll('*')].forEach(node=>{
        [...node.attributes].forEach(attribute=>{
          if(attribute.name==='id'||attribute.name==='tabindex'||attribute.name==='autofocus'||attribute.name.startsWith('on')||attribute.name.startsWith('aria-'))node.removeAttribute(attribute.name);
        });
        if(node.matches('a,button,input,select,textarea,[contenteditable]')){
          node.setAttribute('tabindex','-1');node.removeAttribute('contenteditable');
        }
        if(node instanceof SVGElement)node.setAttribute('focusable','false');
      });
      clone.setAttribute('aria-hidden','true');
      return clone;
    }
    function refresh(){
      if(!control.offsetWidth||!thumb.offsetWidth)return;
      const labels=[...control.querySelectorAll('.fl-segmented-option > .home-dock-label')];
      const changed=labels.length!==entries.length||labels.some((label,index)=>entries[index]?.label!==label);
      if(changed){
        setActive(false);restoreMasks();
        entries.forEach(entry=>entry.mask.remove());entries.length=0;scene.replaceChildren();
        labels.forEach((label,index)=>{
          const id=prefix+'mask-'+index;
          const mask=svg('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:0,y:0,width:1,height:1,'mask-type':'luminance'});
          const white=svg('rect',{x:-4096,y:-4096,width:8192,height:8192,fill:'#fff'});
          const hole=svg('use',{href:'#'+prefix+'shape'});
          mask.append(white,hole);defs.appendChild(mask);
          const clone=cloneLabel(label);scene.appendChild(clone);
          const saved=maskProperties.map(name=>[name,label.style.getPropertyValue(name),label.style.getPropertyPriority(name)]);
          entries.push({label,clone,mask,hole,id,saved,x:0,y:0});
        });
      }
      const rect=control.getBoundingClientRect(),scaleX=rect.width/control.offsetWidth||1,scaleY=rect.height/control.offsetHeight||1;
      const originX=rect.left+control.clientLeft*scaleX,originY=rect.top+control.clientTop*scaleY;
      baseX=thumb.offsetLeft;baseY=thumb.offsetTop;width=thumb.offsetWidth;height=thumb.offsetHeight;
      // 从 thumb 的边框左上角建立镜片坐标，消除其透明 1px 边框带来的偏差。
      viewport.style.left=(-thumb.clientLeft)+'px';viewport.style.top=(-thumb.clientTop)+'px';
      viewport.style.width=width+'px';viewport.style.height=height+'px';
      scene.style.width=control.clientWidth+'px';scene.style.height=control.clientHeight+'px';
      const font=getComputedStyle(control);scene.style.fontFamily=font.fontFamily;
      shape.setAttribute('width',width);shape.setAttribute('height',height);shape.setAttribute('rx',Math.min(width,height)/2);
      entries.forEach(entry=>{
        const bounds=entry.label.getBoundingClientRect(),styles=getComputedStyle(entry.label);
        const w=bounds.width/scaleX,h=bounds.height/scaleY;
        entry.x=(bounds.left-originX)/scaleX;entry.y=(bounds.top-originY)/scaleY;
        entry.width=w;entry.height=h;
        entry.clone.style.left=entry.x+'px';entry.clone.style.top=entry.y+'px';
        entry.clone.style.width=w+'px';entry.clone.style.height=h+'px';
        entry.clone.style.fontFamily=styles.fontFamily;entry.clone.style.fontSize=styles.fontSize;entry.clone.style.letterSpacing=styles.letterSpacing;
        entry.mask.setAttribute('width',Math.max(1,w));entry.mask.setAttribute('height',Math.max(1,h));
      });
      ready=true;update(last);
    }
    function update(state){
      last=state||last;
      if(!ready)return;
      const pressure=clamp(number(last.pressure),0,1);
      if(pressure<.003){setActive(false);return;}
      const x=number(last.x),sx=Math.max(.1,number(last.scaleX)||1),sy=Math.max(.1,number(last.scaleY)||1);
      const skew=number(last.skew)*Math.PI/180,lift=number(last.lift),a=sx,c=sx*Math.tan(skew),d=sy;
      const cx=width/2,cy=height/2;
      // M: thumb 本地坐标 -> control padding 坐标，包含绕中心的缩放与倾斜。
      const e=baseX+x+cx-a*cx-c*cy,f=baseY-lift+cy-d*cy;
      // 只抵消镜片外壳的移动和变形，场景保持在各分类的固定位置。
      const qa=1/a,qc=-c/(a*d),qd=1/d;
      const qe=-e/a+c*f/(a*d),qf=-f/d;
      scene.style.transform='matrix('+[qa,0,qc,qd,qe,qf].map(value=>value.toFixed(5)).join(',')+')';
      // 每个图标和文字以自身中心缩放，不随镜片中心产生视差偏移。
      entries.forEach(entry=>{
        entry.hole.setAttribute('transform','matrix('+[a,0,c,d,e-entry.x,f-entry.y].map(value=>value.toFixed(5)).join(' ')+')');
        entry.clone.classList.toggle('is-source-active',entry.label.parentElement.classList.contains('is-active'));
        // 图标与文字在镜片覆盖的范围内同步放大。
        const iconScale=(1+pressure*.25).toFixed(4);
        if(entry.lastIconScale!==iconScale){entry.clone.style.setProperty('--dock-lens-icon-scale',iconScale);entry.lastIconScale=iconScale;}
        const scale=(1+pressure*.25).toFixed(4);
        if(entry.lastScale!==scale){entry.clone.style.setProperty('--dock-lens-content-scale',scale);entry.lastScale=scale;}
      });
      setActive(true);
    }
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(refresh):null;
    observer?.observe(control);
    document.fonts?.ready.then(refresh);
    const api={refresh,update};thumb.__flDockLens=api;
    refresh();return api;
  };
})();
