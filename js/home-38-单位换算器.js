/* 页面模板按需注册：从原 tool-pages.js 迁入。 */
window.flRegisterToolPage("pageUnitConverter", "<!-- pageUnitConverter -->\n<div class=\"tool-page\" id=\"pageUnitConverter\">\n    <div class=\"tool-header\">\n      <button class=\"back-btn\" onclick=\"goHome()\"><span>←</span> 返回首页</button>\n    </div>\n    <div class=\"breadcrumb\"></div>\n    <div class=\"common-block\" style=\"padding:0 28px 32px\">\n      <h3>📐 单位换算器</h3>\n      <div class=\"uc-cat-tabs\" id=\"ucCatTabs\"></div>\n      <div style=\"display:flex;gap:10px;align-items:center;margin:16px 0;flex-wrap:wrap;\">\n        <input id=\"ucInput\" type=\"number\" value=\"1\" step=\"any\" placeholder=\"输入数值\" style=\"flex:1;min-width:120px;\">\n        <select id=\"ucFromUnit\" style=\"flex:1;min-width:120px;\"></select>\n        <span style=\"font-size:18px;color:var(--text-secondary);\">=</span>\n        <select id=\"ucToUnit\" style=\"flex:1;min-width:120px;\"></select>\n      </div>\n      <div class=\"uc-result\" id=\"ucResult\">—</div>\n      <div style=\"text-align:center;margin:12px 0;\">\n        <button class=\"common-btn\" onclick=\"ucSwap()\">🔄 交换单位</button>\n        <button class=\"common-btn\" onclick=\"ucCopyResult()\">📋 复制结果</button>\n      </div>\n      <div class=\"uc-quick-ref\" id=\"ucQuickRef\"></div>\n    </div>\n  </div>");
// ==================== 单位换算器 ====================
const UNIT_CATEGORIES={
  length:{name:'长度',units:{m:{name:'米 (m)',rate:1},km:{name:'千米 (km)',rate:1000},cm:{name:'厘米 (cm)',rate:.01},mm:{name:'毫米 (mm)',rate:.001},um:{name:'微米 (μm)',rate:1e-6},nm:{name:'纳米 (nm)',rate:1e-9},li:{name:'里',rate:500},mi:{name:'英里 (mi)',rate:1609.344},nmi:{name:'海里 (nmi)',rate:1852},yd:{name:'码 (yd)',rate:.9144},ft:{name:'英尺 (ft)',rate:.3048},in:{name:'英寸 (in)',rate:.0254}}},
  weight:{name:'重量',units:{kg:{name:'千克 (kg)',rate:1},g:{name:'克 (g)',rate:.001},mg:{name:'毫克 (mg)',rate:1e-6},ug:{name:'微克 (μg)',rate:1e-9},t:{name:'公吨 (t)',rate:1000},lb:{name:'磅 (lb)',rate:.45359237},oz:{name:'盎司 (oz)',rate:.028349523125},jin:{name:'斤',rate:.5},liang:{name:'两',rate:.05}}},
  temperature:{name:'温度',units:{c:{name:'摄氏度 (°C)',rate:1},f:{name:'华氏度 (°F)',rate:1},k:{name:'开尔文 (K)',rate:1}},special:true},
  area:{name:'面积',units:{m2:{name:'平方米 (m²)',rate:1},km2:{name:'平方千米 (km²)',rate:1e6},cm2:{name:'平方厘米 (cm²)',rate:.0001},mm2:{name:'平方毫米 (mm²)',rate:1e-6},ha:{name:'公顷 (ha)',rate:10000},mu:{name:'亩',rate:2000/3},ft2:{name:'平方英尺 (ft²)',rate:.09290304},yd2:{name:'平方码 (yd²)',rate:.83612736},ac:{name:'英亩 (acre)',rate:4046.8564224}}},
  volume:{name:'体积',units:{l:{name:'升 (L)',rate:1},ml:{name:'毫升 (mL)',rate:.001},m3:{name:'立方米 (m³)',rate:1000},cm3:{name:'立方厘米 (cm³)',rate:.001},gal:{name:'美制加仑',rate:3.785411784},galuk:{name:'英制加仑',rate:4.54609},cup:{name:'美制杯 (cup)',rate:.2365882365},floz:{name:'美制液盎司',rate:.0295735295625},tbsp:{name:'美制汤匙',rate:.01478676478125},tsp:{name:'美制茶匙',rate:.00492892159375}}},
  speed:{name:'速度',units:{ms:{name:'米/秒 (m/s)',rate:1},kmh:{name:'千米/时 (km/h)',rate:1/3.6},mph:{name:'英里/时 (mph)',rate:.44704},kn:{name:'节 (kn)',rate:1852/3600},fts:{name:'英尺/秒 (ft/s)',rate:.3048}}},
  data:{name:'数据存储',units:{b:{name:'字节 (B)',rate:1},bit:{name:'比特 (bit)',rate:1/8},kb:{name:'KB（十进制）',rate:1e3},mb:{name:'MB（十进制）',rate:1e6},gb:{name:'GB（十进制）',rate:1e9},tb:{name:'TB（十进制）',rate:1e12},pb:{name:'PB（十进制）',rate:1e15},eb:{name:'EB（十进制）',rate:1e18},kib:{name:'KiB（二进制）',rate:1024},mib:{name:'MiB（二进制）',rate:1024**2},gib:{name:'GiB（二进制）',rate:1024**3},tib:{name:'TiB（二进制）',rate:1024**4},pib:{name:'PiB（二进制）',rate:1024**5},eib:{name:'EiB（二进制）',rate:1024**6}}},
  time:{name:'时间',units:{s:{name:'秒 (s)',rate:1},ms:{name:'毫秒 (ms)',rate:.001},us:{name:'微秒 (μs)',rate:1e-6},min:{name:'分钟 (min)',rate:60},h:{name:'小时 (h)',rate:3600},d:{name:'天 (d)',rate:86400},week:{name:'周',rate:604800}}},
  pressure:{name:'压力',units:{pa:{name:'帕斯卡 (Pa)',rate:1},kpa:{name:'千帕 (kPa)',rate:1000},mpa:{name:'兆帕 (MPa)',rate:1e6},bar:{name:'巴 (bar)',rate:1e5},mbar:{name:'毫巴 (mbar)',rate:100},atm:{name:'标准大气压 (atm)',rate:101325},psi:{name:'磅力/平方英寸 (psi)',rate:6894.757293168},torr:{name:'托 (Torr)',rate:101325/760}}},
  energy:{name:'能量',units:{j:{name:'焦耳 (J)',rate:1},kj:{name:'千焦 (kJ)',rate:1000},cal:{name:'卡 (cal)',rate:4.184},kcal:{name:'千卡 (kcal)',rate:4184},wh:{name:'瓦时 (Wh)',rate:3600},kwh:{name:'千瓦时 (kWh，度)',rate:3.6e6},ev:{name:'电子伏特 (eV)',rate:1.602176634e-19}}},
  power:{name:'功率',units:{w:{name:'瓦 (W)',rate:1},kw:{name:'千瓦 (kW)',rate:1000},mw:{name:'兆瓦 (MW)',rate:1e6},mwsmall:{name:'毫瓦 (mW)',rate:.001},hp:{name:'机械马力 (hp)',rate:745.6998715822702},ps:{name:'公制马力 (PS)',rate:735.49875}}},
  force:{name:'力',units:{n:{name:'牛顿 (N)',rate:1},kn:{name:'千牛 (kN)',rate:1000},mn:{name:'毫牛 (mN)',rate:.001},kgf:{name:'千克力 (kgf)',rate:9.80665},lbf:{name:'磅力 (lbf)',rate:4.4482216152605}}},
  angle:{name:'角度',units:{degree:{name:'度 (°)',rate:Math.PI/180},rad:{name:'弧度 (rad)',rate:1},turn:{name:'周',rate:2*Math.PI},arcmin:{name:'角分 (′)',rate:Math.PI/10800},arcsec:{name:'角秒 (″)',rate:Math.PI/648000}}},
  frequency:{name:'频率',units:{hz:{name:'赫兹 (Hz)',rate:1},khz:{name:'千赫 (kHz)',rate:1e3},mhz:{name:'兆赫 (MHz)',rate:1e6},ghz:{name:'吉赫 (GHz)',rate:1e9}}}
};
// 单位值均相对同一物理量的基准单位；跨物理量不能直接换算。
Object.assign(UNIT_CATEGORIES,{
  currency:{name:'人民币',units:{yuan:{name:'元',rate:1},jiao:{name:'角',rate:.1},fen:{name:'分',rate:.01}}},
  fabric:{name:'面料克重',units:{gsm:{name:'克/平方米 (g/m²)',rate:1},kgm2:{name:'千克/平方米 (kg/m²)',rate:1000},oz_yd2:{name:'盎司/平方码 (oz/yd²)',rate:.028349523125/.83612736*1000}}},
  bitrate:{name:'传输速率',units:{bps:{name:'比特/秒 (bit/s)',rate:1},kbps:{name:'千比特/秒 (kbit/s)',rate:1e3},mbps:{name:'兆比特/秒 (Mbit/s)',rate:1e6},gbps:{name:'吉比特/秒 (Gbit/s)',rate:1e9},Bs:{name:'字节/秒 (B/s)',rate:8},kBs:{name:'千字节/秒 (kB/s)',rate:8000},MBs:{name:'兆字节/秒 (MB/s)',rate:8e6},MiBs:{name:'米比字节/秒 (MiB/s)',rate:8*1024**2}}},
  flow:{name:'流量',units:{ls:{name:'升/秒 (L/s)',rate:1},lmin:{name:'升/分钟 (L/min)',rate:1/60},lh:{name:'升/小时 (L/h)',rate:1/3600},m3s:{name:'立方米/秒 (m³/s)',rate:1000},m3h:{name:'立方米/小时 (m³/h)',rate:1000/3600},gpm:{name:'美制加仑/分钟',rate:3.785411784/60}}},
  viscosityK:{name:'运动黏度',units:{m2s:{name:'平方米/秒 (m²/s)',rate:1},st:{name:'斯托克斯 (St)',rate:1e-4},cst:{name:'厘斯 (cSt)',rate:1e-6},mm2s:{name:'平方毫米/秒 (mm²/s)',rate:1e-6}}},
  tension:{name:'表面张力',units:{nm:{name:'牛/米 (N/m)',rate:1},mnm:{name:'毫牛/米 (mN/m)',rate:.001},dyncm:{name:'达因/厘米 (dyn/cm)',rate:.001}}},
  accel:{name:'加速度',units:{ms2:{name:'米/秒² (m/s²)',rate:1},cms2:{name:'厘米/秒² (cm/s²)',rate:.01},fts2:{name:'英尺/秒² (ft/s²)',rate:.3048},g:{name:'标准重力加速度 (g₀)',rate:9.80665}}},
  torque:{name:'扭矩',units:{nm:{name:'牛·米 (N·m)',rate:1},knm:{name:'千牛·米 (kN·m)',rate:1000},kgfm:{name:'千克力·米 (kgf·m)',rate:9.80665},lbfft:{name:'磅力·英尺 (lbf·ft)',rate:1.3558179483314004},lbfin:{name:'磅力·英寸 (lbf·in)',rate:.1129848290276167}}},
  density:{name:'密度',units:{kgm3:{name:'千克/立方米 (kg/m³)',rate:1},gcm3:{name:'克/立方厘米 (g/cm³)',rate:1000},gl:{name:'克/升 (g/L)',rate:1},lbft3:{name:'磅/立方英尺 (lb/ft³)',rate:.45359237/(.3048**3)}}},
  voltage:{name:'电压',units:{v:{name:'伏特 (V)',rate:1},mv:{name:'毫伏 (mV)',rate:.001},kv:{name:'千伏 (kV)',rate:1000},uv:{name:'微伏 (μV)',rate:1e-6}}},
  current:{name:'电流',units:{a:{name:'安培 (A)',rate:1},ma:{name:'毫安 (mA)',rate:.001},ua:{name:'微安 (μA)',rate:1e-6},ka:{name:'千安 (kA)',rate:1000}}},
  resistance:{name:'电阻',units:{ohm:{name:'欧姆 (Ω)',rate:1},kohm:{name:'千欧 (kΩ)',rate:1000},mohm:{name:'兆欧 (MΩ)',rate:1e6},milli:{name:'毫欧 (mΩ)',rate:.001}}},
  capacitance:{name:'电容',units:{f:{name:'法拉 (F)',rate:1},mf:{name:'毫法 (mF)',rate:1e-3},uf:{name:'微法 (μF)',rate:1e-6},nf:{name:'纳法 (nF)',rate:1e-9},pf:{name:'皮法 (pF)',rate:1e-12}}},
  inductance:{name:'电感',units:{h:{name:'亨利 (H)',rate:1},mh:{name:'毫亨 (mH)',rate:.001},uh:{name:'微亨 (μH)',rate:1e-6},nh:{name:'纳亨 (nH)',rate:1e-9}}},
  charge:{name:'电荷',units:{c:{name:'库仑 (C)',rate:1},mc:{name:'毫库 (mC)',rate:.001},uc:{name:'微库 (μC)',rate:1e-6},ah:{name:'安时 (Ah)',rate:3600},mah:{name:'毫安时 (mAh)',rate:3.6}}},
  magnetic:{name:'磁感应',units:{t:{name:'特斯拉 (T)',rate:1},mt:{name:'毫特 (mT)',rate:.001},ut:{name:'微特 (μT)',rate:1e-6},gauss:{name:'高斯 (G)',rate:1e-4}}},
  luminousFlux:{name:'光通量',units:{lm:{name:'流明 (lm)',rate:1},klm:{name:'千流明 (klm)',rate:1000},mlm:{name:'毫流明 (mlm)',rate:.001}}},
  illuminance:{name:'照度',units:{lx:{name:'勒克斯 (lx)',rate:1},klx:{name:'千勒克斯 (klx)',rate:1000},fc:{name:'英尺烛光 (fc)',rate:1/(.3048**2)}}},
  absorbed:{name:'吸收剂量',units:{gy:{name:'戈瑞 (Gy)',rate:1},mgy:{name:'毫戈瑞 (mGy)',rate:.001},ugy:{name:'微戈瑞 (μGy)',rate:1e-6},rad:{name:'拉德 (rad)',rate:.01}}},
  dose:{name:'等效剂量',units:{sv:{name:'希沃特 (Sv)',rate:1},msv:{name:'毫希沃特 (mSv)',rate:.001},usv:{name:'微希沃特 (μSv)',rate:1e-6},rem:{name:'雷姆 (rem)',rate:.01}}},
  radioactivity:{name:'放射性',units:{bq:{name:'贝可勒尔 (Bq)',rate:1},kbq:{name:'千贝 (kBq)',rate:1000},mbq:{name:'兆贝 (MBq)',rate:1e6},ci:{name:'居里 (Ci)',rate:3.7e10},mci:{name:'毫居里 (mCi)',rate:3.7e7}}},
  viscosityD:{name:'动力黏度',units:{pas:{name:'帕·秒 (Pa·s)',rate:1},mpas:{name:'毫帕·秒 (mPa·s)',rate:.001},poise:{name:'泊 (P)',rate:.1},cp:{name:'厘泊 (cP)',rate:.001}}},
  fuel:{name:'油耗',special:'fuel',units:{l100:{name:'升/百公里 (L/100 km)'},kml:{name:'公里/升 (km/L)'},mpgus:{name:'英里/美制加仑 (mpg US)'},mpguk:{name:'英里/英制加仑 (mpg UK)'}}},
  amount:{name:'物质的量',units:{mol:{name:'摩尔 (mol)',rate:1},mmol:{name:'毫摩尔 (mmol)',rate:.001},umol:{name:'微摩尔 (μmol)',rate:1e-6},kmol:{name:'千摩尔 (kmol)',rate:1000}}},
  concentration:{name:'物质的量浓度',units:{moll:{name:'摩尔/升 (mol/L)',rate:1},mmoll:{name:'毫摩尔/升 (mmol/L)',rate:.001},umoll:{name:'微摩尔/升 (μmol/L)',rate:1e-6},molm3:{name:'摩尔/立方米 (mol/m³)',rate:.001}}},
  conductivityThermal:{name:'热导率',units:{wmk:{name:'瓦/(米·开尔文) (W/(m·K))',rate:1},mwmk:{name:'毫瓦/(米·开尔文)',rate:.001}}},
  heat:{name:'比热容',units:{jkgk:{name:'焦/(千克·开尔文) (J/(kg·K))',rate:1},kjkgk:{name:'千焦/(千克·开尔文)',rate:1000},jgc:{name:'焦/(克·摄氏度)',rate:1000},calgc:{name:'卡/(克·摄氏度)',rate:4184}}},
  wavenumber:{name:'波数',units:{perm:{name:'每米 (m⁻¹)',rate:1},percm:{name:'每厘米 (cm⁻¹)',rate:100},permm:{name:'每毫米 (mm⁻¹)',rate:1000}}},
  yarn:{name:'纤度',units:{tex:{name:'特克斯 (tex)',rate:1},dtex:{name:'分特克斯 (dtex)',rate:.1},den:{name:'旦尼尔 (den)',rate:1/9},ktex:{name:'千特克斯 (ktex)',rate:1000}}},
  typography:{name:'印刷长度',units:{mm:{name:'毫米 (mm)',rate:1},inch:{name:'英寸 (in)',rate:25.4},pt:{name:'PostScript 点 (pt)',rate:25.4/72},pc:{name:'派卡 (pica)',rate:25.4/6},csspx:{name:'CSS 像素 (96 px/in)',rate:25.4/96}}},
  marine:{name:'航海／航空',units:{m:{name:'米 (m)',rate:1},ft:{name:'英尺 (ft)',rate:.3048},nmi:{name:'海里 (nmi)',rate:1852},fathom:{name:'英寻 (fathom)',rate:1.8288}}},
  conductance:{name:'电导',units:{s:{name:'西门子 (S)',rate:1},ms:{name:'毫西 (mS)',rate:.001},us:{name:'微西 (μS)',rate:1e-6},ns:{name:'纳西 (nS)',rate:1e-9}}},
  massconc:{name:'质量浓度',units:{gl:{name:'克/升 (g/L)',rate:1},mgl:{name:'毫克/升 (mg/L)',rate:.001},ugl:{name:'微克/升 (μg/L)',rate:1e-6},kgm3:{name:'千克/立方米 (kg/m³)',rate:1},mgdl:{name:'毫克/分升 (mg/dL)',rate:.01}}},
  ratio:{name:'含量比例',units:{fraction:{name:'小数比例',rate:1},percent:{name:'百分比 (%)',rate:.01},permille:{name:'千分比 (‰)',rate:.001},ppm:{name:'百万分比 (ppm)',rate:1e-6},ppb:{name:'十亿分比 (ppb)',rate:1e-9}}},
  slope:{name:'坡度',special:'slope',units:{percent:{name:'坡度百分比 (%)'},ratio:{name:'升高/水平距离'},degree:{name:'坡角 (°)'}}},
  wind:{name:'风速',units:{ms:{name:'米/秒 (m/s)',rate:1},kmh:{name:'千米/时 (km/h)',rate:1/3.6},kn:{name:'节 (kn)',rate:1852/3600},mph:{name:'英里/时 (mph)',rate:.44704}}},
  rainfall:{name:'降雨量',units:{mm:{name:'毫米 (mm)',rate:1},cm:{name:'厘米 (cm)',rate:10},inch:{name:'英寸 (in)',rate:25.4},lm2:{name:'升/平方米 (L/m²)',rate:1}}},
  mils:{name:'密位',units:{mrad:{name:'毫弧度 (mrad)',rate:1},nato:{name:'北约密位 (6400/周)',rate:2*Math.PI*1000/6400},deg:{name:'角度 (°)',rate:Math.PI*1000/180}}},
  cooking:{name:'烹饪量',units:{ml:{name:'毫升 (mL)',rate:1},l:{name:'升 (L)',rate:1000},tsp:{name:'美制茶匙 (tsp)',rate:4.92892159375},tbsp:{name:'美制汤匙 (tbsp)',rate:14.78676478125},cup:{name:'美制杯 (cup)',rate:236.5882365},floz:{name:'美制液盎司 (fl oz)',rate:29.5735295625}}},
  luminance:{name:'亮度',units:{nit:{name:'坎德拉/平方米 (cd/m²，nit)',rate:1},kcd:{name:'千坎德拉/平方米',rate:1000},fl:{name:'英尺朗伯 (fL)',rate:1/(Math.PI*.3048**2)}}}
});
let ucCurrentCat='length';

