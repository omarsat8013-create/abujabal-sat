/* v84 «الفضاء الداكن» — أيقونات مرسومة بحشو متدرج + مجموعات التنقل. من غير مكتبات. */
(function(){
function G(id,a,b){ return '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'; }
var W='fill="#fff" fill-opacity=".92"';
var ICONS={
rx:{c:'#14b8a6',svg:'<svg viewBox="0 0 48 48">'+G('gi1','#5eead4','#0f766e')+'<rect x="3" y="14" width="42" height="21" rx="6" fill="url(#gi1)"/><rect x="8" y="20" width="16" height="8" rx="2.5" '+W+'/><circle cx="33" cy="24" r="3" '+W+'/><circle cx="40" cy="24" r="1.7" fill="#fff" fill-opacity=".6"/><rect x="9" y="37" width="6" height="3.5" rx="1.7" fill="url(#gi1)"/><rect x="33" y="37" width="6" height="3.5" rx="1.7" fill="url(#gi1)"/><path d="M12 11l6-5M36 11l-6-5" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round"/></svg>'},
remote:{c:'#f0b429',svg:'<svg viewBox="0 0 48 48">'+G('gi2','#fde68a','#d97706')+'<rect x="14" y="3" width="20" height="42" rx="8" fill="url(#gi2)"/><circle cx="24" cy="12.5" r="3.4" '+W+'/><circle cx="24" cy="24" r="5.5" fill="#fff" fill-opacity=".28"/><circle cx="24" cy="24" r="2.2" '+W+'/><rect x="18.5" y="32" width="11" height="3.2" rx="1.6" '+W+'/><rect x="18.5" y="37.5" width="11" height="3.2" rx="1.6" fill="#fff" fill-opacity=".6"/></svg>'},
fault:{c:'#ef4444',svg:'<svg viewBox="0 0 48 48">'+G('gi3','#fca5a5','#dc2626')+'<path d="M24 4.5c1.4 0 2.7.8 3.4 2l16.2 28.3c1.5 2.7-.4 6-3.4 6H7.8c-3 0-4.9-3.3-3.4-6L20.6 6.5c.7-1.2 2-2 3.4-2z" fill="url(#gi3)"/><rect x="21.8" y="16" width="4.4" height="13" rx="2.2" '+W+'/><circle cx="24" cy="34.2" r="2.7" '+W+'/></svg>'},
soft:{c:'#8b5cf6',svg:'<svg viewBox="0 0 48 48">'+G('gi4','#c4b5fd','#6d28d9')+'<path d="M17 4h14v3.5h-2.2v11.6l11.7 19.5c1.5 2.5-.3 5.6-3.2 5.6H10.7c-2.9 0-4.7-3.1-3.2-5.6l11.7-19.5V7.5H17z" fill="url(#gi4)"/><path d="M13 31h22l4.2 7.2c.5.9-.1 1.8-1.1 1.8H9.9c-1 0-1.6-.9-1.1-1.8z" fill="#fff" fill-opacity=".3"/><circle cx="22" cy="35" r="2" '+W+'/><circle cx="28.5" cy="33" r="1.4" '+W+'/></svg>'},
lib:{c:'#3b82f6',svg:'<svg viewBox="0 0 48 48">'+G('gi5','#93c5fd','#1d4ed8')+'<path d="M4 12a4 4 0 014-4h10.5l5 6H40a4 4 0 014 4v20a4 4 0 01-4 4H8a4 4 0 01-4-4z" fill="url(#gi5)"/><path d="M4 22h40v14a4 4 0 01-4 4H8a4 4 0 01-4-4z" fill="#fff" fill-opacity=".22"/><rect x="13" y="28" width="22" height="3" rx="1.5" '+W+'/><rect x="13" y="33.5" width="14" height="3" rx="1.5" fill="#fff" fill-opacity=".6"/></svg>'},
chip:{c:'#06b6d4',svg:'<svg viewBox="0 0 48 48">'+G('gi6','#67e8f9','#0e7490')+'<rect x="11" y="11" width="26" height="26" rx="6" fill="url(#gi6)"/><rect x="18" y="18" width="12" height="12" rx="3" '+W+'/><g fill="#22d3ee"><rect x="16" y="4" width="3.2" height="7" rx="1.6"/><rect x="22.4" y="4" width="3.2" height="7" rx="1.6"/><rect x="28.8" y="4" width="3.2" height="7" rx="1.6"/><rect x="16" y="37" width="3.2" height="7" rx="1.6"/><rect x="22.4" y="37" width="3.2" height="7" rx="1.6"/><rect x="28.8" y="37" width="3.2" height="7" rx="1.6"/><rect x="4" y="16" width="7" height="3.2" rx="1.6"/><rect x="4" y="22.4" width="7" height="3.2" rx="1.6"/><rect x="4" y="28.8" width="7" height="3.2" rx="1.6"/><rect x="37" y="16" width="7" height="3.2" rx="1.6"/><rect x="37" y="22.4" width="7" height="3.2" rx="1.6"/><rect x="37" y="28.8" width="7" height="3.2" rx="1.6"/></g></svg>'},
home:{c:'#22d3ee',svg:'<svg viewBox="0 0 48 48">'+G('gi9','#67e8f9','#0e7490')+'<path d="M24 4.5l17 13.8V40a3.5 3.5 0 01-3.5 3.5H10.5A3.5 3.5 0 017 40V18.3z" fill="url(#gi9)"/><path d="M18.5 43.5V29h11v14.5z" fill="#fff" fill-opacity=".38"/></svg>'},
info:{c:'#94a3b8',svg:'<svg viewBox="0 0 48 48">'+G('gi10','#cbd5e1','#64748b')+'<circle cx="24" cy="24" r="19" fill="url(#gi10)"/><rect x="21.4" y="21" width="5.2" height="15" rx="2.6" fill="#fff" fill-opacity=".94"/><circle cx="24" cy="14.6" r="3.1" fill="#fff" fill-opacity=".94"/></svg>'},
compass:{c:'#f0b429',svg:'<svg viewBox="0 0 48 48">'+G('gi11','#fde68a','#d97706')+'<circle cx="24" cy="24" r="19" fill="url(#gi11)"/><circle cx="24" cy="24" r="15.4" fill="#0b1425" fill-opacity=".34"/><path d="M31.5 16.5l-4.6 10.4-10.4 4.6 4.6-10.4z" fill="#fff" fill-opacity=".94"/><circle cx="24" cy="24" r="2.1" fill="#0b1425" fill-opacity=".55"/></svg>'},
maint:{c:'#f97316',svg:'<svg viewBox="0 0 48 48">'+G('gi7','#fdba74','#c2410c')+'<rect x="8" y="3" width="32" height="42" rx="8" fill="url(#gi7)"/><rect x="13" y="8" width="22" height="11" rx="3" '+W+'/><path d="M16 15l3-3 3 4 3-5 3 4 3-2" fill="none" stroke="#c2410c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="31" r="8" fill="#fff" fill-opacity=".26"/><path d="M24 31l4.5-4.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="31" r="2" '+W+'/></svg>'},
dish:{c:'#10b981',svg:'<svg viewBox="0 0 48 48">'+G('gi8','#6ee7b7','#047857')+'<path d="M24 36c-9 0-16-7-16-16L22 10c0 0 8 2 14 12-3 8-6 14-12 14z" fill="url(#gi8)"/><path d="M8 20c0 9 7 16 16 16" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M26 22l12-12" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round"/><circle cx="39" cy="9" r="3.6" '+W+'/><rect x="17" y="38" width="14" height="5" rx="2.5" fill="url(#gi8)"/></svg>'}
};
ICONS.rem=ICONS.remote;
var NAVI={
home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 7.2V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.8z"/></svg>',
rx:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="8" width="20" height="9" rx="3"/><rect x="5" y="11" width="7" height="3" rx="1" fill="#0a1224"/><circle cx="17" cy="12.5" r="1.4" fill="#0a1224"/><rect x="5" y="18.5" width="3" height="1.8" rx=".9"/><rect x="16" y="18.5" width="3" height="1.8" rx=".9"/></svg>',
soft:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2h6v1.8h-1v5.6l5.7 9.6c.8 1.3-.1 2.9-1.6 2.9H5c-1.5 0-2.4-1.6-1.6-2.9L9 9.4V3.8H8z"/></svg>',
lib:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 6a2 2 0 012-2h5l2.5 3H20a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2z"/></svg>',
maint:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 6.2l-3.4 3.4-2.7-.5-.5-2.7 3.4-3.4a5.6 5.6 0 00-7 7.3L3.6 17.8a2 2 0 002.8 2.8l7.5-7.8a5.6 5.6 0 006.6-6.6z"/></svg>',
more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>'
};
/* مجموعات الشريط السفلي: كل مجموعة معاها صفحاتها (تظهر كشرايح تحت الهيدر) */
var GROUPS=[
 {k:'home',l:'الرئيسية',p:['/']},
 {k:'rx',l:'الرسيفرات',p:['/rx']},
 {k:'rem',l:'بدائل الريموت',p:['/remotes']},
 {k:'soft',l:'السوفت',p:['/lab'],sub:[['/lab','مختبر السوفت'],['/editor','محرر القنوات'],['/bin','ملفات .bin'],['/updates','التحديثات'],['/convert','التحويل']]},
 {k:'lib',l:'المكتبة',p:['/library'],sub:[['/library','المكتبة'],['/files','كتالوج الملفات'],['/loaders','اللودرات']]},
 {k:'maint',l:'الصيانة',p:['/maint'],sub:[['/maint','الصيانة'],['/sim','القياسات والاختبارات']]},
 {k:'compass',l:'بوصلة الأقمار',p:['/compass']}
];
/* أبناء الأقسام في الدرج (شجرة). الرسيفرات = المعالجات بعددها */
var KIDS={
 soft:[{l:'مختبر السوفت',p:'/lab'},{l:'محرر القنوات',p:'/editor'},{l:'ملفات .bin',p:'/bin'},{l:'التحديثات',p:'/updates'},{l:'التحويل',p:'/convert'},{l:'القياسات',p:'/sim'}],
 lib:[{l:'المكتبة',p:'/library'},{l:'كتالوج الملفات',p:'/files'},{l:'اللودرات',p:'/loaders'}],
 maint:[{l:'مساعد الأعطال',fix:1},{l:'محاكي الملتيميتر',p:'/maint'},{l:'بوصلة الأقمار',p:'/compass'}]
};
var PGLBL={gx:'جي اكس (GX)',sunplus:'صن بلص (Sunplus)',ali:'علي (ALi)',montage:'مونتاج (Montage)',novatek:'نوفاتيك (Novatek)',hisil:'هاي سيلكون (HiSilicon)',tdx:'TDX 3329',unk:'غير محدد',daky:'داكي',vanilla:'فانيلا',other:'غير محدد'};
var PGORD=['gx','sunplus','ali','montage','novatek','hisil','tdx','unk'];
function rxGroups(){
  var a=[]; try{ if(catState()==='ready') a=(window.__rxIdx?window.__rxIdx():[])||[]; }catch(e){ a=[]; }
  var cnt={}; a.forEach(function(m){ var k=m.grp||'unk'; cnt[k]=(cnt[k]||0)+1; });
  var out=[];
  PGORD.forEach(function(k){ if(cnt[k]) out.push({l:PGLBL[k]||k,grp:k,n:cnt[k]}); });
  Object.keys(cnt).forEach(function(k){ if(PGORD.indexOf(k)<0) out.push({l:PGLBL[k]||k,grp:k,n:cnt[k]}); });
  return out;
}
/* أقسام الرسيفرات الثابتة تحت مجموعات المعالجات في الدرج — كلها صفحات موجودة جوه /rx */
var RXKIDS=[{l:'الماركات',rxscr:'brands'},{l:'جاهز للتحميل',rxscr:'dl'},{l:'معرفة المعالج من ملف',rxscr:'cpu'},{l:'أدوات سريعة',rxscr:'tools'},
 {l:'التركيبات والترددات',rxscr:'soon',rxsec:'inst'},{l:'الشفرات والكامات',rxscr:'soon',rxsec:'cam'},{l:'الإنيجما2',rxscr:'soon',rxsec:'en2'},{l:'الأندرويد',rxscr:'soon',rxsec:'and'}];
function kidsOf(g){
  if(!g) return [];
  if(g.k==='rx') return rxGroups().concat(RXKIDS);
  return KIDS[g.k]||[];
}
function chip(t,g){ return '<span class="chp'+(g?' g':'')+'">'+t+'</span>'; }
/* حالة الكتالوج: ready / loading / failed — عشان مانعرضش 0 قبل ما البيانات توصل */
function catState(){
  try{ if(self.AJS_CATALOG&&self.AJS_CATALOG.records&&self.AJS_CATALOG.records.length) return 'ready'; }catch(e){}
  return window.__catFail?'failed':'loading';
}
function counts(){
  var o={rx:null,codes:null,brands:null,faults:null,sats:0,cat:catState()};
  if(o.cat==='ready'){
    try{ o.rx=(window.__rxIdx?window.__rxIdx().length:null); }catch(e){ o.rx=null; }
  }
  try{ var R=self.AJS_REMOTES||{codes:[]}, O=self.AJS_REMOTES_OMAR||{codes:[],brand_codes:[]}; o.codes=(R.codes||[]).length+(O.codes||[]).length; o.brands=(O.brand_codes||[]).length; }catch(e){}
  try{ if(self.AJS_FAULTS){ var F=self.AJS_FAULTS.faults||[]; var X=self.AJS_FAULTS_OWN||[]; o.faults=F.length+X.length; } }catch(e){}
  return o;
}
self.AJS_UI={icons:ICONS,navIcons:NAVI,groups:GROUPS,chip:chip,counts:counts,catState:catState,kidsOf:kidsOf,rxGroups:rxGroups};
})();

