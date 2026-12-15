/* 枫铃小屋：页面、样式、画布绘制与交互均封装在此独立模块中。 */
(function () {
  'use strict';
  if (document.getElementById('pageCottage')) return;
  const style = document.createElement('style');
  style.id = 'fl-cottage-style';
  style.textContent = `
    .fl-cottage{--room-ink:#554641;--room-muted:#8d7c73;--room-accent:#986c57}
    .fl-room-wrap{max-width:1160px;margin:auto;padding:0 28px 36px}
    .fl-room-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:8px 0 20px}
    .fl-room-heading h3{margin:0 0 6px}.fl-room-sub{font-size:13px;color:var(--text-secondary);line-height:1.7;margin:0}
    .fl-room-badge{padding:9px 14px;border-radius:30px;background:rgba(194,147,81,.12);color:#a17437;font-weight:600;font-size:13px}
    .fl-room-layout{display:grid;grid-template-columns:minmax(0,1fr) 260px;grid-template-areas:"main sidebar" "library library" "walls walls";gap:18px;align-items:start}.fl-room-content{grid-area:main;min-width:0}.fl-room-sidebar{grid-area:sidebar;min-width:0}.fl-room-library{grid-area:library;min-width:0}.fl-wall-gallery{grid-area:walls;min-width:0}
    .fl-room-scene{position:relative;overflow:hidden;border-radius:22px;background:#efe4d6;box-shadow:0 10px 35px rgba(99,75,50,.08);border:1px solid rgba(139,109,83,.14)}
    .fl-room-scene canvas{width:100%;height:auto;display:block;touch-action:pan-y;outline-offset:-4px;aspect-ratio:900 / 620}
    .fl-room-scene.is-edit canvas{touch-action:none;cursor:grab}.fl-room-scene.is-edit canvas:active{cursor:grabbing}
    .fl-room-tools{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 8px}
    .fl-room-btn{font:inherit;font-size:13px;min-height:40px;padding:9px 14px;border:1px solid var(--border-color, #ded7d0);border-radius:12px;background:var(--bg-card,#fff);color:var(--text-main,#554641);cursor:pointer;transition:transform .15s,background .15s}
    .fl-room-btn:hover{transform:translateY(-1px)}.fl-room-btn:focus-visible,.fl-room-item:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
    .fl-room-btn.is-active,.fl-room-btn.fl-room-main{background:var(--primary,#8a72ae);border-color:transparent;color:white}.fl-room-btn:disabled{opacity:.45;cursor:default;transform:none}
    .fl-room-panel{border:1px solid var(--border-color);border-radius:18px;padding:18px;background:var(--bg-card,rgba(255,255,255,.65));margin-bottom:14px}
    .fl-room-panel h4{font-size:14px;margin:0 0 12px}.fl-room-label{display:block;color:var(--text-secondary);font-size:12px;margin-bottom:7px}
    .fl-room-name{box-sizing:border-box;min-height:40px;width:100%;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-input,transparent);color:var(--text-main);padding:9px;font:inherit;font-size:13px}
    .fl-room-pet{display:flex;align-items:center;gap:12px;margin:8px 0 14px}.fl-room-pet-icon{font-size:35px;padding:8px;background:rgba(244,183,120,.12);border-radius:16px}.fl-room-pet p{font-size:12px;color:var(--text-secondary);margin:5px 0 0}
    .fl-pet-rename{margin:0 0 14px}.fl-pet-rename-row{display:flex;gap:8px}.fl-pet-rename-row input{flex:1;min-width:0}.fl-pet-rename-row button{white-space:nowrap}
    .fl-pet-feedback{grid-column:1 / -1;margin:0;padding:2px 4px;color:var(--text-secondary);font-size:12px;line-height:1.5}.fl-pet-feedback[hidden]{display:none}
    .fl-room-links{display:grid;gap:8px}.fl-room-links button{text-align:left}.fl-room-status{font-size:12px;line-height:1.7;color:var(--text-secondary);min-height:22px;margin:8px 0}
    .fl-room-library{margin-top:20px;padding:20px;border:1px solid var(--border-color);border-radius:20px;background:var(--bg-card,rgba(255,255,255,.6))}
    .fl-wall-gallery{padding:20px;border:1px solid var(--border-color);border-radius:20px;background:var(--bg-card,rgba(255,255,255,.6))}.fl-wall-gallery h4{margin:0;font-size:15px}.fl-wall-gallery h4 span{font-weight:400;margin-left:6px}.fl-wall-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:14px}.fl-wall-card{font:inherit;color:var(--text-main);text-align:left;min-width:0;padding:8px;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-input,transparent);cursor:pointer}.fl-wall-card canvas{display:block;width:100%;height:68px;border-radius:9px;border:1px solid rgba(120,95,80,.13);box-sizing:border-box}.fl-wall-card strong{display:block;padding:9px 3px 3px;font-size:12px;line-height:1.4}.fl-wall-card[aria-pressed=true]{border-color:var(--primary);box-shadow:0 0 0 2px var(--primary);background:rgba(150,125,190,.08)}.fl-wall-card:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
    .fl-room-library-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}.fl-room-library-head h4{margin:0;font-size:15px}
    .fl-room-items{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
    .fl-room-item{font:inherit;border:1px solid var(--border-color);border-radius:14px;padding:14px 8px;text-align:center;background:var(--bg-input,transparent);color:var(--text-main);cursor:pointer;min-width:0}
    .fl-room-item .fl-room-item-icon{display:block;font-size:28px;margin-bottom:8px}.fl-room-item strong{display:block;font-size:12px;font-weight:600}.fl-room-item small{display:block;margin-top:6px;font-size:11px;color:var(--text-secondary)}
    .fl-room-item.is-placed{border-color:var(--primary);background:rgba(150,125,190,.08)}.fl-room-help{font-size:12px;line-height:1.8;color:var(--text-secondary);margin:12px 0 0}
    .fl-room-selection{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--text-secondary);margin-top:10px}.fl-room-selection[hidden]{display:none}
    .fl-room-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.fl-room-tab{font:inherit;font-size:13px;min-height:42px;border:1px solid var(--border-color);border-radius:13px;padding:10px 15px;background:var(--bg-card,rgba(255,255,255,.6));color:var(--text-main);cursor:pointer}.fl-room-tab.is-active{background:var(--primary);color:#fff;border-color:transparent}.fl-room-tab:focus-visible{outline:2px solid var(--primary);outline-offset:3px}.fl-room-room-summary{font-size:12px;color:var(--text-secondary);line-height:1.7;margin:0 0 14px}.fl-room-filter-label{font-size:12px;color:var(--text-secondary);display:flex;gap:8px;align-items:center}.fl-room-filter{font:inherit;color:var(--text-main);background:var(--bg-input,transparent);border:1px solid var(--border-color);border-radius:10px;min-height:38px;padding:6px 9px;max-width:100%}.fl-room-library-head h4 .fl-room-sub{font-weight:400;margin-left:6px}@media(max-width:520px){.fl-room-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.fl-room-tab{padding:9px 5px;font-size:12px}.fl-room-filter-label{flex-wrap:wrap}.fl-room-library-head{gap:10px}}
    @media(max-width:900px){.fl-room-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "library" "walls" "sidebar"}.fl-room-sidebar{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fl-room-sidebar .fl-room-panel{margin:0}.fl-room-items{grid-template-columns:repeat(3,minmax(0,1fr))}.fl-wall-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:520px){.fl-room-wrap{padding:0 14px 26px}.fl-room-sidebar{grid-template-columns:1fr}.fl-room-library{padding:14px}.fl-room-items{grid-template-columns:repeat(3,minmax(0,1fr))}.fl-room-tools{gap:6px}.fl-room-btn{padding:9px 11px}.fl-room-heading{gap:10px}}

    @media(max-width:680px){
      #pageCottage.tool-page{padding-left:0;padding-right:0}
      #pageCottage .fl-room-wrap{box-sizing:border-box;width:100%;padding:0 12px 28px}
      #pageCottage .fl-room-heading{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 8px;margin:5px 0 15px;align-items:center}
      #pageCottage .fl-room-heading>div{display:contents}
      #pageCottage .fl-room-heading h3{grid-column:1;margin:0;font-size:20px;line-height:1.35}
      #pageCottage .fl-room-heading .fl-room-sub{grid-column:1 / -1;grid-row:2;font-size:12px;line-height:1.55}
      #pageCottage .fl-room-badge{grid-column:2;grid-row:1;padding:7px 10px;font-size:12px;white-space:nowrap;max-width:45vw;overflow:hidden;text-overflow:ellipsis}
      #pageCottage .fl-room-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:0 0 12px}
      #pageCottage .fl-room-tab{min-width:0;min-height:44px;padding:7px 4px;font-size:13px;white-space:nowrap}
      #pageCottage .fl-room-layout{gap:14px}
      #pageCottage .fl-room-scene{border-radius:17px}
      #pageCottage .fl-room-tools{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;margin:10px 0 0}
      #pageCottage .fl-room-tools .fl-room-btn{grid-column:span 2;min-width:0;min-height:44px;padding:8px 3px;font-size:12px;white-space:nowrap;text-align:center}
      #pageCottage .fl-room-tools #flRoomPhoto,#pageCottage .fl-room-tools #flRoomLight{grid-column:span 3}
      #pageCottage .fl-room-selection:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:12px;margin-top:10px;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-card,rgba(255,255,255,.4))}
      #pageCottage #flRoomSelected{grid-column:1 / -1;font-weight:600;color:var(--text-main)}
      #pageCottage .fl-room-selection label{display:flex;align-items:center;gap:8px;min-width:0}
      #pageCottage .fl-room-selection label select{flex:1;min-width:0;min-height:44px;font-size:14px}
      #pageCottage .fl-room-selection #flRoomRemove{min-height:44px;white-space:nowrap}
      #pageCottage .fl-room-selection>span:last-child{grid-column:1 / -1;font-size:11px;line-height:1.5}
      #pageCottage .fl-room-status{margin:8px 2px 0;min-height:0;font-size:12px}
      #pageCottage .fl-room-library{margin-top:0;padding:14px;border-radius:16px}
      #pageCottage .fl-wall-gallery{padding:14px;border-radius:16px}#pageCottage .fl-wall-grid{gap:7px}#pageCottage .fl-wall-card{padding:6px}#pageCottage .fl-wall-card canvas{height:48px}#pageCottage .fl-wall-card strong{padding:7px 1px 2px;font-size:12px}
      #pageCottage .fl-room-library-head{gap:10px;margin-bottom:12px}
      #pageCottage .fl-room-filter-label{flex-wrap:nowrap}
      #pageCottage .fl-room-filter{font-size:13px}
      #pageCottage .fl-room-items{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      #pageCottage .fl-room-item{padding:10px 5px;min-height:102px}
      #pageCottage .fl-room-item .fl-room-item-icon{font-size:24px;margin-bottom:5px}
      #pageCottage .fl-room-item strong{font-size:12px;line-height:1.35;overflow-wrap:anywhere}
      #pageCottage .fl-room-item small{font-size:11px;line-height:1.35;overflow-wrap:anywhere}
      #pageCottage .fl-room-sidebar{grid-template-columns:1fr;gap:12px}
      #pageCottage .fl-room-panel{padding:15px;border-radius:16px}
      #pageCottage .fl-room-links{grid-template-columns:repeat(2,minmax(0,1fr))}
      #pageCottage .fl-room-links .fl-room-btn{min-width:0;min-height:44px;padding:8px;font-size:12px;white-space:normal}
    }

    .fl-room-view-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:0 0 10px}.fl-room-view-actions>span{margin-right:auto;color:var(--text-secondary);font-size:12px}.fl-room-view-actions .fl-room-btn{min-height:40px;padding:8px 16px}
    #flRoomShell:fullscreen{display:block;overflow:auto;background:#f1f4ff;width:100%;height:100%;box-sizing:border-box}
    #flRoomShell:fullscreen .fl-room-wrap{box-sizing:border-box;padding-top:14px;min-height:100%}
    html.fl-cottage-lock-scroll,html.fl-cottage-lock-scroll body{overflow:hidden!important}
    #flRoomShell .fl-room-wrap.is-rotated{position:fixed;left:100vw;top:0;z-index:2147483640;width:100dvh;height:100vw;max-width:none;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;transform:rotate(90deg);transform-origin:top left;background:#f1f4ff;padding:10px 14px 18px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;margin:0 0 8px;gap:10px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-heading>div{display:block}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-heading h3{font-size:17px;line-height:1.2;margin:0}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-heading .fl-room-sub{display:none}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-badge{padding:5px 9px;font-size:11px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-tabs{display:flex;flex-wrap:nowrap;overflow:auto;gap:6px;margin:0 0 8px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-tab{flex:0 0 auto;min-height:38px;padding:6px 12px;font-size:12px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-layout{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:'main' 'library' 'walls' 'sidebar';gap:10px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-content{display:grid;grid-template-columns:minmax(0,1fr) 175px;gap:6px 10px;align-items:start}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-view-actions{grid-column:1 / -1;margin:0;gap:6px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-view-actions .fl-room-btn{min-height:36px;padding:5px 14px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-scene{grid-column:1;grid-row:2 / span 3;width:100%;max-width:max(160px,calc(145vw - 220px));justify-self:center}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-tools{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-tools .fl-room-btn{grid-column:auto!important;min-width:0;min-height:38px;padding:5px 2px;font-size:11px;white-space:nowrap}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-tools #flRoomFill{grid-column:1 / -1!important}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-selection:not([hidden]){grid-column:2;grid-row:3;display:flex;flex-wrap:wrap;gap:5px;padding:8px;margin:0;font-size:11px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-selection label select{min-height:36px}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-status{grid-column:2;grid-row:4;font-size:11px;line-height:1.4;margin:0}
    #flRoomShell .fl-room-wrap.is-rotated .fl-room-library{margin:0}
    @media(orientation:landscape) and (max-height:600px){
      #flRoomShell .fl-room-wrap:not(.is-rotated){padding:8px 14px 18px}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-heading{margin:0 0 8px;gap:10px}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-heading h3{font-size:17px;margin:0}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-heading .fl-room-sub{display:none}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-tabs{display:flex;flex-wrap:nowrap;overflow:auto;gap:6px;margin:0 0 8px}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-tab{flex:0 0 auto;min-height:38px;padding:6px 12px;font-size:12px}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:'main' 'library' 'walls' 'sidebar'}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-content{display:grid;grid-template-columns:minmax(0,1fr) 175px;gap:6px 10px;align-items:start}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-view-actions{grid-column:1 / -1;margin:0}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-scene{grid-column:1;grid-row:2 / span 3;width:100%;max-width:max(160px,calc(145vh - 220px));justify-self:center}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-tools{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-tools .fl-room-btn{grid-column:auto!important;min-width:0;min-height:38px;padding:5px 2px;font-size:11px;white-space:nowrap}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-tools #flRoomFill{grid-column:1 / -1!important}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-selection:not([hidden]){grid-column:2;grid-row:3}
      #flRoomShell .fl-room-wrap:not(.is-rotated) .fl-room-status{grid-column:2;grid-row:4;font-size:11px;line-height:1.4;margin:0}
    }
    #flRoomShell .fl-room-wrap.is-immersive{position:relative;width:100%;height:100%;max-width:none;min-height:0;overflow:hidden;box-sizing:border-box;padding:0;background:#f1e6d8}
    #flRoomShell .fl-room-wrap.is-immersive.is-rotated{position:fixed;width:100dvh;height:100vw;padding:0}
    #flRoomShell .fl-room-wrap.is-immersive.is-faux:not(.is-rotated){position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483640}
    #flRoomShell .fl-room-wrap.is-immersive > :not(.fl-immersive-stage){display:none!important}
    #flRoomShell .fl-immersive-stage{position:absolute;inset:0;overflow:hidden;background:#ead7bf;isolation:isolate}
    #flRoomShell .fl-immersive-stage[hidden],#flRoomShell .fl-immersive-drawer[hidden]{display:none!important}
    #flRoomShell .fl-immersive-scene{position:absolute;inset:0;overflow:hidden}
    #flRoomShell .fl-room-wrap.is-immersive .fl-immersive-scene .fl-room-scene{position:absolute;inset:0;width:100%;height:100%;max-width:none;border:0;border-radius:0;box-shadow:none}
    #flRoomShell .fl-room-wrap.is-immersive .fl-immersive-scene canvas{display:block;width:100%;height:100%;aspect-ratio:auto;object-fit:cover}
    #flRoomShell .fl-room-wrap.is-immersive.is-mobile-immersive .fl-immersive-scene .fl-room-scene{background:transparent}
    #flRoomShell .fl-room-wrap.is-immersive.is-mobile-immersive .fl-immersive-scene canvas{object-fit:contain}
    #flRoomShell .fl-immersive-bar{position:absolute;top:max(12px,env(safe-area-inset-top));z-index:4;display:flex;gap:8px;align-items:center}
    #flRoomShell .fl-immersive-bar.is-left{left:max(12px,env(safe-area-inset-left))}#flRoomShell .fl-immersive-bar.is-right{right:max(12px,env(safe-area-inset-right))}
    #flRoomShell .fl-immersive-button{display:flex;align-items:center;justify-content:center;gap:6px;min-width:44px;min-height:44px;padding:9px 13px;border:1px solid rgba(255,255,255,.75)!important;border-radius:13px!important;background:rgba(255,252,247,.9)!important;color:#4e453e!important;font:600 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(72,48,29,.14)!important;cursor:pointer}
    #flRoomShell .fl-immersive-button[aria-expanded=true]{background:#fff4df!important;color:#815f4a!important}
    #flRoomShell .fl-immersive-button:focus-visible{outline:3px solid #7357b8;outline-offset:2px}
    #flRoomShell .fl-immersive-drawer{position:absolute;z-index:3;top:max(66px,calc(env(safe-area-inset-top) + 62px));bottom:max(12px,env(safe-area-inset-bottom));width:min(320px,calc(100% - 24px));overflow:auto;overscroll-behavior:contain;padding:16px;box-sizing:border-box;border:1px solid rgba(255,255,255,.8);border-radius:19px;background:rgba(249,247,242,.96);color:#334155;box-shadow:0 12px 36px rgba(66,48,33,.22);-webkit-overflow-scrolling:touch}
    #flRoomShell .fl-immersive-drawer.is-left{left:max(12px,env(safe-area-inset-left))}#flRoomShell .fl-immersive-drawer.is-right{right:max(12px,env(safe-area-inset-right))}
    #flRoomShell .fl-immersive-drawer h4{margin:0 0 12px;font-size:15px;color:#443e3a}
    #flRoomShell .fl-immersive-drawer .fl-room-tabs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:0 0 16px;overflow:visible}
    #flRoomShell .fl-immersive-drawer .fl-room-tab{min-width:0;min-height:42px;padding:6px 3px;font-size:12px;white-space:nowrap}
    #flRoomShell .fl-immersive-drawer .fl-room-tools{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0;position:static}
    #flRoomShell .fl-immersive-drawer .fl-room-tools .fl-room-btn{grid-column:auto!important;min-width:0;min-height:42px;padding:7px 3px;font-size:12px;white-space:normal}
    #flRoomShell .fl-immersive-drawer .fl-room-tools #flRoomFill{grid-column:1 / -1!important}
    #flRoomShell .fl-immersive-drawer .fl-room-selection:not([hidden]){display:flex;flex-wrap:wrap;gap:8px;position:static;padding:10px;margin:12px 0 0;border:1px solid #e3ddd2;border-radius:12px;background:#fff}
    #flRoomShell .fl-immersive-drawer .fl-room-selection label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    #flRoomShell .fl-immersive-drawer .fl-room-selection>span{width:100%;line-height:1.5}
    #flRoomShell .fl-immersive-drawer .fl-room-status{margin:10px 0 0;font-size:12px;line-height:1.5;color:#64748b}
    #flRoomShell .fl-immersive-pet-toggle{display:block;width:100%;min-height:44px;margin:0 0 12px;text-align:left;font-weight:600}
    #flRoomShell .fl-immersive-pet-toggle[aria-expanded=true]{background:rgba(231,218,245,.65);border-color:#a994c0}
    #flRoomShell .fl-immersive-pet-slot[hidden]{display:none}
    #flRoomShell .fl-immersive-pet-slot .fl-room-panel{margin:0 0 16px;padding:13px;border-radius:14px;background:rgba(255,255,255,.72)}
    #flRoomShell .fl-immersive-pet-slot .fl-room-pet-icon{font-size:28px}
    #flRoomShell .fl-immersive-pet-slot .fl-room-name{min-height:44px;font-size:16px}
    #flRoomShell .fl-immersive-pet-slot .fl-room-btn{min-height:44px;font-size:12px}
    #flRoomShell .fl-immersive-pet-slot .fl-room-links{display:grid;grid-template-columns:1fr 1fr;gap:7px}
    #flRoomShell .fl-immersive-pet-slot .fl-room-links .fl-room-btn{min-width:0;white-space:normal;text-align:center;padding:8px 4px}
    #flRoomShell .fl-immersive-pet-slot .fl-room-links #flRoomPat{grid-column:1 / -1}
    #flRoomShell .fl-immersive-drawer .fl-room-library{margin:0!important;padding:0;border:0;background:transparent}
    #flRoomShell .fl-immersive-drawer .fl-room-library-head{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px}
    #flRoomShell .fl-immersive-drawer .fl-room-library-head h4{margin:0}
    #flRoomShell .fl-immersive-drawer .fl-room-filter-label{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px}
    #flRoomShell .fl-immersive-drawer .fl-room-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    #flRoomShell .fl-immersive-drawer .fl-room-item{min-width:0;min-height:96px;padding:10px 4px}
    #flRoomShell .fl-immersive-drawer .fl-room-item .fl-room-item-icon{font-size:24px;margin-bottom:5px}
    #flRoomShell .fl-immersive-drawer .fl-room-item strong,#flRoomShell .fl-immersive-drawer .fl-room-item small{display:block;overflow-wrap:anywhere;line-height:1.4}
    #flRoomShell .fl-immersive-drawer .fl-room-help{font-size:11px;line-height:1.7}
    #flRoomShell .fl-immersive-drawer .fl-wall-gallery{margin:14px 0 0;padding:0;border:0;background:transparent}#flRoomShell .fl-immersive-drawer .fl-wall-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#flRoomShell .fl-immersive-drawer .fl-wall-card{padding:5px}#flRoomShell .fl-immersive-drawer .fl-wall-card canvas{height:38px}#flRoomShell .fl-immersive-drawer .fl-wall-card strong{padding:5px 0 1px;font-size:11px}
    @media(max-width:430px){#flRoomShell .fl-immersive-button{font-size:12px;padding:8px 10px}#flRoomShell .fl-immersive-bar{gap:5px}}

    .fl-fan-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0}
    .fl-fan-controls[hidden],.fl-fan-controls button[hidden]{display:none!important}
    .fl-fan-controls .fl-room-btn{white-space:nowrap}
    @media(max-width:680px){#pageCottage .fl-room-tools .fl-fan-controls{grid-column:1 / -1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#pageCottage .fl-fan-controls.is-single #flFanToggle{grid-column:1 / -1}#pageCottage .fl-fan-controls .fl-room-btn{grid-column:auto;min-width:0;min-height:44px;padding:8px 5px;font-size:12px}}
    #flRoomShell .fl-immersive-drawer .fl-room-tools .fl-fan-controls{grid-column:1 / -1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    #flRoomShell .fl-immersive-drawer .fl-fan-controls.is-single #flFanToggle{grid-column:1 / -1!important}
    #flRoomShell .fl-immersive-drawer .fl-fan-controls .fl-room-btn{grid-column:auto!important;min-height:42px}
    @media(prefers-reduced-motion:reduce){.fl-room-btn{transition:none}}
  `;
  document.head.appendChild(style);
  window.flRegisterToolPage('pageCottage', `
    <div class="tool-page fl-cottage" id="pageCottage">
      <div class="tool-header"><button class="back-btn" onclick="openPage('chestHome')"><span>←</span> 返回百宝箱</button></div><div class="breadcrumb"></div>
      <div class="fl-room-shell" id="flRoomShell"><div class="fl-room-wrap" id="flRoomWrap">
        <div class="fl-room-heading"><div><h3>🏡 我的小屋</h3><p class="fl-room-sub">把喜欢的东西，放进属于你的小小天地。</p></div><span class="fl-room-badge" id="flRoomCoins">金币 · —</span></div>
        <div class="fl-room-tabs" id="flRoomTabs" role="tablist" aria-label="选择场所"></div>
        <div class="fl-room-layout"><div class="fl-room-content">
          <div class="fl-room-view-actions"><span>视图</span><button class="fl-room-btn" id="flRoomLandscape" type="button" aria-pressed="false">横屏</button><button class="fl-room-btn" id="flRoomFullscreen" type="button" aria-pressed="false">全屏</button></div>
          <div class="fl-room-scene" id="flRoomScene" role="tabpanel"><canvas id="flRoomCanvas" width="1800" height="1240" tabindex="0" role="img" aria-label="可布置的枫铃小屋，包含小橘、沙发和收藏架；使用下方家具按钮进行布置。"></canvas></div>
          <div class="fl-room-tools"><button class="fl-room-btn fl-room-main" id="flRoomEdit" aria-pressed="false">布置房间</button><button class="fl-room-btn" id="flRoomSave">保存布局</button><button class="fl-room-btn" id="flRoomFill">补充推荐布置</button><button class="fl-room-btn" id="flRoomPhoto">拍照下载</button><button class="fl-room-btn" id="flRoomLight" aria-pressed="false">切换夜晚</button><div class="fl-fan-controls" id="flFanControls" hidden><button class="fl-room-btn" type="button" id="flFanToggle" aria-pressed="false">开启电风扇</button><button class="fl-room-btn" type="button" id="flFanNext" hidden>下一台</button></div></div>
          <div class="fl-room-selection" id="flRoomSelection" hidden><span id="flRoomSelected"></span><label for="flRoomVariant">颜色 <select id="flRoomVariant" class="fl-room-filter"><option value="original">原色</option><option value="pink">樱花粉</option><option value="purple">薰衣草紫</option><option value="mint">薄荷绿</option><option value="blue">天空蓝</option></select></label><button class="fl-room-btn" id="flRoomRemove">收回家具</button><span>拖动摆放，或聚焦房间后按方向键微调。</span></div>
          <p class="fl-room-status" id="flRoomStatus" role="status" aria-live="polite">欢迎回家。点击小橘和它打个招呼吧。</p>
        </div><section class="fl-room-library"><div class="fl-room-library-head"><h4>家具与装饰 <span class="fl-room-sub" id="flRoomFurnitureCount"></span></h4><label class="fl-room-filter-label" for="flRoomFilter">筛选家具 <select class="fl-room-filter" id="flRoomFilter"><option value="recommended">当前场所推荐</option><option value="all">全部家具</option><option value="owned">已拥有</option></select></label></div><div class="fl-room-items" id="flRoomItems"></div><p class="fl-room-help">每个场所赠送基础家具；购买一次即可重复摆放，并可单独调整每件家具的颜色。切换“全部家具”可以自由混搭，收回后仍会保留在已拥有列表。</p></section><section class="fl-wall-gallery" id="flWallGallery" aria-labelledby="flWallTitle"><h4 id="flWallTitle">墙壁与背景 <span class="fl-room-sub" id="flWallCount"></span></h4><p class="fl-room-help">点击喜欢的款式，即可为当前场所更换墙壁。</p><div class="fl-wall-grid" id="flWallGrid"></div></section><aside class="fl-room-sidebar">
          <section class="fl-room-panel"><h4>我的小屋</h4><p class="fl-room-room-summary" id="flRoomSummary"></p><label class="fl-room-label" for="flRoomName">小屋名称</label><input class="fl-room-name" id="flRoomName" maxlength="16" placeholder="给小屋取个名字"><p class="fl-room-help">每个场所的家具位置、墙壁和昼夜设置分别保存，切换场所也会保留布局。</p></section>
          <section class="fl-room-panel" id="flRoomPetPanel"><h4 id="flRoomPetTitle">今天也有小橘陪你</h4><div class="fl-room-pet"><span class="fl-room-pet-icon">🐈</span><div><strong id="flRoomPetNameDisplay">小橘</strong><p id="flRoomPetMood">正在房间里打盹</p></div></div><div class="fl-pet-rename"><label class="fl-room-label" for="flRoomPetName">小猫的名字</label><div class="fl-pet-rename-row"><input class="fl-room-name" id="flRoomPetName" maxlength="12" placeholder="给小猫取个名字"><button class="fl-room-btn" type="button" id="flRoomPetRename">保存名字</button></div></div><div class="fl-room-links"><button class="fl-room-btn" id="flRoomPat">摸摸小橘</button><p class="fl-pet-feedback" id="flPetFeedback" hidden></p><button class="fl-room-btn" data-room-route="statusPage">🐾 宠物与养成 →</button><button class="fl-room-btn" data-room-route="collectionPage">🖼️ 我的收藏 →</button><button class="fl-room-btn" data-room-route="achievementPage">🏆 成就徽章 →</button></div></section>
        </aside></div>

      </div></div>
    </div>`);

  const $ = id => document.getElementById(id);
  const canvas = $('flRoomCanvas'); let ctx = canvas.getContext('2d');
  if (!ctx) { $('flRoomStatus').textContent = '当前浏览器不支持画布，请换一个浏览器试试。'; return; }
  const KEY = 'fl_cottage_v1', W = 900, H = 620;
  const ROOMS = {
    living: {name:'客厅',icon:'🛋️',note:'一起窝着，慢慢过日子',wall:['#f8f0e6','#eee0cd'],floor:'#e6c6a7',line:'#d2ac89',pet:[420,470],starters:['rug','sofa','plant','shelf','frame']},
    bedroom: {name:'卧室',icon:'🛏️',note:'把疲惫留在门外',wall:['#eee8f4','#ddd3e9'],floor:'#d5bfac',line:'#bea38e',pet:[540,520],starters:['bed','nightstand','petbed']},
    dining: {name:'餐厅',icon:'🍽️',note:'好好吃饭，好好生活',wall:['#faf0dd','#eddfbd'],floor:'#dcbf9c',line:'#c3a17d',pet:[230,540],starters:['diningtable','chair','sideboard']},
    kitchen: {name:'厨房',icon:'🍳',note:'今天也有热气腾腾的日常',wall:['#eef3e8','#dce6d6'],floor:'#d3dbce',line:'#b5c2b0',tile:true,pet:[430,540],starters:['counter','fridge']},
    bathroom: {name:'卫生间',icon:'🛁',note:'洗去疲惫，清清爽爽',wall:['#edf5f5','#cfe4e5'],floor:'#bdd5d8',line:'#9ebec2',tile:true,pet:[720,535],starters:['toilet','sink','mirror']},
    balcony: {name:'阳台',icon:'🌿',note:'有风、有花，也有你',wall:['#e3f0f2','#d5e5df'],floor:'#ddcbb5',line:'#c4ac90',pet:[440,530],starters:['bench','flowerbox']}
  };
  const WALLS={
    original:{name:'场所原色'},
    cream:{name:'奶油纯色',day:['#fff6e6','#f2e2ca'],night:['#625a67','#756777']},
    pink:{name:'樱花粉',day:['#fae8e9','#efd0d5'],night:['#685968','#826b79']},
    mint:{name:'薄荷绿',day:['#e8f3e9','#cfe2d4'],night:['#50645f','#687d70']},
    blue:{name:'天空蓝',day:['#e8f3f8','#cde1ee'],night:['#4f5e72','#66768b']},
    stripe:{name:'奶油条纹',day:['#fcf0e2','#eedac4'],night:['#62596a','#786a77'],pattern:'stripe'},
    flower:{name:'温柔碎花',day:['#f8e9e7','#edd8d0'],night:['#66596a','#7c6975'],pattern:'flower'},
    tile:{name:'清新瓷砖',day:['#eff7f4','#d9e9e2'],night:['#50635f','#687b77'],pattern:'tile'},
    lavender:{name:'薰衣草紫',day:['#f1eafa','#ddd0ed'],night:['#5e5874','#766b89']},
    peach:{name:'蜜桃橘',day:['#fff0e5','#f1d1bd'],night:['#6d5b62','#876e70']},
    lemon:{name:'柠檬黄',day:['#fff8df','#f2e6be'],night:['#686154','#827760']},
    cocoa:{name:'暖暖可可',day:['#eee5dc','#dbccbe'],night:['#605957','#766b68']},
    dots:{name:'草莓圆点',day:['#fff0ef','#f2d7d8'],night:['#695a69','#806c7b'],pattern:'dots'},
    gingham:{name:'田园格子',day:['#edf4e9','#d8e7d5'],night:['#52625a','#6b7c6d'],pattern:'gingham'},
    brick:{name:'暖白砖墙',day:['#f9f1e7','#e9dacc'],night:['#625d64','#777074'],pattern:'brick'},
    leaves:{name:'森林绿叶',day:['#edf4e8','#d9e7d3'],night:['#536358','#6a7d6d'],pattern:'leaves'},
    stars:{name:'星光点点',day:['#e9effa','#d6dff1'],night:['#505a77','#68718d'],pattern:'stars'},
    panel:{name:'法式护墙板',day:['#fbf3ec','#eaddd1'],night:['#615b65','#797074'],pattern:'panel'}
  };
  const catalog = [
    {id:'rug',name:'奶油地毯',icon:'🧶',price:0,x:440,y:525,w:290,h:95,rooms:['living','bedroom']},
    {id:'sofa',name:'软软沙发',icon:'🛋️',price:0,x:680,y:440,w:210,h:132,rooms:['living']},
    {id:'plant',name:'窗边绿植',icon:'🪴',price:0,x:135,y:420,w:90,h:140,rooms:['living','balcony']},
    {id:'shelf',name:'成就小架',icon:'🏆',price:0,x:746,y:260,w:155,h:155,wall:true,rooms:['living','bedroom']},
    {id:'frame',name:'收藏相框',icon:'🖼️',price:0,x:440,y:235,w:100,h:125,wall:true,rooms:['living','bedroom','dining']},
    {id:'lamp',name:'暖光落地灯',icon:'💡',price:30,x:800,y:450,w:70,h:180,rooms:['living','bedroom']},
    {id:'table',name:'午后小圆桌',icon:'☕',price:45,x:300,y:460,w:105,h:100,rooms:['living','balcony']},
    {id:'cushion',name:'莓莓坐垫',icon:'🌸',price:20,x:240,y:550,w:100,h:55,rooms:['living','bedroom','balcony']},
    {id:'flowers',name:'一束好心情',icon:'🌷',price:25,x:550,y:465,w:70,h:100,rooms:['living','dining','balcony']},
    {id:'bed',name:'云朵双人床',icon:'🛏️',price:0,x:660,y:445,w:230,h:170,rooms:['bedroom']},
    {id:'nightstand',name:'木质床头柜',icon:'🗄️',price:0,x:460,y:423,w:80,h:95,rooms:['bedroom']},
    {id:'petbed',name:'小猫的软窝',icon:'🐾',price:0,x:260,y:535,w:125,h:65,rooms:['bedroom','living']},
    {id:'wardrobe',name:'藤编衣柜',icon:'🚪',price:70,x:745,y:425,w:140,h:215,rooms:['bedroom']},
    {id:'desk',name:'日光书桌',icon:'✏️',price:55,x:270,y:445,w:155,h:125,rooms:['bedroom','living']},
    {id:'bookcase',name:'满满书柜',icon:'📚',price:65,x:770,y:430,w:130,h:210,rooms:['living','bedroom']},
    {id:'clock',name:'静音挂钟',icon:'🕰️',price:15,x:545,y:210,w:70,h:90,wall:true,rooms:['living','dining','kitchen']},
    {id:'wallart',name:'山野挂画',icon:'🏞️',price:30,x:545,y:235,w:145,h:115,wall:true,rooms:['living','bedroom','dining']},
    {id:'diningtable',name:'原木餐桌',icon:'🍽️',price:0,x:545,y:460,w:220,h:135,rooms:['dining']},
    {id:'chair',name:'弯背餐椅',icon:'🪑',price:0,x:340,y:460,w:75,h:125,rooms:['dining','bedroom']},
    {id:'sideboard',name:'奶油餐边柜',icon:'🗃️',price:0,x:755,y:420,w:150,h:130,rooms:['dining']},
    {id:'teacart',name:'下午茶推车',icon:'🫖',price:40,x:200,y:460,w:100,h:125,rooms:['dining','living','balcony']},
    {id:'fridge',name:'薄荷冰箱',icon:'🧊',price:0,x:770,y:425,w:125,h:220,rooms:['kitchen']},
    {id:'counter',name:'清新料理台',icon:'🥣',price:0,x:500,y:430,w:240,h:140,rooms:['kitchen']},
    {id:'stove',name:'双灶烹饪台',icon:'🍳',price:60,x:220,y:430,w:145,h:150,rooms:['kitchen']},
    {id:'microwave',name:'复古微波炉',icon:'📻',price:35,x:650,y:435,w:100,h:85,rooms:['kitchen']},
    {id:'toilet',name:'圆圆马桶',icon:'🚽',price:0,x:240,y:435,w:100,h:145,rooms:['bathroom']},
    {id:'sink',name:'洗漱台',icon:'🚰',price:0,x:550,y:435,w:130,h:140,rooms:['bathroom']},
    {id:'mirror',name:'圆角浴室镜',icon:'🪞',price:0,x:550,y:230,w:100,h:135,wall:true,rooms:['bathroom','bedroom']},
    {id:'bathtub',name:'泡泡浴缸',icon:'🛁',price:75,x:360,y:490,w:235,h:135,rooms:['bathroom']},
    {id:'shower',name:'雨幕淋浴间',icon:'🚿',price:60,x:765,y:435,w:145,h:230,rooms:['bathroom']},
    {id:'towelrack',name:'暖暖毛巾架',icon:'🧺',price:20,x:735,y:250,w:105,h:110,wall:true,rooms:['bathroom']},
    {id:'washer',name:'滚筒洗衣机',icon:'🫧',price:65,x:185,y:440,w:120,h:150,rooms:['bathroom','balcony']},
    {id:'bench',name:'阳光长椅',icon:'🪑',price:0,x:670,y:455,w:200,h:125,rooms:['balcony']},
    {id:'flowerbox',name:'花开小花箱',icon:'🌼',price:0,x:175,y:435,w:145,h:115,rooms:['balcony']},
    {id:'hangingplant',name:'垂吊绿萝',icon:'🌱',price:25,x:710,y:225,w:85,h:135,wall:true,rooms:['balcony','living','kitchen']},
    {id:'cattree',name:'小猫爬爬架',icon:'🐈',price:50,x:200,y:455,w:130,h:195,rooms:['living','balcony','bedroom']},
    {id:'tv',name:'复古电视',icon:'📺',price:0,x:560,y:420,w:130,h:110,rooms:['living','bedroom']},
    {id:'sidetable',name:'小边几',icon:'🪵',price:0,x:300,y:450,w:80,h:90,rooms:['living','bedroom','balcony']},
    {id:'vase',name:'清晨花瓶',icon:'💐',price:0,x:370,y:425,w:55,h:90,rooms:['living','dining','bedroom']},
    {id:'books',name:'床边小书堆',icon:'📚',price:0,x:355,y:420,w:65,h:65,rooms:['bedroom','living']},
    {id:'kettle',name:'暖心水壶',icon:'🫖',price:0,x:360,y:420,w:65,h:65,rooms:['kitchen','dining']},
    {id:'bathmat',name:'柔软浴室垫',icon:'🧼',price:0,x:430,y:545,w:130,h:50,rooms:['bathroom']},
    {id:'basket',name:'藤编收纳篮',icon:'🧺',price:0,x:810,y:445,w:75,h:70,rooms:['bathroom','bedroom','balcony']},
    {id:'smallplant',name:'迷你盆栽',icon:'🌱',price:0,x:565,y:425,w:60,h:75,rooms:['balcony','living','kitchen','dining']},
    {id:'poster',name:'小花挂画',icon:'🌼',price:0,x:650,y:230,w:90,h:100,wall:true,rooms:['living','bedroom','dining','bathroom']},
    {id:'sconce',name:'星星壁灯',icon:'✨',price:0,x:745,y:215,w:70,h:85,wall:true,rooms:['bedroom','living','balcony']},
    {id:'fan',name:'微风电扇',icon:'🌀',price:30,x:140,y:470,w:85,h:160,rooms:['living','bedroom','dining','balcony']},
    {id:'armchair',name:'午后单人椅',icon:'🛋️',price:0,x:690,y:455,w:145,h:135,rooms:['living','bedroom','balcony']},
    {id:'coatrack',name:'原木衣帽架',icon:'🧥',price:0,x:165,y:445,w:95,h:180,rooms:['living','bedroom']},
    {id:'teddybear',name:'软绵绵小熊',icon:'🧸',price:0,x:360,y:535,w:85,h:100,rooms:['bedroom','living']},
    {id:'petbowls',name:'猫咪饭碗',icon:'🥣',price:0,x:310,y:545,w:110,h:45,rooms:['living','kitchen','dining','balcony']},
    {id:'moonmobile',name:'月亮星星挂饰',icon:'🌙',price:0,x:655,y:220,w:100,h:125,wall:true,rooms:['bedroom','living']},
    {id:'spicerack',name:'厨房调味架',icon:'🧂',price:0,x:605,y:235,w:135,h:95,wall:true,rooms:['kitchen','dining']},
    {id:'bathwallrack',name:'浴室收纳架',icon:'🧴',price:0,x:715,y:230,w:120,h:115,wall:true,rooms:['bathroom']},
    {id:'gardenlantern',name:'暖光小提灯',icon:'🏮',price:0,x:230,y:525,w:70,h:100,rooms:['balcony','living','bedroom']}
  ];
  const lookup = Object.fromEntries(catalog.map(x=>[x.id,x]));
  const current = () => state.rooms[state.room];
  const roomInfo = () => ROOMS[state.room];
  const VARIANTS={original:{name:'原色',filter:'none'},pink:{name:'樱花粉',filter:'sepia(.65) saturate(1.7) hue-rotate(290deg)'},purple:{name:'薰衣草紫',filter:'sepia(.65) saturate(1.6) hue-rotate(215deg)'},mint:{name:'薄荷绿',filter:'sepia(.65) saturate(1.6) hue-rotate(75deg)'},blue:{name:'天空蓝',filter:'sepia(.65) saturate(1.6) hue-rotate(150deg)'}};
  let uidCounter=0;function newUid(){return (globalThis.crypto?.randomUUID?.()||('room-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+(++uidCounter)));}
  const PRESETS={
    living:[['rug',440,530],['sofa',680,445],['plant',130,430],['shelf',750,250],['frame',430,235],['tv',540,425],['sidetable',300,450],['smallplant',300,410],['poster',580,220],['petbed',235,535]],
    bedroom:[['bed',660,445],['nightstand',470,425],['petbed',250,535],['books',365,420],['poster',610,220],['sconce',765,210],['basket',160,445],['smallplant',470,356]],
    dining:[['diningtable',520,460],['chair',340,465],['chair',690,465],['sideboard',775,420],['vase',775,390],['poster',580,220],['smallplant',135,430],['basket',180,450]],
    kitchen:[['counter',500,430],['fridge',770,425],['sidetable',260,450],['kettle',260,410],['smallplant',155,430],['basket',650,445],['poster',620,220]],
    bathroom:[['toilet',240,435],['sink',550,435],['mirror',550,230],['bathmat',420,545],['basket',805,445],['smallplant',145,430],['poster',730,220]],
    balcony:[['bench',670,455],['flowerbox',175,435],['sidetable',350,455],['smallplant',350,415],['basket',780,455],['petbed',220,535],['sconce',760,200]]
  };
  function makeItem(id,x,y,variant='original',uid=newUid()){return bound({id,uid,variant,x,y});}
  const itemList=entries=>entries.map(([id,x,y])=>makeItem(id,x,y));
  function petPosition(id,value){const fallback=ROOMS[id].pet;return {x:Math.max(72,Math.min(828,Number.isFinite(value?.x)?value.x:fallback[0])),y:Math.max(430,Math.min(550,Number.isFinite(value?.y)?value.y:fallback[1]))};}
  const defaults=()=>({version:4,name:'小橘的温暖小屋',petName:'小橘',room:'living',owned:catalog.filter(x=>!x.price).map(x=>x.id),rooms:Object.fromEntries(Object.keys(ROOMS).map(id=>[id,{night:false,wall:'original',pet:petPosition(id),items:itemList(PRESETS[id])}]))});
  function normalize(raw){
    const base=defaults();if(!raw||![1,2,3,4].includes(raw.version))return base;
    base.name=typeof raw.name==='string'?raw.name.slice(0,16):base.name;base.petName=typeof raw.petName==='string'?(raw.petName.trim().slice(0,12)||'小橘'):'小橘';base.owned=[...new Set([...base.owned,...(Array.isArray(raw.owned)?raw.owned:[]).filter(id=>Object.hasOwn(lookup,id))])];
    function readItems(items,fallback){if(!Array.isArray(items))return fallback;const seen=new Set();return items.filter(x=>x&&Object.hasOwn(lookup,x.id)&&base.owned.includes(x.id)).map(x=>{let uid=typeof x.uid==='string'&&x.uid.length<100&&x.uid?x.uid:newUid();if(seen.has(uid))uid=newUid();seen.add(uid);const item=makeItem(x.id,Number.isFinite(x.x)?x.x:lookup[x.id].x,Number.isFinite(x.y)?x.y:lookup[x.id].y,Object.hasOwn(VARIANTS,x.variant)?x.variant:'original',uid);if(x.id==='fan')item.running=x.running===true;return item;});}
    if(raw.version===1){base.rooms.living={night:raw.night===true,wall:'original',pet:petPosition('living',raw.pet),items:readItems(raw.items,base.rooms.living.items)};}
    else{base.room=Object.hasOwn(ROOMS,raw.room)?raw.room:'living';Object.keys(ROOMS).forEach(id=>{const saved=raw.rooms&&raw.rooms[id];if(saved&&typeof saved==='object')base.rooms[id]={night:saved.night===true,wall:Object.hasOwn(WALLS,saved.wall)?saved.wall:'original',pet:petPosition(id,saved.pet),items:readItems(saved.items,base.rooms[id].items)};});}
    // 只修复旧版未移动过的卧室预设，其他家具和自行摆放的盆栽保持原样。
    if(raw.version<4){const items=base.rooms.bedroom.items,plants=items.filter(x=>x.id==='smallplant'&&x.x===470&&x.y===405);if(plants.length===1&&items.some(x=>x.id==='nightstand'&&x.x===470&&x.y===425))plants[0].y=356;}
    return base;
  }
  function bound(item) {const def=lookup[item.id],minY=def.wall?150:item.id==='smallplant'?300:405;return {...item,x:Math.max(def.w/2+24,Math.min(W-def.w/2-24,item.x)),y:Math.max(minY,Math.min(def.wall?305:565,item.y))};}

  let state;try{const raw=JSON.parse(localStorage.getItem(KEY));state=normalize(raw);if(raw&&[1,2,3].includes(raw.version)){try{const backupKey='fl_cottage_backup_v'+raw.version;if(!localStorage.getItem(backupKey))localStorage.setItem(backupKey,JSON.stringify(raw));}catch{}}}catch{state=defaults();}
  let edit=false, selected=null, fanUid=null, drag=null, catSelected=false, catDrag=null, patUntil=0, raf=0, lastFrame=0;
  const catMotion={walking:false,dir:1,last:0,until:0};
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function say(message){$('flRoomStatus').textContent=message;}
  function save(announce=false) {try{localStorage.setItem(KEY,JSON.stringify(state));if(announce)say('布局已保存，下次回来还是熟悉的样子。');return true;}catch{say('浏览器未能保存布局，请检查是否允许网站存储数据。');return false;}}
  function wallet(){return typeof bpGetCoins==='function'?bpGetCoins():0;}
  function refreshInfo(){ $('flRoomCoins').textContent='金币 · '+wallet(); const away=['pet_school_data','pet_play_data','pet_work_data','pet_explore_data'].some(key=>typeof lsGet==='function'&&lsGet(key,null));$('flRoomPetMood').textContent=away?'正在外出，小屋替它留着灯':('亲密度 '+(typeof lsGet==='function'?lsGet('pet_affection',50):50)+' · 点一下和它打招呼');}
  function updateFanControl(){const fans=current().items.filter(x=>x.id==='fan');let item=fans.find(x=>x.uid===fanUid);if(!item){item=fans[0];fanUid=item?.uid||null;}const wrap=$('flFanControls'),toggle=$('flFanToggle'),next=$('flFanNext');wrap.hidden=!item;if(!item)return;const n=fans.findIndex(x=>x.uid===item.uid)+1,prefix=fans.length>1?'风扇 '+n+'/'+fans.length+' · ':'';toggle.textContent=prefix+(item.running?'关闭':'开启')+'电风扇';toggle.setAttribute('aria-pressed',String(!!item.running));toggle.setAttribute('aria-label',prefix+(item.running?'关闭':'开启')+'电风扇'+(item.running&&reduced?'，当前已减少动画':''));next.hidden=fans.length<2;wrap.classList.toggle('is-single',fans.length<2);}
  $('flFanToggle').addEventListener('click',()=>{const fan=current().items.find(x=>x.uid===fanUid&&x.id==='fan');if(!fan)return;fan.running=!fan.running;const saved=save();updateFanControl();draw();if(saved)say(fan.running?(reduced?'电风扇已开启，系统设置为减少动画。':'电风扇已开启，扇叶开始旋转。'):'电风扇已关闭。');});
  $('flFanNext').addEventListener('click',()=>{const fans=current().items.filter(x=>x.id==='fan');if(fans.length<2)return;const next=(fans.findIndex(x=>x.uid===fanUid)+1)%fans.length;fanUid=fans[next].uid;updateFanControl();say('已选择第 '+(next+1)+' 台电风扇。');});
  function selection(){const item=current().items.find(x=>x.uid===selected);$('flRoomSelection').hidden=!edit||!item;$('flRoomSelected').textContent=item?'已选中：'+lookup[item.id].name:'';if(item)$('flRoomVariant').value=item.variant;}
  function setEdit(value){edit=value;if(!value)catSelected=false;catMotion.walking=false;catMotion.last=0;$('flRoomScene').classList.toggle('is-edit',edit);$('flRoomEdit').textContent=edit?'完成布置':'布置房间';$('flRoomEdit').setAttribute('aria-pressed',String(edit));selection();draw();}
  function renderRooms(){
    const host=$('flRoomTabs');host.replaceChildren();Object.entries(ROOMS).forEach(([id,info])=>{const button=document.createElement('button');button.type='button';button.className='fl-room-tab'+(state.room===id?' is-active':'');button.id='flRoomTab-'+id;button.role='tab';button.setAttribute('aria-controls','flRoomScene');button.setAttribute('aria-selected',String(state.room===id));button.tabIndex=state.room===id?0:-1;button.textContent=info.icon+' '+info.name;button.addEventListener('click',()=>switchRoom(id));button.addEventListener('keydown',e=>{const ids=Object.keys(ROOMS),at=ids.indexOf(id);let next;if(e.key==='ArrowRight')next=ids[(at+1)%ids.length];if(e.key==='ArrowLeft')next=ids[(at+ids.length-1)%ids.length];if(e.key==='Home')next=ids[0];if(e.key==='End')next=ids.at(-1);if(next){e.preventDefault();switchRoom(next);$('flRoomTab-'+next).focus();}});host.append(button);});
    $('flRoomScene').setAttribute('aria-labelledby','flRoomTab-'+state.room);canvas.setAttribute('aria-label','我的小屋 · '+roomInfo().name+'，使用下方家具列表进行布置');updateRoomCount();
  }
  function updateRoomCount(){ $('flRoomSummary').textContent='当前：'+roomInfo().name+' · 已摆放 '+current().items.length+' 件家具'; }
  function switchRoom(id){
    if(!Object.hasOwn(ROOMS,id)||state.room===id)return;
    if(drag){const pointer=drag.pointer;drag=null;if(canvas.hasPointerCapture?.(pointer))canvas.releasePointerCapture(pointer);}
    if(catDrag){const pointer=catDrag.pointer;catDrag=null;if(canvas.hasPointerCapture?.(pointer))canvas.releasePointerCapture(pointer);}
    state.room=id;selected=null;catSelected=false;catMotion.walking=false;catMotion.last=0;catMotion.until=0;patUntil=0;$('flRoomFilter').value='recommended';selection();renderRooms();light();buildWallCards();wallControl();library();save();draw();say('来到了'+roomInfo().name+'。每个场所的家具、墙壁和昼夜设置会分别保存。');
  }
  function library(){
    const host=$('flRoomItems'),filter=$('flRoomFilter').value;host.replaceChildren();
    const visible=catalog.filter(def=>filter==='all'||filter==='owned'&&state.owned.includes(def.id)||filter==='recommended'&&def.rooms.includes(state.room));
    $('flRoomFurnitureCount').textContent=visible.length+' 种家具';
    visible.forEach(def=>{const owned=state.owned.includes(def.id),count=current().items.filter(x=>x.id===def.id).length,placed=count>0,button=document.createElement('button');button.type='button';button.className='fl-room-item'+(placed?' is-placed':'');button.setAttribute('aria-label',def.name+'，'+(!owned?def.price+' 金币购买':'添加一件'));button.innerHTML='<span class="fl-room-item-icon" aria-hidden="true">'+def.icon+'</span><strong>'+def.name+'</strong><small>'+(!owned?def.price+' 金币 · 购买':placed?'已摆放 '+count+' 件 · 添加':def.price?'已拥有 · 添加':'免费 · 添加')+'</small>';
      button.addEventListener('click',()=>{
        if(current().items.length>=100){say('这个场所已摆放 100 件家具，请先收回一些。');return;}
        let purchased=false;
        if(!state.owned.includes(def.id)){
          if(typeof bpSpendCoins!=='function'||wallet()<def.price){say('金币不足，还需要 '+Math.max(0,def.price-wallet())+' 金币。');return;}
          const next=normalize({...state,owned:[...state.owned,def.id]});try{localStorage.setItem(KEY,JSON.stringify(next));}catch{say('无法保存购买记录，请检查浏览器存储设置。');return;}
          if(!bpSpendCoins(def.price,'cottage')){save();say('金币余额发生变化，请重试。');return;}state=next;purchased=true;
        }
        const count=current().items.filter(x=>x.id===def.id).length,offset=count?((count%5)-2)*28:0;const item=makeItem(def.id,def.x+offset,def.y+(count%3)*18);current().items.push(item);catSelected=false;selected=item.uid;if(item.id==='fan')fanUid=item.uid;setEdit(true);const saved=save();library();refreshInfo();draw();if(saved)say(purchased?'已购买'+def.name+'，花费 '+def.price+' 金币，以后可重复添加。':'已添加'+def.name+'，可拖动位置并调整颜色。');
      });host.append(button);
    });updateRoomCount();updateFanControl();
  }

  // 所有家具均为画布矢量绘制，拍照不依赖图片服务或截图库。
  function rect(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
  function ellipse(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
  function line(x1,y1,x2,y2,color,width=2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function text(value,x,y,size,color,weight=500){ctx.fillStyle=color;ctx.font=weight+' '+size+'px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.fillText(value,x,y);}
  function shadow(x,y,w){ellipse(x,y,w,10,'rgba(87,61,39,.12)');}
  function wallColors(){const info=roomInfo(),style=WALLS[current().wall]||WALLS.original;return current().night?(style.night||['#514e66','#6b6175']):(style.day||info.wall);}
  function wallPattern(id=current().wall,n=current().night){
    const style=WALLS[id]||WALLS.original,pattern=style.pattern;
    if(!pattern&&!(id==='original'&&roomInfo().tile))return;
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,361);ctx.clip();
    if(pattern==='stripe'){ctx.fillStyle=n?'rgba(255,255,255,.045)':'rgba(255,255,255,.22)';for(let x=0;x<W;x+=100)ctx.fillRect(x,0,46,361);}
    else if(pattern==='flower'){
      for(let y=30;y<361;y+=62)for(let x=35+(Math.floor(y/62)%2)*42;x<W;x+=84){
        const petals=n?'rgba(240,210,215,.22)':'rgba(211,139,145,.32)',center=n?'rgba(255,228,190,.3)':'rgba(222,175,112,.5)';
        ellipse(x-4,y,3,4,petals);ellipse(x+4,y,3,4,petals);ellipse(x,y-4,4,3,petals);ellipse(x,y+4,4,3,petals);ellipse(x,y,2,2,center);
      }
    }else if(pattern==='dots'){for(let y=24;y<361;y+=48)for(let x=25+(Math.floor(y/48)%2)*24;x<W;x+=48)ellipse(x,y,4,4,n?'rgba(255,230,230,.18)':'rgba(207,119,131,.27)');}
    else if(pattern==='gingham'){ctx.fillStyle=n?'rgba(230,255,230,.045)':'rgba(135,178,145,.12)';for(let x=0;x<W;x+=84)ctx.fillRect(x,0,34,361);for(let y=0;y<361;y+=84)ctx.fillRect(0,y,W,34);}
    else if(pattern==='brick'){const color=n?'rgba(255,255,255,.1)':'rgba(171,145,126,.2)';for(let row=0,y=0;y<361;row++,y+=48){line(0,y,W,y,color,1);for(let x=row%2?0:55;x<W;x+=110)line(x,y,x,y+48,color,1);}}
    else if(pattern==='leaves'){for(let y=26;y<361;y+=68)for(let x=35+(Math.floor(y/68)%2)*40;x<W;x+=80){const color=n?'rgba(218,239,210,.2)':'rgba(126,166,126,.3)';line(x,y+8,x,y-7,color,1.5);ellipse(x-4,y-3,4,2.5,color);ellipse(x+4,y-7,4,2.5,color);}}
    else if(pattern==='stars'){for(let y=24;y<361;y+=70)for(let x=35+(Math.floor(y/70)%2)*43;x<W;x+=86){const color=n?'rgba(255,245,213,.43)':'rgba(141,163,200,.35)';line(x-5,y,x+5,y,color,1.5);line(x,y-5,x,y+5,color,1.5);ellipse(x+13,y+10,1.5,1.5,color);}}
    else if(pattern==='panel'){const color=n?'rgba(255,255,255,.11)':'rgba(179,155,140,.26)';for(let x=22;x<W;x+=145)rect(x,25,112,300,5,null,color);}
    else{const color=n?'rgba(210,230,225,.1)':'rgba(140,172,164,.18)';for(let y=0;y<370;y+=48)line(0,y,W,y,color,1);for(let x=0;x<W;x+=75)line(x,0,x,370,color,1);}
    ctx.restore();
  }
  function room() {
    const n=current().night,info=roomInfo(),colors=wallColors();ctx.clearRect(0,0,W,H);const wall=ctx.createLinearGradient(0,0,0,400);wall.addColorStop(0,colors[0]);wall.addColorStop(1,colors[1]);ctx.fillStyle=wall;ctx.fillRect(0,0,W,H);wallPattern();
    ctx.fillStyle=n?'#645465':info.floor;ctx.fillRect(0,374,W,246);
    if(info.tile){for(let y=397;y<620;y+=47)line(0,y,W,y,n?'#756373':info.line,1);for(let x=0;x<W;x+=85)line(x,374,x,620,n?'#756373':info.line,1);}
    else{for(let row=0,y=397;y<620;row++,y+=39){line(0,y,W,y,n?'#756373':info.line,1);for(let x=(row%2?60:170);x<W;x+=240)line(x,y-23,x,y,n?'#756373':info.line,1);}}
    rect(0,361,W,16,0,n?'#a28b86':info.tile?'#a8c1b7':'#cbaa8b');rect(0,361,W,5,0,n?'#b39e96':info.tile?'#deebe1':'#f5ddc3');
    if(state.room==='balcony'){
      rect(40,117,820,220,10,n?'#303e68':'#c1dce0');ellipse(740,160,25,25,n?'#f8e9bb':'#fff1ba');
      if(n){[110,270,460,620,805].forEach((x,i)=>text('✦',x,158+(i%2)*48,14,'#e1e8ff'));}
      else{ellipse(190,163,70,14,'#f8fbf1');ellipse(550,190,62,12,'#f8fbf1');ctx.fillStyle='#abc0ad';ctx.beginPath();ctx.moveTo(40,310);ctx.quadraticCurveTo(300,220,510,310);ctx.quadraticCurveTo(700,230,860,310);ctx.lineTo(860,337);ctx.lineTo(40,337);ctx.fill();}
      rect(30,328,840,13,4,n?'#a89992':'#d1bba0');for(let x=60;x<=840;x+=65)rect(x,337,7,25,1,n?'#a89992':'#d1bba0');
    } else {
      const bath=state.room==='bathroom';rect(77,116,212,192,14,n?'#ae9286':info.tile?'#a4bdb0':'#d0ab87');rect(86,125,194,173,8,n?'#303e68':bath?'#d4e8e6':'#b9dae1');
      ctx.save();ctx.beginPath();ctx.rect(88,127,190,169);ctx.clip();ellipse(232,160,23,23,n?'#fff2c1':'#fff0b4');
      if(n){[[112,145],[167,133],[201,181],[126,203],[257,223]].forEach(([x,y])=>text('✦',x,y,12,'#dce8ff'));}
      else if(!bath){ellipse(126,174,32,10,'#f8fcf9');ellipse(155,174,22,10,'#f8fcf9');ctx.fillStyle='#b8c5a4';ctx.beginPath();ctx.moveTo(88,263);ctx.quadraticCurveTo(160,204,278,263);ctx.lineTo(278,300);ctx.lineTo(88,300);ctx.fill();}
      if(bath){ctx.fillStyle=n?'rgba(200,223,228,.16)':'rgba(244,253,246,.64)';ctx.fillRect(88,125,190,173);for(let y=140;y<300;y+=16)line(88,y,278,y,n?'rgba(210,230,232,.1)':'rgba(255,255,255,.5)',3);}
      ctx.restore();rect(177,125,8,173,0,n?'#ae9286':info.tile?'#a4bdb0':'#d0ab87');rect(86,211,194,7,0,n?'#ae9286':info.tile?'#a4bdb0':'#d0ab87');rect(65,298,237,12,5,n?'#b49a8f':info.tile?'#bdd3c5':'#e0b99a');
      if(state.room==='bedroom'){rect(60,115,32,195,9,n?'#948096':'#c9b8d0');rect(272,115,32,195,9,n?'#948096':'#c9b8d0');line(55,112,309,112,n?'#b9a4a5':'#c7b3aa',5);[68,80,280,292].forEach(x=>line(x,130,x,298,n?'#a18aa4':'#bba6c5',2));}
      if(!info.tile){ctx.fillStyle=n?'rgba(241,206,139,.04)':'rgba(255,244,201,.24)';ctx.beginPath();ctx.moveTo(88,310);ctx.lineTo(278,310);ctx.lineTo(490,550);ctx.lineTo(150,550);ctx.fill();}
    }
    if(state.room==='dining'){line(535,112,535,172,n?'#b19a8b':'#bdab91',3);ctx.fillStyle=n?'#f6d9a0':'#dbc496';ctx.beginPath();ctx.moveTo(520,172);ctx.lineTo(550,172);ctx.lineTo(575,205);ctx.lineTo(495,205);ctx.closePath();ctx.fill();ellipse(535,205,40,6,n?'#ffebbf':'#f5e8c9');}
    text('MAPLE  /  '+info.name,W/2,43,12,n?'#d3c2c5':'#a58b7a',600);text(state.name||'我的小屋',W/2,75,22,n?'#f3e4d8':'#695548',600);text(info.note,W/2,98,11,n?'#d3c2c5':'#a58b7a');
    text('枫铃小屋 · '+info.name+' · '+(n?'晚安，好梦':'慢慢布置，慢慢喜欢'),W/2,601,12,n?'#dfc8c2':'#9c7c64');
  }

  // 家具图形形状各不相同：在透明画布上测量实际像素，再共享给选择框与命中判断。
  const furnitureBoundsCache=new Map();let measuringFurniture=false,measurementCanvas=null,measurementContext=null;
  function furnitureBounds(id){
    if(furnitureBoundsCache.has(id))return furnitureBoundsCache.get(id);
    const def=lookup[id],fallback={left:-def.w/2,top:-def.h+30,right:def.w/2,bottom:40};
    let result=fallback,previous=ctx;
    try{
      if(!measurementCanvas){measurementCanvas=document.createElement('canvas');measurementCanvas.width=512;measurementCanvas.height=512;measurementContext=measurementCanvas.getContext('2d',{willReadFrequently:true});}
      if(!measurementContext)return fallback;
      ctx=measurementContext;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,512,512);ctx.setTransform(1,0,0,1,256,256);measuringFurniture=true;
      furniture({id,uid:'__bounds_measure__',x:0,y:0,variant:'original',running:false},0);
      const pixels=ctx.getImageData(0,0,512,512).data;let left=512,top=512,right=-1,bottom=-1;
      for(let y=0;y<512;y++)for(let x=0;x<512;x++){if(pixels[(y*512+x)*4+3]>2){if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;}}
      if(right>=left&&bottom>=top)result={left:left-256,top:top-256,right:right+1-256,bottom:bottom+1-256};
    }catch(error){result=fallback;}finally{measuringFurniture=false;ctx=previous;}
    furnitureBoundsCache.set(id,result);return result;
  }
  function furniture(item,time) {
    ctx.save();ctx.translate(item.x,item.y);
    ctx.filter=VARIANTS[item.variant]?.filter||'none';
    switch(item.id){
      case 'rug':ellipse(0,0,145,47,'#c6a592');ellipse(0,-2,135,40,'#f6e8cf');ctx.strokeStyle='#d9c3a3';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-2,121,30,0,0,Math.PI*2);ctx.stroke();break;
      case 'sofa':shadow(0,20,105);rect(-86,-67,172,68,20,'#b2b49a');rect(-85,-59,170,63,18,'#c4c7aa');rect(-94,-22,188,45,14,'#a6aa8d');rect(-79,-25,75,31,9,'#d5d5b8');rect(3,-25,75,31,9,'#d5d5b8');rect(-104,-40,27,61,12,'#b7bc9e');rect(77,-40,27,61,12,'#b7bc9e');rect(-75,20,10,15,2,'#987759');rect(65,20,10,15,2,'#987759');rect(-63,-58,36,35,9,'#e9d4bc');rect(35,-54,32,31,8,'#dfbdaf');break;
      case 'plant':shadow(0,18,38);rect(-21,-23,42,43,8,'#bc9279');rect(-25,-28,50,12,4,'#d3aa8d');line(0,-25,0,-102,'#728269',5);[[-21,-56,-.5],[19,-75,.6],[-16,-94,-.6],[17,-108,.6]].forEach(([x,y,r])=>{ctx.save();ctx.translate(x,y);ctx.rotate(r);ellipse(0,0,14,25,'#8eaa83');ctx.restore();});break;
      case 'shelf':rect(-78,-75,156,151,9,'#d4ae89');rect(-68,-65,136,131,3,'#f0ddc2');rect(-78,-7,156,10,0,'#bd956e');rect(-78,62,156,13,2,'#bd956e');rect(-7,-65,8,127,0,'#d4ae89');
        rect(-50,-46,30,22,5,'#d5ad58');rect(-38,-28,7,15,0,'#c8973e');rect(-47,-16,24,5,2,'#b7893d');line(-53,-43,-57,-30,'#b7893d',3);line(-17,-43,-13,-30,'#b7893d',3);
        ['#b5b7a1','#c5907f','#b1b6c3'].forEach((c,i)=>rect(13+i*12,-48,10,39,2,c));rect(-54,17,28,40,4,'#b3b5c9');text('✦',-40,44,20,'#fff0ca');text(String(typeof lsGet==='function'?(lsGet('achievements_claimed',[])||[]).length:0),35,43,21,'#9e7b51',700);break;
      case 'frame':rect(-51,-63,102,126,7,'#b48b6e');rect(-44,-56,88,112,2,'#f6ebdc');text('🍁',0,0,36,'#ae7d62');text('我的收藏',0,35,12,'#9a7c68');break;
      case 'lamp':shadow(0,21,33);ellipse(0,17,31,9,'#b19a7e');rect(-4,-126,8,141,3,'#b49c7b');ctx.fillStyle=current().night?'#ffdfa0':'#edce9a';ctx.beginPath();ctx.moveTo(-22,-151);ctx.lineTo(22,-151);ctx.lineTo(37,-104);ctx.lineTo(-37,-104);ctx.closePath();ctx.fill();if(current().night&&!measuringFurniture){const glow=ctx.createRadialGradient(0,-117,5,0,-117,100);glow.addColorStop(0,'rgba(255,223,150,.22)');glow.addColorStop(1,'rgba(255,223,150,0)');ctx.fillStyle=glow;ctx.fillRect(-100,-217,200,200);}break;
      case 'table':shadow(0,20,55);line(-30,-10,-40,29,'#af8764',8);line(30,-10,40,29,'#af8764',8);ellipse(0,-12,53,23,'#be9674');ellipse(0,-18,53,22,'#e3c4a2');rect(-10,-47,22,25,5,'#f7eee0');ctx.beginPath();ctx.arc(14,-36,8,0,Math.PI*2);ctx.strokeStyle='#f7eee0';ctx.lineWidth=4;ctx.stroke();ellipse(0,-45,8,3,'#a98264');break;
      case 'cushion':shadow(0,11,51);ellipse(0,0,49,23,'#be9099');ellipse(0,-6,48,21,'#deb1b6');text('✿',0,2,21,'#f7dfd8');break;
      case 'flowers':shadow(0,17,28);rect(-15,-31,30,47,10,'#b6c8c5');[-16,0,16].forEach((x,i)=>{line(0,-25,x,-66-i%2*13,'#8b9f7c',3);ellipse(x,-66-i%2*13,11,15,['#d69c9d','#e8c796','#c6afca'][i]);});break;
      case 'bed':
        // 床头靠墙，床垫和被子向前展开，露出床沿与床脚。
        shadow(0,43,122);
        rect(-96,30,12,22,4,'#9c806c');rect(84,30,12,22,4,'#9c806c');
        rect(-112,-108,224,65,18,'#ab92af');rect(-103,-100,206,46,12,'#c4aec5');
        rect(-105,-65,210,101,12,'#e7d7d1');
        ctx.fillStyle='#f6ebe4';ctx.beginPath();ctx.moveTo(-98,-72);ctx.quadraticCurveTo(-100,-78,-90,-78);ctx.lineTo(90,-78);ctx.quadraticCurveTo(100,-78,98,-72);ctx.lineTo(110,20);ctx.quadraticCurveTo(110,32,99,32);ctx.lineTo(-99,32);ctx.quadraticCurveTo(-110,32,-110,20);ctx.closePath();ctx.fill();
        rect(-91,-69,82,30,10,'#fff8ef');rect(9,-69,82,30,10,'#fff8ef');
        line(-82,-64,-19,-64,'#f5e7df',2);line(18,-64,81,-64,'#f5e7df',2);
        ctx.fillStyle='#c8b5d1';ctx.beginPath();ctx.moveTo(-101,-27);ctx.quadraticCurveTo(0,-20,101,-27);ctx.lineTo(110,19);ctx.quadraticCurveTo(111,32,98,32);ctx.lineTo(-98,32);ctx.quadraticCurveTo(-111,32,-110,19);ctx.closePath();ctx.fill();
        ctx.fillStyle='#ded0e2';ctx.beginPath();ctx.moveTo(-101,-27);ctx.quadraticCurveTo(0,-20,101,-27);ctx.lineTo(103,-15);ctx.quadraticCurveTo(0,-8,-103,-15);ctx.closePath();ctx.fill();
        ctx.strokeStyle='#b9a1c2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-77,12);ctx.quadraticCurveTo(0,18,77,12);ctx.stroke();
        rect(-106,30,212,9,4,'#b59cb8');break;
      case 'nightstand':shadow(0,21,44);rect(-39,-49,78,69,7,'#c6a887');rect(-42,-55,84,10,4,'#ead1ac');rect(-32,-38,64,24,3,'#ddc3a1');ellipse(0,-26,3,3,'#a58868');rect(-32,-6,64,21,3,'#ddc3a1');ellipse(0,4,3,3,'#a58868');rect(-28,19,7,10,2,'#a58868');rect(21,19,7,10,2,'#a58868');break;
      case 'petbed':shadow(0,15,64);ellipse(0,2,62,27,'#bca999');ellipse(0,-3,54,23,'#efe2cf');ellipse(0,-1,37,14,'#d9c3b1');text('🐾',0,5,16,'#a0826d');break;
      case 'wardrobe':shadow(0,25,75);rect(-68,-170,136,194,10,'#bc9d7c');rect(-60,-161,56,173,6,'#dfc7a5');rect(4,-161,56,173,6,'#dfc7a5');for(let i=0;i<5;i++){line(-52+i*9,-152,-52+i*9,2,'#d3b68e',2);line(12+i*9,-152,12+i*9,2,'#d3b68e',2);}rect(-13,-87,4,29,2,'#94795f');rect(9,-87,4,29,2,'#94795f');break;
      case 'desk':shadow(0,25,80);rect(-72,-55,12,82,3,'#bc9973');rect(60,-55,12,82,3,'#bc9973');rect(-80,-65,160,14,4,'#d8bb95');rect(20,-48,45,26,4,'#ead1ad');ellipse(42,-35,3,3,'#af8a65');rect(-54,-85,38,19,2,'#b2b8cc');line(-50,-79,-20,-79,'#e9e5df',2);rect(13,-91,22,25,4,'#dbc4a3');line(22,-91,18,-111,'#b4b79d',4);line(26,-91,30,-109,'#ba9aab',4);break;
      case 'bookcase':shadow(0,27,69);rect(-63,-174,126,200,7,'#bb9c7b');rect(-55,-165,110,181,2,'#f1dfc4');[-112,-53,7].forEach((y,row)=>{rect(-59,y,118,8,1,'#bb9c7b');['#a5b4a0','#c3a0a4','#b7b3cb','#d2b58c'].forEach((c,i)=>{rect(-44+i*22,y-38-(i%2)*5,17,37+(i%2)*5,2,c);line(-41+i*22,y-28,-30+i*22,y-28,'#eee1ca',1);});});break;
      case 'clock':ellipse(0,-12,35,35,'#bca386');ellipse(0,-12,30,30,'#fff4df');[0,1,2,3].forEach(i=>{const a=i*Math.PI/2;line(Math.sin(a)*24,-12+Math.cos(a)*24,Math.sin(a)*27,-12+Math.cos(a)*27,'#ac967a',2);});line(0,-12,0,-31,'#8c7c6c',3);line(0,-12,16,-7,'#8c7c6c',3);ellipse(0,-12,3,3,'#8c7c6c');break;
      case 'wallart':rect(-72,-57,144,106,6,'#c6aa87');rect(-64,-49,128,90,1,'#e3e5d8');ellipse(33,-25,13,13,'#e8c78c');ctx.fillStyle='#b5c4ab';ctx.beginPath();ctx.moveTo(-64,33);ctx.lineTo(-15,-23);ctx.lineTo(50,41);ctx.lineTo(-64,41);ctx.fill();ctx.fillStyle='#91a994';ctx.beginPath();ctx.moveTo(-14,41);ctx.lineTo(28,-7);ctx.lineTo(64,30);ctx.lineTo(64,41);ctx.fill();break;
      case 'diningtable':shadow(0,32,113);line(-78,-19,-88,35,'#ad8662',12);line(78,-19,88,35,'#ad8662',12);rect(-110,-53,220,28,12,'#bb9974');rect(-110,-62,220,29,12,'#e5cba6');[-58,58].forEach(x=>{ellipse(x,-49,28,10,'#faf2e1');ellipse(x,-49,21,7,'#e2d9c4');line(x-37,-58,x-37,-40,'#ab9277',2);});rect(-12,-94,24,40,9,'#c1d0bf');line(0,-94,0,-117,'#9aae89',2);ellipse(0,-118,12,10,'#d6a0a5');break;
      case 'chair':shadow(0,27,39);rect(-32,-88,64,61,12,'#c5a882');rect(-24,-80,48,42,8,'#e4ceb0');rect(-36,-25,72,14,7,'#c6ad8d');[-25,25].forEach(x=>line(x,-11,x*1.16,28,'#b89b77',7));break;
      case 'sideboard':shadow(0,26,78);rect(-73,-79,146,102,7,'#c5ab8c');rect(-65,-67,60,76,5,'#eee1c8');rect(5,-67,60,76,5,'#eee1c8');ellipse(-17,-30,3,3,'#aa9276');ellipse(17,-30,3,3,'#aa9276');rect(-78,-87,156,12,4,'#dec4a4');rect(-48,-118,22,30,6,'#adbdb1');ellipse(27,-94,24,6,'#fff3df');ellipse(27,-101,20,5,'#eee0c4');break;
      case 'teacart':shadow(0,25,54);[-38,38].forEach(x=>{line(x,-72,x,20,'#b0936e',5);ellipse(x,23,8,8,'#9d8c78');});rect(-50,-15,100,9,3,'#d4b38c');rect(-50,-75,100,9,3,'#d4b38c');rect(-29,-103,30,27,9,'#e1d4ba');ctx.strokeStyle='#e1d4ba';ctx.lineWidth=5;ctx.beginPath();ctx.arc(4,-91,8,0,Math.PI*2);ctx.stroke();rect(17,-94,16,19,4,'#c0c8b4');rect(-30,-42,20,25,2,'#b4b6c9');rect(0,-38,28,20,2,'#cdaca0');break;
      case 'fridge':shadow(0,27,67);rect(-60,-180,120,206,13,'#98b8ac');rect(-54,-172,108,64,9,'#c2d7c9');rect(-54,-102,108,120,9,'#b7d0c1');rect(33,-153,6,27,3,'#789c90');rect(33,-83,6,41,3,'#789c90');rect(-34,-70,23,28,2,'#f7e7c0');text('♡',-22,-50,16,'#cb9d92');break;
      case 'counter':shadow(0,28,120);rect(-118,-81,236,105,6,'#bdc8b0');rect(-108,-70,66,84,4,'#e0e4d0');rect(-34,-70,66,84,4,'#e0e4d0');rect(40,-70,66,84,4,'#e0e4d0');[-75,0,73].forEach(x=>line(x-9,-56,x+9,-56,'#94a48d',3));rect(-125,-93,250,14,4,'#f8efdb');ellipse(-55,-88,42,10,'#99aba5');ellipse(-55,-89,34,7,'#c8d8d0');line(-54,-96,-54,-120,'#9aada6',5);line(-54,-120,-34,-120,'#9aada6',5);rect(56,-107,36,14,3,'#d0ab81');text('🥕',73,-105,22,'#cf9b72');break;
      case 'stove':shadow(0,28,76);rect(-71,-92,142,115,7,'#b5c4bc');rect(-64,-44,128,59,5,'#dfe5da');rect(-50,-35,100,38,4,'#728c87');rect(-41,-28,82,23,2,'#99b1a8');rect(-76,-100,152,14,4,'#efe7d8');[-36,36].forEach(x=>{ellipse(x,-96,24,8,'#83958d');ellipse(x,-96,14,4,'#b7c3b5');});[-45,-15,15,45].forEach(x=>ellipse(x,-67,5,5,'#8c9f95'));break;
      case 'microwave':shadow(0,25,53);rect(-50,-48,100,72,8,'#c7d5c7');rect(-43,-39,66,46,5,'#79928d');rect(-36,-32,52,32,3,'#a9c1b4');ellipse(36,-25,6,6,'#f5eedc');rect(29,-9,14,5,2,'#9daf9e');rect(-36,24,10,6,1,'#a4b4a6');rect(28,24,10,6,1,'#a4b4a6');break;
      case 'toilet':shadow(0,28,54);rect(-33,-102,66,71,10,'#d0e2df');rect(-37,-109,74,13,6,'#f4faf1');rect(-14,-2,28,32,7,'#e3eddf');ellipse(0,-13,47,29,'#e7f1e5');ellipse(0,-19,44,24,'#fbfcf2');ellipse(0,-20,31,14,'#b0cfcc');ellipse(0,-21,25,10,'#d7e6df');ellipse(14,-91,5,3,'#aac4be');break;
      case 'sink':shadow(0,27,69);rect(-59,-66,118,91,7,'#b4cec5');rect(-51,-57,46,71,4,'#d9e9dd');rect(5,-57,46,71,4,'#d9e9dd');ellipse(-16,-25,3,3,'#8ca99f');ellipse(16,-25,3,3,'#8ca99f');rect(-67,-79,134,17,6,'#f8fbef');ellipse(0,-77,44,12,'#b7d2ce');ellipse(0,-78,34,8,'#e1ece3');line(0,-85,0,-113,'#90b1aa',5);line(0,-113,17,-113,'#90b1aa',5);break;
      case 'mirror':rect(-49,-74,98,124,24,'#b3c6bb');rect(-42,-67,84,110,20,'#d9ece7');ctx.save();ctx.beginPath();ctx.roundRect(-42,-67,84,110,20);ctx.clip();line(-57,22,33,-68,'rgba(255,255,255,.55)',18);line(-22,55,65,-32,'rgba(255,255,255,.3)',10);ctx.restore();break;
      case 'bathtub':shadow(0,27,119);rect(-103,-41,206,61,25,'#d8e7df');ellipse(0,-43,117,34,'#f9fcf1');ellipse(0,-45,102,24,'#b2d9dc');ellipse(0,-45,92,18,'#cde9e6');[-66,-28,26,58].forEach((x,i)=>ellipse(x,-58-i%2*9,11,8,'#eff9f2'));line(91,-56,91,-98,'#99b9b2',6);line(91,-98,69,-98,'#99b9b2',6);[-78,78].forEach(x=>rect(x-6,17,12,13,4,'#a4beb5'));break;
      case 'shower':shadow(0,29,77);rect(-69,-190,138,215,7,'rgba(198,228,225,.55)','#a6c3bc');rect(-71,16,142,12,4,'#e8f4e8');line(13,-190,13,15,'#a6c3bc',3);line(-32,-176,-32,-76,'#91b1aa',5);line(-32,-176,-9,-176,'#91b1aa',5);ellipse(-8,-170,17,5,'#a5c5bc');[0,1,2,3].forEach(i=>line(-22+i*10,-157,-22+i*10,-122,'rgba(160,202,205,.7)',2));line(29,-62,29,-35,'#8caba4',5);break;
      case 'towelrack':line(-49,-49,49,-49,'#a6b7a3',5);rect(-37,-53,37,76,5,'#dbc1bc');rect(6,-53,31,67,5,'#e9dfc7');line(-32,11,-5,11,'#c7a9a7',2);line(11,3,32,3,'#d0c7b0',2);break;
      case 'washer':shadow(0,29,64);rect(-58,-110,116,137,10,'#dce7dc');rect(-52,-104,104,27,6,'#edf4e8');rect(-41,-95,30,8,2,'#afc4b8');ellipse(33,-91,7,7,'#a3bbb0');ellipse(0,-23,42,42,'#a7c4bd');ellipse(0,-23,33,33,'#6f9391');ellipse(0,-23,27,27,'#abc9c3');ellipse(-4,-13,21,12,'#d7e7d9');line(28,-29,28,-15,'#e4efdf',4);break;
      case 'bench':shadow(0,29,104);rect(-95,-73,190,49,8,'#c3a484');[-62,-20,22,64].forEach(x=>line(x,-65,x,-31,'#e2c9a7',4));rect(-104,-20,208,16,6,'#d9b994');[-80,80].forEach(x=>line(x,-4,x*1.08,28,'#ae8c67',9));line(-102,-45,-102,-10,'#ae8c67',8);line(102,-45,102,-10,'#ae8c67',8);break;
      case 'flowerbox':shadow(0,24,76);rect(-70,-31,140,55,6,'#c29b7a');[-44,-14,16,46].forEach(x=>line(x,-25,x,17,'#aa8666',2));[-46,-16,16,46].forEach((x,i)=>{line(x,-30,x,-68-(i%2)*12,'#91a281',3);ellipse(x-7,-49,10,5,'#9cb18d');ellipse(x+7,-58,10,5,'#9cb18d');ellipse(x,-68-(i%2)*12,12,12,['#ddafac','#ead098','#c8b6ce','#e1c6a8'][i]);ellipse(x,-68-(i%2)*12,4,4,'#fff0c7');});break;
      case 'hangingplant':[-25,25].forEach(x=>line(0,-98,x,-36,'#b8a98a',2));rect(-28,-43,56,35,12,'#cbb292');[-20,-7,8,22].forEach((x,i)=>{line(x,-14,x-5,26+i%2*20,'#93a77c',3);[5,20,34].forEach((y,j)=>{if(i%2||j<2)ellipse(x+(j%2?4:-8),y,9,6,'#9fb78d');});});break;
      case 'cattree':shadow(0,28,69);rect(-62,12,124,16,8,'#cbb69b');rect(-36,-130,15,143,4,'#d4c4a7');rect(25,-78,15,91,4,'#d4c4a7');rect(-62,-63,70,60,9,'#c4ad94');ctx.beginPath();ctx.arc(-28,-31,18,Math.PI,0);ctx.lineTo(-10,0);ctx.lineTo(-46,0);ctx.fillStyle='#a58f78';ctx.fill();rect(2,-88,63,13,6,'#c1a78b');rect(-61,-146,72,19,10,'#dbc4a7');line(5,-132,5,-106,'#bba48b',2);ellipse(5,-101,7,7,'#d9b2ae');break;
      case 'fan':shadow(0,26,44);ellipse(0,20,40,10,'#a5b9b0');rect(-5,-62,10,83,4,'#bbcbbf');ellipse(0,-95,39,39,'#a6bfb4');ellipse(0,-95,33,33,'#e5eee0');for(let i=0;i<3;i++){ctx.save();ctx.translate(0,-95);ctx.rotate(i*Math.PI*2/3+(item.running&&!reduced?time*0.008:0));ellipse(11,-8,17,8,'#bdcfc0');ctx.restore();}ellipse(0,-95,8,8,'#a2b8aa');break;

      case 'tv':shadow(0,24,70);rect(-68,-79,136,94,11,'#b29b87');rect(-61,-72,122,72,7,'#5a6e71');rect(-54,-65,108,57,4,'#a5c3b2');ellipse(15,-49,13,13,'#e8d398');ctx.fillStyle='#8ca58f';ctx.beginPath();ctx.moveTo(-54,-10);ctx.lineTo(-15,-51);ctx.lineTo(22,-10);ctx.closePath();ctx.fill();rect(-48,16,96,8,4,'#c7a88c');break;
      case 'sidetable':shadow(0,20,44);[-29,29].forEach(x=>line(x,-29,x,23,'#af9276',6));rect(-42,-38,84,11,4,'#d8b894');rect(-34,2,68,7,2,'#cab08e');break;
      case 'vase':shadow(0,20,30);rect(-19,-43,38,58,12,'#bed0c7');[-16,0,16].forEach((x,i)=>{line(0,-40,x,-76-i%2*8,'#8ca17e',2);ellipse(x,-77-i%2*8,11,10,['#e2b6b5','#ead29d','#c5b1c9'][i]);});break;
      case 'books':shadow(0,17,36);rect(-32,-10,64,13,3,'#b9a6c1');rect(-29,-22,57,12,3,'#dfb5a6');rect(-26,-34,52,11,3,'#adbea8');line(-25,-17,22,-17,'#f2e5cc',2);line(-22,-29,20,-29,'#f2e5cc',2);break;
      case 'kettle':shadow(0,17,34);rect(-27,-34,54,48,14,'#e8d9c0');ellipse(0,-35,21,7,'#c5b49e');line(-10,-43,10,-43,'#ae9c86',5);line(23,-23,38,-35,'#c5b49e',6);ctx.beginPath();ctx.arc(-25,-17,12,Math.PI/2,Math.PI*1.5);ctx.strokeStyle='#c5b49e';ctx.lineWidth=5;ctx.stroke();break;
      case 'bathmat':ellipse(0,0,65,22,'#a6c2bd');ellipse(0,-3,59,18,'#d4e6df');line(-42,-3,42,-3,'#b8d2c9',2);break;
      case 'basket':shadow(0,18,40);rect(-37,-38,74,55,8,'#c4a884');[-24,-12,0,12,24].forEach(x=>line(x,-34,x,12,'#a98c6d',2));[-22,-10,2].forEach(y=>line(-32,y,32,y,'#ddc3a0',2));break;
      case 'smallplant':shadow(0,15,30);rect(-20,-25,40,39,7,'#d3b79e');line(0,-25,0,-61,'#8ca17e',3);[-12,12].forEach((x,i)=>{ctx.save();ctx.translate(x,-46-i*8);ctx.rotate(i?.5:-.5);ellipse(0,0,9,16,'#9fb78d');ctx.restore();});break;
      case 'poster':rect(-44,-56,88,104,5,'#c8ad92');rect(-37,-49,74,90,2,'#fbf1df');line(0,23,0,-7,'#9bac8a',3);ellipse(0,-20,17,17,'#e9c6ac');ellipse(0,-20,7,7,'#f6dea1');ellipse(-13,7,11,6,'#acbea0');ellipse(13,3,11,6,'#acbea0');break;
      case 'sconce':line(0,-58,0,-20,'#b39a7e',4);ellipse(0,-10,22,22,'#e7d2a8');text('✦',0,-4,25,'#fff3c7');break;
      case 'armchair':
        shadow(0,25,73);rect(-48,13,10,21,3,'#96765e');rect(38,13,10,21,3,'#96765e');
        rect(-56,-91,112,90,24,'#a8b79f');rect(-48,-82,96,66,19,'#c5d0b8');
        rect(-59,-35,118,52,15,'#b1bea5');rect(-47,-28,94,30,10,'#e0e1cc');
        rect(-68,-44,25,61,12,'#a9b99f');rect(43,-44,25,61,12,'#a9b99f');rect(-22,-69,44,30,9,'#e9c9bd');break;
      case 'coatrack':
        shadow(0,24,46);ellipse(0,17,40,10,'#be9e7d');rect(-5,-139,10,156,4,'#b49470');
        [-1,1].forEach(d=>{line(0,-105,d*31,-129,'#b49470',5);ellipse(d*32,-130,5,5,'#c5a47e');line(0,-78,d*30,-95,'#b49470',5);ellipse(d*31,-96,5,5,'#c5a47e');});
        ellipse(0,-143,8,8,'#c5a47e');rect(14,-96,30,43,9,'#c5b1c4');line(18,-88,40,-88,'#e6d8e0',2);break;
      case 'teddybear':
        shadow(0,21,43);ellipse(-24,-60,13,13,'#bf936e');ellipse(24,-60,13,13,'#bf936e');ellipse(-24,-60,6,6,'#e7b9a5');ellipse(24,-60,6,6,'#e7b9a5');
        ellipse(0,-13,29,31,'#cda27c');ellipse(-28,-14,12,18,'#c39a77');ellipse(28,-14,12,18,'#c39a77');ellipse(-17,13,15,9,'#e4bd9a');ellipse(17,13,15,9,'#e4bd9a');
        ellipse(0,-51,31,27,'#d9b18c');ellipse(0,-44,13,9,'#f2d8bd');ellipse(-10,-54,3,3.5,'#6d5141');ellipse(10,-54,3,3.5,'#6d5141');ellipse(0,-47,3,2.5,'#8c6854');
        line(0,-44,0,-40,'#8c6854',1.5);rect(-13,-27,26,7,3,'#d79b9d');ellipse(0,-23,5,5,'#e8c5ac');break;
      case 'petbowls':
        shadow(0,12,56);ellipse(-25,2,24,10,'#b99c80');ellipse(25,2,24,10,'#a0b4ad');
        rect(-47,-10,44,13,6,'#d4b797');rect(3,-10,44,13,6,'#b6ccc3');ellipse(-25,-10,22,8,'#f3e6d2');ellipse(25,-10,22,8,'#e6f0e7');
        ellipse(-25,-10,16,5,'#b88f69');ellipse(25,-10,16,5,'#bbd9dc');ellipse(-30,-11,2.5,2,'#d5b087');ellipse(-20,-9,2.5,2,'#d5b087');break;
      case 'moonmobile':
        line(0,-62,0,-47,'#c1aa8e',2);ctx.fillStyle='#ead199';ctx.beginPath();ctx.moveTo(5,-48);ctx.bezierCurveTo(-25,-49,-27,-5,5,-6);ctx.bezierCurveTo(-7,-13,-11,-33,5,-48);ctx.closePath();ctx.fill();
        line(-27,-34,-27,9,'#c1aa8e',2);line(28,-30,28,22,'#c1aa8e',2);line(0,-6,0,29,'#c1aa8e',2);
        text('✦',-27,17,17,'#d4b576');text('✦',28,30,17,'#d4b576');text('✦',0,39,13,'#dfbd87');break;
      case 'spicerack':
        rect(-63,-37,126,64,5,'#caa987');rect(-58,-31,116,52,3,'#f0dfc6');rect(-66,16,132,9,3,'#b99879');
        [-42,-15,13,40].forEach((x,i)=>{rect(x-9,-17,18,33,4,['#d5ae91','#c2cfb7','#e0c09a','#bdc5d2'][i]);rect(x-8,-21,16,6,2,'#a98b70');rect(x-6,-7,12,8,2,'#f5e9d6');});break;
      case 'bathwallrack':
        rect(-55,-48,110,95,7,'#b9cdc5');rect(-49,-42,98,83,4,'#e3eee5');rect(-57,-1,114,8,3,'#a7c1b8');rect(-57,35,114,9,3,'#a7c1b8');
        rect(-39,-31,21,28,5,'#d6b4b4');rect(-33,-37,10,7,2,'#efe5d9');rect(-5,-26,19,23,5,'#d6d0b5');rect(22,-32,16,29,4,'#b8ced0');
        rect(-38,10,34,22,4,'#dfc5bf');rect(7,9,29,23,4,'#f3e7d5');line(-34,21,-8,21,'#caaea9',2);break;
      case 'gardenlantern':
        shadow(0,19,36);ctx.strokeStyle='#b79574';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-64,14,Math.PI,0);ctx.stroke();
        rect(-28,-55,56,68,8,'#b79574');rect(-22,-49,44,55,5,'#f5dfb2');rect(-17,-44,34,45,4,'#f9ebc9');
        line(0,-45,0,1,'#dec69c',2);line(-20,-19,20,-19,'#dec69c',2);ellipse(0,-13,8,12,'#f4c47e');ellipse(0,-12,4,7,'#fff3c5');rect(-30,9,60,8,3,'#b79574');break;

    }
    ctx.filter='none';
    if(!measuringFurniture&&edit&&selected===item.uid){const b=furnitureBounds(item.id),pad=6;ctx.setLineDash([5,5]);rect(b.left-pad,b.top-pad,b.right-b.left+pad*2,b.bottom-b.top+pad*2,10,null,'#967ab5');ctx.setLineDash([]);}
    ctx.restore();
  }
  function advanceCat(time){
    const pet=current().pet, m=catMotion;
    if(reduced||edit||catDrag||Date.now()<patUntil){m.last=time;return;}
    if(!m.last){m.last=time;m.until=time+1300;return;}
    const delta=Math.min(Math.max((time-m.last)/1000,0),0.12);m.last=time;
    if(time>=m.until){m.walking=!m.walking;m.until=time+(m.walking?2700:3000);if(m.walking){if(pet.x<180)m.dir=1;else if(pet.x>720)m.dir=-1;else m.dir=Math.random()<0.5?-1:1;}}
    if(m.walking){pet.x+=m.dir*23*delta;if(pet.x<72){pet.x=72;m.dir=1;}if(pet.x>828){pet.x=828;m.dir=-1;}}
  }
  function cat(time){
    const pet=current().pet,happy=Date.now()<patUntil,walking=catMotion.walking&&!edit&&!reduced&&!happy;
    const step=walking?Math.sin(time/135):0,breath=reduced?0:Math.sin(time/650)*0.6,tail=reduced?0:Math.sin(time/420)*4;
    ctx.save();ctx.translate(pet.x,pet.y+breath);ctx.save();if(catMotion.dir>0)ctx.scale(-1,1);shadow(1,30,49);
    // 尾巴和远侧的两条腿位于身体后方。
    ctx.lineCap='round';ctx.strokeStyle='#c48049';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(31,0);ctx.bezierCurveTo(55,11,62,-8,52+tail,-24);ctx.stroke();
    ctx.strokeStyle='#eab27a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(32,-1);ctx.bezierCurveTo(53,8,58,-8,52+tail,-24);ctx.stroke();
    rect(-22+step*4,3,10,23,5,'#cc8b50');rect(16-step*4,4,10,22,5,'#cc8b50');ellipse(-17+step*4,25,8,4,'#e9b47c');ellipse(21-step*4,25,8,4,'#e9b47c');
    // 水平的背部和腹部，保持四脚着地的轮廓。
    ellipse(3,-5,35,22,'#d99759');ellipse(2,-8,32,19,'#edb477');ellipse(5,4,23,10,'#f5c993');
    ctx.strokeStyle='#c77e47';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(4,-24);ctx.quadraticCurveTo(8,-18,7,-13);ctx.moveTo(16,-22);ctx.quadraticCurveTo(20,-16,19,-11);ctx.moveTo(26,-16);ctx.quadraticCurveTo(29,-12,28,-8);ctx.stroke();
    // 近侧前后腿随着步伐交替移动。
    rect(-27-step*4,4,10,23,5,'#e9ab6e');rect(21+step*4,3,10,24,5,'#e9ab6e');ellipse(-23-step*4,26,8,4,'#f8d6ab');ellipse(25+step*4,26,8,4,'#f8d6ab');
    // 侧脸朝着行走方向。
    ctx.fillStyle='#dd9c60';ctx.beginPath();ctx.moveTo(-45,-25);ctx.lineTo(-45,-50);ctx.quadraticCurveTo(-44,-54,-40,-51);ctx.lineTo(-32,-43);ctx.lineTo(-22,-44);ctx.lineTo(-15,-53);ctx.quadraticCurveTo(-12,-55,-11,-50);ctx.lineTo(-10,-26);ctx.closePath();ctx.fill();
    ctx.fillStyle='#d99083';ctx.beginPath();ctx.moveTo(-41,-47);ctx.lineTo(-41,-36);ctx.lineTo(-34,-41);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-15,-48);ctx.lineTo(-15,-37);ctx.lineTo(-21,-42);ctx.closePath();ctx.fill();
    ellipse(-29,-25,20,17,'#f0ba81');ellipse(-42,-20,6,4.5,'#f9d9b2');
    ctx.strokeStyle='#c77d47';ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(-29,-42);ctx.quadraticCurveTo(-27,-38,-27,-35);ctx.moveTo(-21,-41);ctx.quadraticCurveTo(-19,-37,-19,-34);ctx.stroke();
    const blink=happy||(!reduced&&time%4200<150);
    if(blink){line(-40,-27,-34,-25,'#654839',2);}else{ellipse(-38,-27,2.3,3.2,'#654839');ellipse(-38.6,-28.5,0.7,0.9,'#fff8ec');}
    ellipse(-29,-20,3.5,2,'#e99e8e');ellipse(-48,-21,1.8,1.4,'#b76f63');
    ctx.strokeStyle='#9c6b51';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-47,-19);ctx.quadraticCurveTo(-45,-17,-43,-19);ctx.stroke();
    line(-44,-17,-51,-16,'#b88c6c',0.8);line(-43,-15,-49,-12,'#b88c6c',0.8);
    ctx.restore();
    if(catSelected&&edit){ctx.setLineDash([5,5]);rect(-61,-61,125,96,12,null,'#967ab5');ctx.setLineDash([]);}
    if(happy){rect(-66,-105,132,32,14,'#fff8ea');text('喵～喜欢你 ♡',0,-84,13,'#9b7565');text('♡',48,-52-(reduced?0:Math.sin(time/200)*4),22,'#ca8f9e');}
    ctx.restore();
  }

  function draw(time=performance.now(),photo=false){if(immersive){const info=roomInfo(),wall=wallColors()[1],floor=current().night?'#645465':info.floor;const scene=$('flImmersiveScene');const bg='linear-gradient(to bottom,'+wall+' 0%,'+wall+' 60.3%,'+floor+' 60.3%,'+floor+' 100%)';if(scene.style.background!==bg)scene.style.background=bg;}ctx.setTransform(2,0,0,2,0,0);room();const ordered=orderedItems();ordered.forEach(item=>furniture(item,time));cat(time);if(current().night){ctx.fillStyle='rgba(44,38,69,.07)';ctx.fillRect(0,95,W,490);}if(photo){text(new Date().toLocaleDateString('zh-CN')+'  /  枫铃工具箱',W-130,601,10,current().night?'#e9d3c7':'#9c7c64');}}
  function tick(time){if($('pageCottage').style.display==='none'){raf=0;return;}if(time-lastFrame>70){advanceCat(time);draw(time);lastFrame=time;}raf=requestAnimationFrame(tick);}
  function wake(){catMotion.last=0;refreshInfo();draw();if(!raf&&!reduced)raf=requestAnimationFrame(tick);}
  function petFeedback(message){const feedback=$('flPetFeedback');feedback.textContent=message;feedback.hidden=!message;}
  function pat(){patUntil=Date.now()+2400;const message=state.petName+'蹭了蹭你的手：喵～今天也要开心呀。';say(message);petFeedback(message);draw();if(reduced)setTimeout(()=>draw(),2400);}
  function point(e){const r=canvas.getBoundingClientRect(),w=simulatedLandscape?r.height:r.width,h=simulatedLandscape?r.width:r.height,x=simulatedLandscape?e.clientY-r.top:e.clientX-r.left,y=simulatedLandscape?r.right-e.clientX:e.clientY-r.top;if(immersive){const scale=viewWrap.classList.contains('is-mobile-immersive')?Math.min(w/W,h/H):Math.max(w/W,h/H);return {x:(x-(w-W*scale)/2)/scale,y:(y-(h-H*scale)/2)/scale};}return {x:x*W/w,y:y*H/h};}
  function orderedItems(){const items=current().items;const layer=x=>{if(x.id==='rug')return 0;if(lookup[x.id].wall)return 100;if(x.id==='smallplant'){const support=items.filter(y=>y.id==='nightstand'&&Math.abs(x.x-y.x)<=38&&Math.abs((x.y+14)-(y.y-55))<=10).sort((a,b)=>b.y-a.y)[0];if(support)return 1000+support.y+.01;}return 1000+x.y;};return items.slice().sort((a,b)=>layer(a)-layer(b));}
  function hit(p){return orderedItems().reverse().find(item=>{const b=furnitureBounds(item.id),pad=6;return p.x>=item.x+b.left-pad&&p.x<=item.x+b.right+pad&&p.y>=item.y+b.top-pad&&p.y<=item.y+b.bottom+pad;});}
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=point(e),pet=current().pet,onCat=Math.abs(p.x-pet.x)<70&&p.y>pet.y-76&&p.y<pet.y+42;if(edit&&onCat){catSelected=true;selected=null;catMotion.walking=false;catDrag={pointer:e.pointerId,dx:p.x-pet.x,dy:p.y-pet.y,original:{...pet},moved:false};selection();canvas.setPointerCapture(e.pointerId);canvas.focus();say('拖动'+state.petName+'，或用方向键调整它的位置。');draw();return;}if(!edit){if(onCat)pat();else{const item=hit(p);if(item?.id==='fan'){fanUid=item.uid;updateFanControl();say('已选择电风扇，可使用房间操作里的开关。');}if(item?.id==='frame')openPage('collectionPage');if(item?.id==='shelf')openPage('achievementPage');}return;}const item=hit(p);catSelected=false;selected=item?.uid||null;if(item?.id==='fan'){fanUid=item.uid;updateFanControl();}selection();if(item){drag={uid:item.uid,pointer:e.pointerId,dx:p.x-item.x,dy:p.y-item.y,original:{...item}};canvas.setPointerCapture(e.pointerId);canvas.focus();}draw();});
  canvas.addEventListener('pointermove',e=>{if(catDrag&&e.pointerId===catDrag.pointer){const p=point(e),next=petPosition(state.room,{x:p.x-catDrag.dx,y:p.y-catDrag.dy});if(Math.abs(next.x-catDrag.original.x)>2||Math.abs(next.y-catDrag.original.y)>2)catDrag.moved=true;current().pet=next;draw();return;}if(!drag||e.pointerId!==drag.pointer)return;const p=point(e),index=current().items.findIndex(x=>x.uid===drag.uid);if(index>=0)current().items[index]=bound({...current().items[index],x:p.x-drag.dx,y:p.y-drag.dy});draw();});
  function stopDrag(e){if(catDrag&&e.pointerId===catDrag.pointer){const previous=catDrag;catDrag=null;if(e.type==='pointercancel')current().pet=previous.original;else if(previous.moved){save();say(state.petName+'的位置已保存。');}else pat();draw();return;}if(!drag||e.pointerId!==drag.pointer)return;const previous=drag;drag=null;if(e.type==='pointercancel'){const i=current().items.findIndex(x=>x.uid===previous.uid);current().items[i]=previous.original;}else save();draw();}
  canvas.addEventListener('pointerup',stopDrag);canvas.addEventListener('pointercancel',stopDrag);canvas.addEventListener('lostpointercapture',stopDrag);
  canvas.addEventListener('keydown',e=>{if(!edit||(!selected&&!catSelected))return;const delta={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(!delta)return;e.preventDefault();if(catSelected){const pet=current().pet;current().pet=petPosition(state.room,{x:pet.x+delta[0],y:pet.y+delta[1]});save();draw();return;}const i=current().items.findIndex(x=>x.uid===selected);if(i<0)return;const item=current().items[i];current().items[i]=bound({...item,x:item.x+delta[0],y:item.y+delta[1]});save();draw();});

  const viewShell=$('flRoomShell'),viewWrap=$('flRoomWrap'),fullButton=$('flRoomFullscreen'),landButton=$('flRoomLandscape'),viewHome=viewShell.parentNode,viewNext=viewShell.nextSibling;let simulatedLandscape=false;
  const immersiveStage=document.createElement('div');immersiveStage.className='fl-immersive-stage';immersiveStage.hidden=true;
  immersiveStage.innerHTML=`<div class="fl-immersive-scene" id="flImmersiveScene"></div>
    <div class="fl-immersive-bar is-left"><button type="button" class="fl-immersive-button" id="flImmersiveExit" aria-label="退出沉浸视图">← 退出</button><button type="button" class="fl-immersive-button" id="flImmersiveTools" aria-expanded="false" aria-controls="flImmersiveLeft">☰ 功能</button></div>
    <div class="fl-immersive-bar is-right"><button type="button" class="fl-immersive-button" id="flImmersiveFullscreen" aria-pressed="false">全屏</button><button type="button" class="fl-immersive-button" id="flImmersiveFurniture" aria-expanded="false" aria-controls="flImmersiveRight">▦ 家具</button></div>
    <aside class="fl-immersive-drawer is-left" id="flImmersiveLeft" aria-label="场所和房间功能" hidden><button type="button" class="fl-room-btn fl-immersive-pet-toggle" id="flImmersivePetToggle" aria-expanded="false" aria-controls="flImmersivePetSlot">🐈 小猫 · 改名和互动</button><div class="fl-immersive-pet-slot" id="flImmersivePetSlot" hidden></div><h4>场所</h4><div id="flImmersiveTabs"></div><h4>房间操作</h4><div id="flImmersiveToolsSlot"></div><div id="flImmersiveSelection"></div><div id="flImmersiveStatus"></div><div id="flImmersiveWalls"></div></aside>
    <aside class="fl-immersive-drawer is-right" id="flImmersiveRight" aria-label="家具与装饰" hidden><div id="flImmersiveLibrary"></div></aside>`;
  viewWrap.appendChild(immersiveStage);
  let immersive=false,simulatedFullscreen=false,landscapeImmersive=false,mobileFullscreenLandscape=false,orientationLocked=false,wasNativeFullscreen=false,movedNodes=[];
  function isMobileView(){return !!(window.matchMedia?.('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));}
  function releaseOrientation(){if(orientationLocked){try{screen.orientation?.unlock?.();}catch{}orientationLocked=false;}}
  function endMobileFullscreenLandscape(){mobileFullscreenLandscape=false;releaseOrientation();if(!landscapeImmersive&&simulatedLandscape)setLandscape(false);}
  const leftDrawer=$('flImmersiveLeft'),rightDrawer=$('flImmersiveRight'),leftButton=$('flImmersiveTools'),rightButton=$('flImmersiveFurniture');
  function drawers(left,right){leftDrawer.hidden=!left;rightDrawer.hidden=!right;leftButton.setAttribute('aria-expanded',String(left));rightButton.setAttribute('aria-expanded',String(right));}
  function enterImmersive(){if(immersive)return;immersive=true;immersiveStage.hidden=false;viewWrap.classList.add('is-immersive');
    [['flRoomScene','flImmersiveScene'],['flRoomTabs','flImmersiveTabs'],['flRoomSelection','flImmersiveSelection'],['flRoomStatus','flImmersiveStatus'],['flWallGallery','flImmersiveWalls'],['flRoomPetPanel','flImmersivePetSlot']].forEach(([id,destination])=>moveTo(id,destination));
    const tools=document.querySelector('.fl-room-tools'),library=document.querySelector('.fl-room-library');moveNode(tools,$('flImmersiveToolsSlot'));moveNode(library,$('flImmersiveLibrary'));draw();
  }
  function moveNode(node,destination){const marker=document.createComment('小屋原始位置');node.parentNode.insertBefore(marker,node);movedNodes.push({node,marker});destination.appendChild(node);}
  function moveTo(id,destination){moveNode($(id),$(destination));}
  function leaveImmersive(){if(!immersive)return;drawers(false,false);$('flImmersivePetSlot').hidden=true;$('flImmersivePetToggle').setAttribute('aria-expanded','false');movedNodes.forEach(({node,marker})=>{if(marker.parentNode)marker.replaceWith(node);});movedNodes=[];immersive=false;viewWrap.classList.remove('is-immersive','is-faux');immersiveStage.hidden=true;draw();}
  leftButton.addEventListener('click',()=>drawers(leftDrawer.hidden,false));rightButton.addEventListener('click',()=>drawers(false,rightDrawer.hidden));
  $('flImmersivePetToggle').addEventListener('click',()=>{const slot=$('flImmersivePetSlot');slot.hidden=!slot.hidden;$('flImmersivePetToggle').setAttribute('aria-expanded',String(!slot.hidden));});
  $('flImmersiveExit').addEventListener('click',async()=>{landscapeImmersive=false;simulatedFullscreen=false;mobileFullscreenLandscape=false;releaseOrientation();if(simulatedLandscape)setLandscape(false);if(document.fullscreenElement===viewShell&&document.exitFullscreen){try{await document.exitFullscreen();}catch{say('退出全屏失败，请使用浏览器的返回键或 Esc。');}}syncView();});
  $('flImmersiveFullscreen').addEventListener('click',()=>fullButton.click());

  function portalView(){if(viewShell.parentNode!==document.body)document.body.appendChild(viewShell);}
  function restoreView(){if(viewShell.parentNode!==viewHome)viewHome.insertBefore(viewShell,viewNext&&viewNext.parentNode===viewHome?viewNext:null);}
  function syncView(){const native=document.fullscreenElement===viewShell,full=native||simulatedFullscreen,active=full||landscapeImmersive;viewWrap.classList.toggle('is-mobile-immersive',active&&isMobileView());if(active)enterImmersive();else leaveImmersive();viewWrap.classList.toggle('is-faux',active&&!native);document.documentElement.classList.toggle('fl-cottage-lock-scroll',active&&!native||simulatedLandscape);if(!native){if(active||simulatedLandscape)portalView();else restoreView();}fullButton.textContent=full?'退出全屏':'全屏';fullButton.setAttribute('aria-pressed',String(full));const stageFull=$('flImmersiveFullscreen');stageFull.textContent=full?'退出全屏':'全屏';stageFull.setAttribute('aria-pressed',String(full));landButton.textContent=landscapeImmersive?'退出横屏':'横屏';landButton.setAttribute('aria-pressed',String(landscapeImmersive));}
  function setLandscape(on){simulatedLandscape=on;viewWrap.classList.toggle('is-rotated',on);syncView();if(on)viewWrap.scrollTop=0;}
  landButton.addEventListener('click',()=>{if(landscapeImmersive){landscapeImmersive=false;if(simulatedLandscape)setLandscape(false);else syncView();say('已退出横屏视图。');}else{landscapeImmersive=true;if(innerWidth<=innerHeight)setLandscape(true);else syncView();say('已进入横屏视图。');}});
  fullButton.addEventListener('click',async()=>{
    if(simulatedFullscreen){simulatedFullscreen=false;endMobileFullscreenLandscape();syncView();return;}
    if(document.fullscreenElement===viewShell){try{await document.exitFullscreen();}catch{say('请使用浏览器的返回键或 Esc 退出全屏。');}return;}
    if(document.fullscreenElement){say('请先退出当前页面的全屏模式。');return;}
    if(isMobileView()){mobileFullscreenLandscape=true;if(innerWidth<=innerHeight&&!simulatedLandscape)setLandscape(true);}
    if(typeof viewShell.requestFullscreen==='function'){
      try{await viewShell.requestFullscreen();syncView();if(mobileFullscreenLandscape&&screen.orientation&&typeof screen.orientation.lock==='function'){try{await screen.orientation.lock('landscape');if(document.fullscreenElement===viewShell){orientationLocked=true;}else{screen.orientation.unlock?.();}}catch{}}return;}catch{}
    }
    simulatedFullscreen=true;syncView();say('已进入横屏沉浸视图；浏览器栏由浏览器控制。');
  });
  document.addEventListener('fullscreenchange',()=>{const now=document.fullscreenElement===viewShell;if(wasNativeFullscreen&&!now)endMobileFullscreenLandscape();wasNativeFullscreen=now;syncView();});
  window.addEventListener('resize',()=>{if(!landscapeImmersive&&!mobileFullscreenLandscape)return;if(simulatedLandscape&&innerWidth>innerHeight){setLandscape(false);say('已适配设备横屏。');}else if(!simulatedLandscape&&innerWidth<=innerHeight){setLandscape(true);say('已切换横屏视图。');}});
  window.addEventListener('fl:tool-page-enter',e=>{if(e.detail?.name!=='cottage'){landscapeImmersive=false;mobileFullscreenLandscape=false;releaseOrientation();if(simulatedFullscreen){simulatedFullscreen=false;syncView();}if(simulatedLandscape)setLandscape(false);else syncView();if(document.fullscreenElement===viewShell&&typeof document.exitFullscreen==='function')document.exitFullscreen().catch(()=>{});}});
  syncView();

  $('flRoomEdit').addEventListener('click',()=>{setEdit(!edit);if(!edit)save(true);else say('拖动家具或'+state.petName+'摆放；也可以用方向键微调位置。');});
  $('flRoomRemove').addEventListener('click',()=>{if(!selected)return;current().items=current().items.filter(x=>x.uid!==selected);selected=null;save();selection();library();draw();say('家具已收回，随时可以从下面重新摆放。');});
  $('flRoomVariant').addEventListener('change',e=>{const item=current().items.find(x=>x.uid===selected);if(!item||!Object.hasOwn(VARIANTS,e.target.value))return;item.variant=e.target.value;save();draw();});
  $('flRoomFill').addEventListener('click',()=>{const existing={};current().items.forEach(item=>existing[item.id]=(existing[item.id]||0)+1);const desired={};let added=0;for(const [id,x,y] of PRESETS[state.room]){desired[id]=(desired[id]||0)+1;if((existing[id]||0)<desired[id]&&current().items.length<100){current().items.push(makeItem(id,x,y));existing[id]=(existing[id]||0)+1;added++;}}if(save()){library();draw();say(added?'已补充 '+added+' 件免费家具，原有家具位置保持不变。':'推荐家具已经齐全。');}});
  $('flRoomSave').addEventListener('click',()=>save(true));
  $('flRoomName').value=state.name;$('flRoomName').addEventListener('input',e=>{state.name=e.target.value.slice(0,16);save();draw();});
  function petNameUI(){$('flRoomPetName').value=state.petName;$('flRoomPetNameDisplay').textContent=state.petName;$('flRoomPetTitle').textContent='今天也有'+state.petName+'陪你';$('flRoomPat').textContent='摸摸'+state.petName;}
  function renamePet(){const input=$('flRoomPetName'),name=input.value.trim().slice(0,12);if(!name){const message='先给小猫输入一个名字吧。';say(message);petFeedback(message);input.focus();return;}state.petName=name;petNameUI();if(save()){const message='小猫的名字已改为'+name+'。';say(message);petFeedback(message);}else petFeedback($('flRoomStatus').textContent);}
  $('flRoomPetRename').addEventListener('click',renamePet);$('flRoomPetName').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();renamePet();}});
  function light(){ $('flRoomLight').textContent=current().night?'切换白天':'切换夜晚';$('flRoomLight').setAttribute('aria-pressed',String(current().night));}
  $('flRoomLight').addEventListener('click',()=>{current().night=!current().night;light();save();draw();});
  function buildWallCards(){
    const host=$('flWallGrid');host.replaceChildren();$('flWallCount').textContent=Object.keys(WALLS).length+' 款墙壁';
    Object.entries(WALLS).forEach(([id,style])=>{
      const button=document.createElement('button'),preview=document.createElement('canvas'),name=document.createElement('strong');
      button.type='button';button.className='fl-wall-card';button.dataset.wall=id;button.setAttribute('aria-label',style.name);preview.width=360;preview.height=144;preview.setAttribute('aria-hidden','true');name.textContent=style.name;
      const previous=ctx;try{ctx=preview.getContext('2d');if(ctx){ctx.setTransform(.4,0,0,.4,0,0);const colors=style.day||roomInfo().wall,gradient=ctx.createLinearGradient(0,0,0,361);gradient.addColorStop(0,colors[0]);gradient.addColorStop(1,colors[1]);ctx.fillStyle=gradient;ctx.fillRect(0,0,W,361);wallPattern(id,false);}}finally{ctx=previous;}
      button.append(preview,name);button.addEventListener('click',()=>chooseWall(id));host.append(button);
    });
  }
  function wallControl(){$('flWallGrid').querySelectorAll('.fl-wall-card').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.wall===current().wall)));}
  function chooseWall(id){if(!Object.hasOwn(WALLS,id))return;current().wall=id;const saved=save();wallControl();draw();if(saved)say('已换上'+WALLS[id].name+'墙壁，并为当前场所保存。');}
  $('flRoomPat').addEventListener('click',pat);
  document.querySelectorAll('[data-room-route]').forEach(button=>button.addEventListener('click',()=>openPage(button.dataset.roomRoute)));
  $('flRoomPhoto').addEventListener('click',()=>{const wasEdit=edit;edit=false;draw(performance.now(),true);canvas.toBlob(blob=>{if(!blob){say('照片生成失败，请重试。');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=((state.name||'枫铃小屋')+'-'+roomInfo().name).replace(/[\\/:*?"<>|]/g,'_')+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);say('小屋照片已生成，已交给浏览器下载。');},'image/png');edit=wasEdit;draw();});
  window.addEventListener('fl:tool-page-enter',e=>{if(e.detail?.name==='cottage')wake();});
  window.addEventListener('storage',e=>{if(e.key===KEY){try{state=normalize(JSON.parse(e.newValue));selected=null;catSelected=false;catDrag=null;catMotion.walking=false;catMotion.last=0;drag=null;$('flRoomName').value=state.name;petNameUI();selection();renderRooms();light();buildWallCards();wallControl();library();draw();}catch{say('另一页面的布局读取失败，保留当前布局。');}}refreshInfo();});
  $('flRoomFilter').addEventListener('change',library);
  petNameUI();say('欢迎回家。点击'+state.petName+'和它打个招呼吧。');renderRooms();light();buildWallCards();wallControl();library();save();wake();
})();