function ucInit(){
  const tabs=document.getElementById('ucCatTabs');
  const entries=Object.entries(UNIT_CATEGORIES);
  function renderTab([k,v]){
    return '<button type="button" class="uc-cat-tab'+(k===ucCurrentCat?' active':'')+'" aria-pressed="'+(k===ucCurrentCat)+'" onclick="ucSwitchCat(\''+k+'\',this)">'+v.name+'</button>';
  }
  tabs.innerHTML=entries.slice(0,7).map(renderTab).join('')+
    '<button type="button" class="uc-more-toggle" id="ucMoreToggle" aria-expanded="false" aria-controls="ucMoreTabs" onclick="ucToggleMore()"><span class="uc-more-label">更多</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'+
    '<div class="uc-extra-tabs" id="ucMoreTabs" hidden>'+entries.slice(7).map(renderTab).join('')+'</div>';
  const note=document.createElement('p');note.id='ucNote';note.className='uc-unit-note';document.getElementById('ucCatTabs').after(note);
  ucUpdateUnits();
  document.getElementById('ucInput').addEventListener('input',ucConvert);
  document.getElementById('ucFromUnit').addEventListener('change',ucConvert);
  document.getElementById('ucToUnit').addEventListener('change',ucConvert);
  ucConvert();
}