/* v98 زرار عرض شبكة/قائمة لكل صفحات القوائم — يتفكر في الجهاز (localStorage) */
(function(){
var KEY='ajs_viewmode', ITEM='.loader,.partcard,.hcard,.toolcard,.fam', mode='list', pend=0;
try{ if(localStorage.getItem(KEY)==='grid') mode='grid'; }catch(e){}
function mark(){
  pend=0;
  var v=document.getElementById('view'); if(!v) return;
  var items=v.querySelectorAll(ITEM), hosts=[], i, p;
  for(i=0;i<items.length;i++){ p=items[i].parentNode; if(p&&p._vmN===undefined){ p._vmN=0; hosts.push(p); } if(p) p._vmN++; }
  for(i=0;i<hosts.length;i++){ p=hosts[i]; if(p._vmN>=2) p.classList.add('vm-host'); else p.classList.remove('vm-host'); p._vmN=undefined; }
  var bar=document.getElementById('vmbar'); if(bar) bar.hidden=!v.querySelector('.vm-host');
}
function sched(){ if(!pend){ pend=1; setTimeout(mark,40); } }
function apply(){
  document.body.classList.toggle('vm-grid',mode==='grid');
  var b=document.getElementById('vmchip'); if(!b) return;
  b.setAttribute('aria-pressed',mode==='grid'?'true':'false');
  b.innerHTML=(mode==='grid'?'<svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor"><rect x="2" y="2" width="7" height="7" rx="1.6"/><rect x="11" y="2" width="7" height="7" rx="1.6"/><rect x="2" y="11" width="7" height="7" rx="1.6"/><rect x="11" y="11" width="7" height="7" rx="1.6"/></svg>':'<svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor"><rect x="2" y="3" width="16" height="3.6" rx="1.4"/><rect x="2" y="8.2" width="16" height="3.6" rx="1.4"/><rect x="2" y="13.4" width="16" height="3.6" rx="1.4"/></svg>')+' '+(mode==='grid'?'عرض: شبكة':'عرض: قائمة');
  b.setAttribute('aria-label',mode==='grid'?'عرض شبكة':'عرض قائمة'); b.title=mode==='grid'?'العرض الحالي: شبكة. اضغط للقائمة العمودية':'العرض الحالي: قائمة. اضغط للشبكة';
}
function init(){
  var v=document.getElementById('view'); if(!v||!v.parentNode) return false;
  if(!document.getElementById('vmchip')){
    var bar=document.createElement('div'); bar.id='vmbar'; bar.hidden=true;
    var b=document.createElement('button'); b.type='button'; b.id='vmchip'; b.className='vmchip';
    bar.appendChild(b); v.parentNode.insertBefore(bar,v);
    b.addEventListener('click',function(){ mode=(mode==='grid')?'list':'grid'; try{ localStorage.setItem(KEY,mode); }catch(e){} apply(); });
  }
  apply(); mark();
  new MutationObserver(sched).observe(v,{childList:true,subtree:true});
  return true;
}
function go(){ if(!init()) setTimeout(go,150); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
self.AJS_VIEWMODE={get:function(){return mode;}};
})();

/* v98 سحب لفتح/قفل الدرج الجانبي (RTL: الدرج على اليمين). v100: بيشتغل على touchmove (مش بس touchend) وحافة أوسع */
(function(){
var EDGE=32, MINX=44, st=null;
function sheet(){ return document.getElementById('dsheet'); }
function isOpen(){ var d=sheet(); return !!(d&&d.classList.contains('open')); }
function hScroller(el){
  while(el&&el!==document.body&&el.nodeType===1){
    if(el.scrollWidth>el.clientWidth+4){ var o=getComputedStyle(el).overflowX; if(o==='auto'||o==='scroll') return true; }
    el=el.parentNode;
  }
  return false;
}
function blocked(t){
  return !!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],canvas,.labside,.modal,.dback,.dzoom'));
}
function fire(m,dx){
  var b=document.getElementById('menubtn'); if(!b) return;
  if(m==='open'&&dx<0&&!isOpen()) b.click();
  else if(m==='close'&&dx>0&&isOpen()) b.click();
}
document.addEventListener('touchstart',function(e){
  st=null; if(e.touches.length!==1) return;
  var t=e.touches[0], W=document.documentElement.clientWidth||window.innerWidth, open=isOpen(), tg=e.target;
  if(open){
    var d=sheet(), s=document.getElementById('dscrim');
    if(!(d&&d.contains(tg))&&!(s&&(tg===s||s.contains(tg)))) return;
    st={x:t.clientX,y:t.clientY,mode:'close',t:Date.now()};
  } else {
    if(window.innerWidth-t.clientX>EDGE&&W-t.clientX>EDGE) return;
    if(blocked(tg)||hScroller(tg)||document.body.classList.contains('dslock')) return;
    st={x:t.clientX,y:t.clientY,mode:'open',t:Date.now()};
  }
},{passive:true});
function chk(e,final){
  if(!st) return;
  var t=(final?e.changedTouches:e.touches)[0]; if(!t) return;
  var dx=t.clientX-st.x, dy=t.clientY-st.y;
  if(Date.now()-st.t>2000){ st=null; return; }
  if(Math.abs(dy)>Math.abs(dx)*1.2&&Math.abs(dy)>14){ st=null; return; }
  if(Math.abs(dx)>=MINX&&Math.abs(dx)>=Math.abs(dy)*1.2){ var m=st.mode; st=null; fire(m,dx); }
}
document.addEventListener('touchmove',function(e){ chk(e,false); },{passive:true});
document.addEventListener('touchend',function(e){ chk(e,true); st=null; },{passive:true});
document.addEventListener('touchcancel',function(){ st=null; },{passive:true});
})();