function ucSwitchCat(cat,button){
  ucCurrentCat=cat;
  document.querySelectorAll('.uc-cat-tab').forEach(t=>{const active=t===button;t.classList.toggle('active',active);t.setAttribute('aria-pressed',String(active));});
  ucSyncMore();
  ucUpdateUnits();
  ucConvert();
}

function ucSyncMore(){
  const more=document.getElementById('ucMoreTabs');
  const toggle=document.getElementById('ucMoreToggle');
  const selected=more.querySelector('.uc-cat-tab.active');
  const closed=more.hidden;
  toggle.setAttribute('aria-expanded',String(!closed));
  toggle.classList.toggle('is-active',closed&&!!selected);
  toggle.querySelector('.uc-more-label').textContent=closed&&selected?'更多 · '+selected.textContent:'更多';
}
function ucToggleMore(){
  const more=document.getElementById('ucMoreTabs');
  more.hidden=!more.hidden;
  ucSyncMore();
}

function ucUpdateUnits(){
  const units=UNIT_CATEGORIES[ucCurrentCat].units;
  const keys=Object.keys(units);
  const fromSel=document.getElementById('ucFromUnit');
  const toSel=document.getElementById('ucToUnit');
  fromSel.innerHTML=keys.map(k=>'<option value="'+k+'">'+units[k].name+'</option>').join('');
  toSel.innerHTML=keys.map(k=>'<option value="'+k+'">'+units[k].name+'</option>').join('');
  fromSel.value=keys[0];
  toSel.value=keys[1]||keys[0];
  const hints={fuel:'油耗单位互换含倒数关系，数值需大于或等于零；倒数为零时无法计算。',slope:'坡角按水平面计算，角度须介于 −90° 和 90° 之间。',typography:'CSS 像素按 96 px/英寸定义；实际印刷像素需另看分辨率。',cooking:'这里只换算体积，换算克数需要食材密度；美制量具不等同于所有地区的量具。',concentration:'仅转换物质的量浓度；与质量浓度互换需要物质的摩尔质量。',massconc:'仅转换质量浓度；与物质的量浓度互换需要物质的摩尔质量。',dose:'等效剂量与吸收剂量是不同物理量，不能直接互换。',absorbed:'吸收剂量与等效剂量是不同物理量，不能直接互换。',ratio:'比例单位换算只适用于相同的计量基准，质量比、体积比与摩尔比不能直接互换。',mils:'北约密位按一周 6400 密位计算，与毫弧度并不完全相同。'};
  const note=document.getElementById('ucNote');note.textContent=hints[ucCurrentCat]||'';note.hidden=!note.textContent;
}

function ucConvert(){
  const val=parseFloat(document.getElementById('ucInput').value);
  if(!Number.isFinite(val)){document.getElementById('ucResult').textContent='—';document.getElementById('ucQuickRef').innerHTML='';return;}
  const from=document.getElementById('ucFromUnit').value;
  const to=document.getElementById('ucToUnit').value;
  const result=ucCalculate(val,from,to);
  if(!Number.isFinite(result)){document.getElementById('ucResult').textContent='无法换算，请检查输入';document.getElementById('ucQuickRef').innerHTML='';return;}
  const formatted=Math.abs(result)>=1e9||(Math.abs(result)<0.0001&&result!==0)?result.toExponential(4):parseFloat(result.toFixed(6));
  document.getElementById('ucResult').textContent=formatted+' '+UNIT_CATEGORIES[ucCurrentCat].units[to].name;
  ucRenderQuickRef(val,from);
}

function ucCalculate(val,from,to){
  if(ucCurrentCat==='temperature')return ucConvertTemp(val,from,to);
  if(ucCurrentCat==='fuel'){
    if(val<0)return NaN;
    const kmPerL=from==='l100'?(val>0?100/val:NaN):val*(from==='mpgus'?1.609344/3.785411784:from==='mpguk'?1.609344/4.54609:1);
    if(!Number.isFinite(kmPerL))return NaN;
    return to==='l100'?(kmPerL>0?100/kmPerL:NaN):kmPerL/(to==='mpgus'?1.609344/3.785411784:to==='mpguk'?1.609344/4.54609:1);
  }
  if(ucCurrentCat==='slope'){
    if(from==='degree'&&(val<=-90||val>=90))return NaN;
    const ratio=from==='degree'?Math.tan(val*Math.PI/180):from==='percent'?val/100:val;
    return to==='degree'?Math.atan(ratio)*180/Math.PI:to==='percent'?ratio*100:ratio;
  }
  const units=UNIT_CATEGORIES[ucCurrentCat].units;
  return val*units[from].rate/units[to].rate;
}

function ucConvertTemp(val,from,to){
  let c;
  if(from==='c')c=val;
  else if(from==='f')c=(val-32)*5/9;
  else c=val-273.15;
  if(to==='c')return c;
  if(to==='f')return c*9/5+32;
  return c+273.15;
}

function ucRenderQuickRef(val,from){
  const units=UNIT_CATEGORIES[ucCurrentCat].units;
  const ref=document.getElementById('ucQuickRef');
  if(!Number.isFinite(val)){ref.innerHTML='';return;}
  let html='<h4>📋 常用换算参考（'+val+' '+units[from].name+'）</h4><div class="uc-ref-grid">';
  Object.entries(units).forEach(([k,u])=>{
    if(k===from)return;
    const r=ucCalculate(val,from,k);
    if(!Number.isFinite(r))return;
    const f=Math.abs(r)>=1e6||(Math.abs(r)<0.001&&r!==0)?r.toExponential(3):parseFloat(r.toFixed(4));
    html+='<div class="uc-ref-item" onclick="ucSetTarget(\''+k+'\')"><span>'+u.name+'</span><span class="ur-val">'+f+'</span></div>';
  });
  html+='</div>';
  ref.innerHTML=html;
}

function ucSetTarget(unit){
  document.getElementById('ucToUnit').value=unit;
  ucConvert();
}

function ucSwap(){
  const from=document.getElementById('ucFromUnit');
  const to=document.getElementById('ucToUnit');
  const tmp=from.value;from.value=to.value;to.value=tmp;
  ucConvert();
}

function ucCopyResult(){
  const text=document.getElementById('ucResult').textContent;
  if(text==='—'||text.startsWith('无法换算')){showToast('没有可复制的结果');return;}
  copyText(text);showToast('已复制结果');
}
ucInit();

