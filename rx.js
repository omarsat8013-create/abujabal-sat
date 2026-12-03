/* قسم الرسيفرات (receivers-hub) — مبني على كتالوج catalog.js اللي في البرنامج.
   هيكل: بحث + تصفح بالماركة + بالمعالج + صفحة موديل بتبويبات + الأحدث + أدوات سريعة.
   مفيش أي محتوى جديد بيتحمّل من برّه؛ كل حاجة من الكتالوج الموجود. */
(function(){
'use strict';
var BR=[ /* [regex, EN, AR] — بالترتيب: الأخص الأول */
  [/echolink|echolinck|ecolink|\bEL[- ]?\d/i,'Echolink','إيكولينك'],
  [/echostar|\bES-\d/i,'Echostar','إيكوستار'],
  [/startrack|startrek|star terk|track star|\bstarsat\b|\bSR-\d/i,'Starsat / StarTrack','ستار سات / ستار تراك'],
  [/starcom|satcom/i,'Starcom','ستاركوم'],
  [/tiger|\bboss\b|red tiger|one million|QR-One/i,'Tiger','تايجر'],
  [/neosat/i,'Neosat','نيو سات'],
  [/openbox/i,'Openbox','أوبن بوكس'],
  [/hyper/i,'Hyper','هايبر'],
  [/goldstar|supergolden|golden/i,'Goldstar','جولد ستار'],
  [/truman|\bTM\d|tman/i,'Truman','ترومان'],
  [/protech/i,'Protech','بروتيك'],
  [/qmax/i,'Qmax','كيوماكس'],
  [/salek|salik/i,'Salek','سالك'],
  [/vizio/i,'Vizio','فيزيو'],
  [/samtel/i,'Samtel','سامتل'],
  [/diamond/i,'Diamond','دايموند'],
  [/haier/i,'Haier','هاير'],
  [/dynasat/i,'Dynasat','داينا سات'],
  [/digisat/i,'Digisat','ديجي سات'],
  [/azfox|azsany/i,'AZ','أز فوكس / أز'],
  [/solid/i,'Solid','سوليد'],
  [/melbon/i,'Melbon','ميلبون'],
  [/digibox/i,'Digibox','ديجي بوكس'],
  [/sony/i,'Sony','سوني'],
  [/hd world/i,'HD World','إتش دي وورلد'],
  [/premium/i,'Premium','بريميوم'],
  [/neosat/i,'Neosat','نيو سات']
];
var FAMN={sunplus:'صن بلص',daky:'داكي',montage:'مونتاج',vanilla:'فانيلا',ali:'علي',gx:'جي اكس',other:'غير محدد'};
var S={grp:'',screen:'home',q:'',brand:'',chip:'',id:'',tab:'soft',ch:'all',dlOnly:false,limit:24};
/* تقسيم المعالجات بترتيب مصراوي سات (قسم «الريسيفرات» في المنتدى: جي اكس ← صن بلص ← علي ← مونتاج ← نوفاتيك ← هاي سيلكون ← TDX).
   مصراوي بيقسّم الأنواع من تحت: «Sunplus 1506 HD» و«1507 HD» و«1512 HD» والكومبو والأجهزة الجديدة (2517D / 2517 / 2507 / 2569)،
   ونوع المعالج بالظبط (1506TV / 1506HV / 1506G …) بيتسجل في موسوعة الريسيفرات على صفحة كل جهاز. */
var PG=[
 {k:'gx',ar:'جي اكس (GX)',secs:[{n:'GX 6605 / 6605S HD',t:['GX 6605','GX 6605S']},{n:'GX 6607 H2 / 6621 / 6605H HD',t:['GX 6605H','GX 6607H2','GX 6621']}]},
 {k:'sunplus',ar:'صن بلص (Sunplus)',secs:[{n:'Sunplus 1506 HD',t:['1506TV','1506HV','1506G','1506C','1506F','1506T','1506LV','1506E','1506']},{n:'Sunplus 1507 HD',t:['1507A','1507G','1507']},{n:'Sunplus 1512 HD',t:['1512']},{n:'الكومبو (Combo)',t:['Combo']},{n:'الأجهزة الجديدة (2517D / 2517 / 2507 / 2569)',t:['2517D','2517','2507L','2507','2569']}]},
 {k:'ali',ar:'علي (ALi)',secs:[{n:'ALI HD',t:['ALI3510A','ALI3510C','ALI3510','ALI3511','ALI3601','ALI3602','ALI3606','ALI3612','ALI3503','ALI']}]},
 {k:'montage',ar:'مونتاج (Montage)',secs:[]},
 {k:'novatek',ar:'نوفاتيك (Novatek)',secs:[]},
 {k:'hisil',ar:'هاي سيلكون (HiSilicon)',secs:[]},
 {k:'tdx',ar:'TDX 3329',secs:[]},
 {k:'unk',ar:'غير محدد',secs:[]}
];
var PGBY={}; PG.forEach(function(g){ PGBY[g.k]=g; });
var TYPE_OVERRIDE={ /* تصحيحات موثقة: الدليل في ملاحظة كل سطر */
  '50f90f68de681a63':'ALI3510C',   /* NEOSAT SX8888: الاسم ALI 3510C وفحص البوت لودر طلع ALi (الكتالوج كان مسجله صن بلص) */
  '69a0117c55776608':null           /* TRACK STAR 7000 M3105D: الكتالوج montage بس بنية البوت ALi-style → غير محدد */
};
function typeLabel(t){
  if(t==='1506') return '1506 (النوع مش محدد)';
  if(t==='ALI') return 'ALI (الرقم مش محدد)';
  if(t==='GX') return 'GX (النوع مش محدد)';
  return t;
}
function uniq(a){ var o=[]; a.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; }
function procOf(r){
  if(Object.prototype.hasOwnProperty.call(TYPE_OVERRIDE,r.id)){ var o=TYPE_OVERRIDE[r.id]; return o?classify(o):{g:'unk',t:''}; }
  var txt=cl((r.models||[]).join(' ')+' '+(r.chip&&r.chip!=='unknown'?r.chip:'')).replace(/%[0-9A-Fa-f]{2}/g,' '), m, c;
  /* صن بلص: لو الاسم فيه أكتر من نوع مختلف، مفيش تخمين → النوع العام */
  c=uniq((txt.match(/(?:^|[^0-9])150[67]\s?[-_ ]?(?:TV|HV|LV|G|C|F|T|E|A)(?![A-Za-z])/gi)||[]).map(function(x){ return x.replace(/^\D+/,'').replace(/[^0-9A-Za-z]/g,'').toUpperCase(); }));
  if(c.length===1) return classify(c[0]);
  if(c.length>1) return classify('1506');
  c=uniq((txt.match(/(?:^|[^0-9])(?:2517D|2517|2507L|2507|2569)/gi)||[]).map(function(x){ return x.replace(/^\D+/,'').toUpperCase(); }));
  if(c.length===1) return classify(c[0]);
  if(/(?:^|[^0-9])1512/.test(txt)) return classify('1512');
  if(/(?:^|[^0-9])1507/.test(txt)) return classify('1507');
  if(/(?:^|[^0-9])1506/.test(txt)) return classify('1506');
  c=uniq((txt.match(/ALI\s?-?(?:3510[A-C]?|3511|360[126]S?|3612|3503)/gi)||[]).map(function(x){ return 'ALI'+x.replace(/[^0-9A-Z]/gi,'').replace(/^ALI/i,'').toUpperCase().replace(/S$/,''); }));
  if(c.length===1) return classify(c[0]);
  if(r.family==='ali'){
    c=uniq((txt.match(/(?:^|[^0-9])(?:3510[A-C]?|3511|360[126]|3612|3503)(?![0-9])/g)||[]).map(function(x){ return 'ALI'+x.replace(/^[^0-9]/,''); }));
    return classify(c.length===1?c[0]:'ALI');
  }
  if(c.length>1) return classify('ALI');
  m=/GX\s?-?(6605S|6605H|6605|6607H2|6621)/i.exec(txt);
  if(m) return classify('GX '+m[1].toUpperCase());
  if(r.family==='gx') return classify('GX');
  return {g:'unk',t:''};
}
function classify(t){
  var i,j;
  for(i=0;i<PG.length;i++) for(j=0;j<PG[i].secs.length;j++) if(PG[i].secs[j].t.indexOf(t)>=0) return {g:PG[i].k,t:t};
  if(/^GX/.test(t)) return {g:'gx',t:t};
  if(/^ALI/.test(t)) return {g:'ali',t:t};
  if(/^(15|25)/.test(t)) return {g:'sunplus',t:t};
  return {g:'unk',t:''};
}
var _idx=null;
function cl(s){ return (typeof catClean==='function')?catClean(s):String(s==null?'':s).replace(/[_+]+/g,' ').replace(/\s+/g,' ').trim(); }
function E(s){ return (typeof esc==='function')?esc(s):String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function recs(){ return (typeof catAll==='function')?catAll():[]; }
function brandOf(r){
  var name=(r.models||[]).join(' ')+' '+String(r.brand||'');
  for(var i=0;i<BR.length;i++){ if(BR[i][0].test(name)) return {k:BR[i][1],ar:BR[i][2]}; }
  var b=cl(String(r.brand||'').replace(/\(.*$/,''));
  if(b && !/^unknown/i.test(b)) return {k:b,ar:b};
  return {k:'غير محدد',ar:'غير محدد'};
}
function title(r){ var m=cl((r.models||[])[0]||''); if(m.length<4||/^[a-z0-9]{12,}$/i.test(m)) m=(r.brand&&!/unknown/i.test(r.brand)?cl(String(r.brand).replace(/\(.*$/,'')):'ملف')+(m?' '+m:''); return m.slice(0,80); }
function isSoft(r){ return r.kind==='firmware'||r.kind==='firmware-archive'||r.kind==='firmware-or-dump'; }
function isDump(r){ return r.kind==='dump'||r.kind==='firmware-or-dump'; }
function build(){
  var all=recs(), out=[], i;
  for(i=0;i<all.length;i++){
    var r=all[i], b=brandOf(r), t=title(r), pc=procOf(r);
    out.push({r:r,id:r.id,name:t,brand:b.k,brandAr:b.ar,chip:(r.chip&&r.chip!=='unknown')?r.chip:'',fam:r.family||'other',
      grp:pc.g,ptype:pc.t,dl:!!r.dl,date:r.fetched_at||'',hay:cl(t+' '+b.k+' '+b.ar+' '+(r.chip||'')+' '+(FAMN[r.family]||'')+' '+pc.t+' '+PGBY[pc.g].ar+' '+(r.models||[]).join(' ')).toLowerCase()});
  }
  _idx=out; return out;
}
function idx(){ return _idx||build(); }
function byId(id){ var a=idx(); for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
function match(m){
  var w=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  for(var i=0;i<w.length;i++) if(m.hay.indexOf(w[i])<0) return false;
  return true;
}
function counts(key){ var o={}; idx().forEach(function(m){ var k=m[key]||''; if(k) o[k]=(o[k]||0)+1; }); return o; }
function sortedKeys(o){ return Object.keys(o).sort(function(a,b){ return o[b]-o[a]||a.localeCompare(b); }); }
function backBtn(label,to){ return '<button type="button" class="btn btn-ghost sm" data-rx="'+to+'">← '+label+'</button>'; }
function empty(msg,btn){ return '<div class="callout note"><b>لسه مفيش ملفات هنا</b>'+msg+'</div>'+(btn||''); }
function rowCard(m){
  var r=m.r;
  return '<button type="button" class="loader rxrow" data-rx="model" data-id="'+E(m.id)+'">'+
    '<div class="head"><span class="nm">'+E(m.name)+'</span>'+(m.dl?'<span class="badge">⬇ تحميل مباشر</span>':'')+'</div>'+
    '<div class="does">'+[m.brandAr,(m.ptype?typeLabel(m.ptype):(m.chip||'')),PGBY[m.grp].ar,catSize(r.size)].filter(Boolean).map(E).join(' · ')+'</div></button>';
}
function list(arr,more){
  if(!arr.length) return '<div class="callout note"><b>مفيش نتيجة</b>جرّب رقم معالج (1506 · 3510 · 6605) أو اسم ماركة تانية.</div>';
  var h=arr.slice(0,S.limit).map(rowCard).join('');
  if(arr.length>S.limit) h+='<button type="button" class="btn btn-sec sm" data-rx="more" style="margin-top:8px">عرض كمان ('+(arr.length-S.limit)+' فاضل)</button>';
  return h;
}
function searchBox(){
  return '<div class="binsearch"><input type="text" id="rxQ" placeholder="ماركة أو موديل أو معالج (مثال: Echolink أو 1506 أو 6605)" value="'+E(S.q)+'" aria-label="بحث في الرسيفرات"></div>';
}
function viewHome(){
  var a=idx(), dlc=a.filter(function(m){return m.dl;}).length;
  var h='<div class="card"><h2>الرسيفرات<span class="sub">'+a.length+' سجل · '+dlc+' للتحميل المباشر جوه البرنامج</span></h2>'+searchBox()+
    '<div class="grid2 rxtiles">'+
    '<button type="button" class="btn btn-sec" data-rx="brands">تصفح بالماركة</button>'+
    '<button type="button" class="btn btn-sec" data-rx="chips">تصفح بالمعالج</button>'+
    '<button type="button" class="btn btn-primary" data-rx="dlonly">جاهز للتحميل ('+dlc+')</button>'+
    '<button type="button" class="btn btn-sec" data-rx="cpu">معرفة المعالج من ملف</button>'+
    '<button type="button" class="btn btn-sec" data-rx="tools">أدوات سريعة</button></div></div>';
  if(S.q.trim()){
    var res=a.filter(match);
    h+='<div class="card"><h2>نتيجة البحث<span class="sub">'+res.length+' سجل</span></h2>'+list(res)+'</div>';
    return h;
  }
  var recent=a.slice().sort(function(x,y){ return String(y.date).localeCompare(String(x.date))||(y.dl-x.dl); });
  h+='<div class="card"><h2>الأحدث<span class="sub">آخر ما اتضاف للكتالوج (التحميل المباشر الأول)</span></h2>'+list(recent.slice(0,8))+'</div>';
  h+='<div class="card"><h2>أقسام الموديل<span class="sub">كل صفحة موديل فيها دول</span></h2>'+
    '<div class="rxsecs"><span class="badge">سوفتات</span><span class="badge">فلاشة / دامب</span><span class="badge">ملفات قنوات</span><span class="badge">لودر</span><span class="badge">مشاكل وحلول</span></div>'+
    '<div class="caption">الأقسام اللي لسه ملهاش ملفات بتظهر بحالة «لسه مفيش ملفات هنا» عشان تعرف إنها موجودة وهتتملي.</div></div>';
  return h;
}
function viewBrands(){
  var c=counts('brand'), keys=sortedKeys(c), ar={};
  idx().forEach(function(m){ ar[m.brand]=m.brandAr; });
  return backBtn('الرسيفرات','home')+'<div class="card"><h2>الماركات<span class="sub">'+keys.length+' ماركة</span></h2><div class="rxgrid">'+
    keys.map(function(k){ return '<button type="button" class="btn btn-sec rxb" data-rx="brand" data-v="'+E(k)+'"><b>'+E(ar[k]||k)+'</b><i>'+c[k]+' سجل</i></button>'; }).join('')+'</div></div>';
}
function viewBrand(){
  var arr=idx().filter(function(m){ return m.brand===S.brand; });
  var nm=arr.length?arr[0].brandAr:S.brand;
  return backBtn('الماركات','brands')+'<div class="card"><h2>'+E(nm)+'<span class="sub">'+arr.length+' سجل</span></h2>'+list(arr)+'</div>';
}
function gcount(g){ return idx().filter(function(m){ return m.grp===g; }).length; }
function viewChips(){
  var h=backBtn('الرسيفرات','home')+'<div class="card"><h2>المعالجات<span class="sub">بترتيب أقسام مصراوي سات</span></h2>';
  PG.forEach(function(g){
    var n=gcount(g.k);
    h+='<button type="button" class="loader rxrow" data-rx="grp" data-v="'+g.k+'"><div class="head"><span class="nm">'+E(g.ar)+'</span><span class="badge">'+(n?n+' سجل':'لسه فاضي')+'</span></div>'+
      (g.secs.length?'<div class="does">'+g.secs.map(function(x){ return E(x.n); }).join(' · ')+'</div>':(g.k==='unk'?'<div class="does">موديلات معالجها مش مؤكد أو خارج التقسيم، مفيش تخمين</div>':''))+'</button>';
  });
  return h+'<div class="caption">التقسيم من منتدى مصراوي سات (الريسيفرات ← المعالج). النوع بالظبط (1506TV / 1506HV / 1506G …) بيتسجل في صفحة كل جهاز.</div></div>';
}
function viewGroup(){
  var g=PGBY[S.grp]||PGBY.unk, all=idx().filter(function(m){ return m.grp===g.k; });
  var h=backBtn('المعالجات','chips')+'<div class="card"><h2>'+E(g.ar)+'<span class="sub">'+all.length+' سجل</span></h2>';
  if(!g.secs.length) return h+(all.length?list(all):empty('مفيش موديلات متسجلة في القسم ده لسه.'))+'</div>';
  var seen={};
  g.secs.forEach(function(sec){
    h+='<div class="rxsec"><div class="rxsech">'+E(sec.n)+'</div><div class="rxgrid">';
    sec.t.forEach(function(t){
      var n=all.filter(function(m){ return m.ptype===t; }).length; seen[t]=1;
      h+='<button type="button" class="btn '+(n?'btn-sec':'btn-ghost')+' rxb" data-rx="chip" data-v="'+E(g.k+'|'+t)+'"><b dir="ltr">'+E(typeLabel(t))+'</b><i>'+(n?n+' سجل':'فاضي')+'</i></button>';
    });
    h+='</div></div>';
  });
  var other=uniq(all.map(function(m){ return m.ptype; }).filter(function(t){ return t&&!seen[t]; }));
  if(other.length) h+='<div class="rxsec"><div class="rxsech">أنواع تانية</div><div class="rxgrid">'+other.map(function(t){ var n=all.filter(function(m){return m.ptype===t;}).length; return '<button type="button" class="btn btn-sec rxb" data-rx="chip" data-v="'+E(g.k+'|'+t)+'"><b dir="ltr">'+E(t)+'</b><i>'+n+' سجل</i></button>'; }).join('')+'</div></div>';
  return h+'<button type="button" class="btn btn-sec sm" data-rx="chip" data-v="'+E(g.k+'|*')+'" style="margin-top:10px">كل موديلات '+E(g.ar)+' ('+all.length+')</button></div>';
}
function viewChip(){
  var p=String(S.chip).split('|'), g=PGBY[p[0]]||PGBY.unk, t=p[1]||'*';
  var arr=idx().filter(function(m){ return m.grp===g.k && (t==='*'||m.ptype===t); });
  return backBtn(g.ar,'grpback')+'<div class="card"><h2>'+E(g.ar)+(t!=='*'?' — <span dir="ltr">'+E(typeLabel(t))+'</span>':'')+'<span class="sub">'+arr.length+' سجل</span></h2>'+
    (arr.length?list(arr):empty('مفيش موديلات متسجلة للنوع ده لسه. الأنواع الفاضية بتتملي مع إضافة ملفات جديدة.'))+'</div>';
}
function viewDl(){
  var arr=idx().filter(function(m){return m.dl;});
  return backBtn('الرسيفرات','home')+'<div class="card"><h2>جاهز للتحميل المباشر<span class="sub">'+arr.length+' ملف · بصمة sha256 بتتراجع قبل الحفظ</span></h2>'+list(arr)+'</div>';
}
function viewCpu(){
  return backBtn('الرسيفرات','home')+'<div class="card"><h2>معرفة المعالج من الملف<span class="sub">بيشتغل على جهازك بس، الملف مابيتبعتش لأي سيرفر</span></h2>'+
    '<label class="drop"><input type="file" id="rxCpuFile" class="hidden-input" aria-label="اختار ملف سوفت أو دامب فلاشة"><span class="t">اختار ملف السوفت أو الدامب</span>'+
    '<span class="s">ملف كامل (.bin أو dump) لحد 32 ميجا. لو مضغوط (zip/rar) فك الضغط الأول</span></label>'+
    '<div id="rxCpuOut"></div></div>'+
    '<div class="callout note"><b>بيعرف إيه</b>صن بلص (Sunplus) وعلي (ALi) من بصمة البوت لودر. «متأكد» يعني لقيت البصمة نفسها، و«غالبًا» يعني بنية ناقصة، و«مش متأكد» يعني مفيش دليل كفاية ومش هخمّن. الطراز الدقيق (مثلًا 1506C أو 1506G) بيتحدد من البوردة والرقاقة.</div>';
}
function cpuShow(file){
  var out=document.getElementById('rxCpuOut'); if(!out) return;
  if(file.size>33554432){ out.innerHTML='<div class="callout warn"><b>الملف كبير</b>أقصى حجم 32 ميجا.</div>'; return; }
  out.innerHTML='<div class="caption">بيفحص '+E(file.name)+'…</div>';
  var fr=new FileReader();
  fr.onerror=function(){ out.innerHTML='<div class="callout warn"><b>مقدرتش أقرأ الملف</b>جرّب تاني.</div>'; };
  fr.onload=function(){
    var u8=new Uint8Array(fr.result), r=self.rxDetect(u8);
    var cls=r.confKey==='sure'?'ok':(r.confKey==='likely'?'auth':'unk');
    var h='<div class="loader catcard"><div class="head"><span class="nm">'+E(r.famAr)+'</span><span class="catst '+cls+'">'+E(r.conf)+'</span></div>'+
      (r.type?'<div class="does" dir="auto"><b>النوع الدقيق: '+E(r.type)+'</b> <span class="badge">'+E(r.typeSrc)+'</span></div>':(r.family?'<div class="does">النوع الدقيق: <b>مش مكتوب في الملف</b> (مش هخمّن)</div>':''))+
      (r.chip?'<div class="does" dir="auto">الشريحة: '+E(r.chip)+'</div>':'')+
      '<div class="does">الملف: '+E(file.name)+' · '+E(catSize(file.size))+'</div>'+
      '<div class="does">'+E(r.flash.text)+'</div>'+
      r.evidence.map(function(x){ return '<div class="catsha">دليل: '+E(x)+'</div>'; }).join('')+
      r.notes.map(function(x){ return '<div class="caption">'+E(x)+'</div>'; }).join('')+'</div>';
    out.innerHTML=h;
    if(typeof catShaHex==='function') catShaHex(fr.result).then(function(hx){ var d=document.getElementById('rxCpuOut'); if(d) d.insertAdjacentHTML('beforeend','<div class="catsha" dir="ltr">sha256 '+E(hx)+'</div>'); }).catch(function(){});
  };
  fr.readAsArrayBuffer(file);
}
function viewTools(){
  var T=[['@cpu','معرفة المعالج','اختار سوفت أو دامب من جهازك واعرف المعالج'],['/lab','مختبر السوفت','افتح سوفت واعرف المعالج والأقسام'],['/editor','محرر القنوات','ترتيب وتعريب وتعديل ملف القنوات'],
    ['/convert','التحويل','تحويل ملف قنوات بين المعالجات'],['/files','ملفات الرسيفرات','الكتالوج الكامل بالبحث والعائلات'],
    ['/loaders','اللودرات','لودرات وطريقة استخدامها'],['/maint','الصيانة','دوائر وأعطال وشرح الأجزاء']];
  return backBtn('الرسيفرات','home')+'<div class="card"><h2>أدوات سريعة</h2>'+T.map(function(t){
    return '<button type="button" class="loader rxrow" data-rx="'+(t[0]==='@cpu'?'cpu':'go')+'" data-v="'+t[0]+'"><div class="head"><span class="nm">'+t[1]+'</span></div><div class="does">'+t[2]+'</div></button>';
  }).join('')+'</div>';
}
var CHF=[['all','الكل'],['ar','عربي'],['en','إنجليزي'],['isl','إسلامي'],['chr','مسيحي'],['nile','نايل سات'],['mob','متحرك']];
function viewModel(){
  var m=byId(S.id);
  if(!m) return backBtn('الرسيفرات','home')+'<div class="callout warn"><b>السجل مش موجود</b>ممكن يكون اتشال من الكتالوج.</div>';
  var r=m.r, sib=idx().filter(function(x){ return x.grp===m.grp && x.ptype && x.ptype===m.ptype && x.id!==m.id; }).slice(0,4);
  var tabs=[['soft','سوفتات'],['dump','فلاشة / دامب'],['chan','ملفات قنوات'],['load','لودر'],['fix','مشاكل وحلول']];
  var h=backBtn('رجوع','back')+'<div class="card"><h2 style="margin-bottom:6px">'+E(m.name)+'</h2>'+
    '<div class="rxmeta"><span class="badge">'+E(m.brandAr)+'</span>'+'<span class="badge">'+E(PGBY[m.grp].ar)+'</span>'+(m.ptype?'<span class="badge" dir="ltr">'+E(typeLabel(m.ptype))+'</span>':'<span class="badge">النوع مش محدد</span>')+'<span class="badge">البوردة: غير مسجلة</span></div>'+
    '<div class="choices rxtabs" id="rxTabs">'+tabs.map(function(t){ return '<button type="button" data-rx="tab" data-v="'+t[0]+'" class="'+(S.tab===t[0]?'on':'')+'">'+t[1]+'</button>'; }).join('')+'</div></div>';
  var body='';
  if(S.tab==='soft'){
    body=isSoft(r)?catCard(r):empty('ملف السوفت الكامل للموديل ده لسه ما اتسجلش. الملف المسجل ليه دامب فلاشة، شوف تبويب «فلاشة / دامب».');
  } else if(S.tab==='dump'){
    body=isDump(r)?catCard(r):empty('مفيش دامب فلاشة مسجل للموديل ده لسه.');
  } else if(S.tab==='chan'){
    body='<div class="choices">'+CHF.map(function(c){ return '<button type="button" data-rx="ch" data-v="'+c[0]+'" class="'+(S.ch===c[0]?'on':'')+'">'+c[1]+'</button>'; }).join('')+'</div>'+
      empty('ملفات القنوات ('+E((CHF.filter(function(c){return c[0]===S.ch;})[0]||CHF[0])[1])+') لسه ما اتربطتش بالموديل ده. تقدر تفتح أي ملف قنوات عندك في المحرر وتعدله.',
      '<button type="button" class="btn btn-primary" data-rx="go" data-v="/editor" style="margin-top:8px">افتح محرر القنوات</button>');
  } else if(S.tab==='load'){
    body=empty('اللودر الخاص بالموديل ده لسه ما اتسجلش. اللودرات العامة موجودة في تاب اللودرات.',
      '<button type="button" class="btn btn-sec" data-rx="go" data-v="/loaders" style="margin-top:8px">افتح اللودرات</button>');
  } else {
    body=empty('مفيش أعطال وحلول مسجلة للموديل ده لسه. دوائر الصيانة وشرح الأجزاء في تاب الصيانة.',
      '<button type="button" class="btn btn-sec" data-rx="go" data-v="/maint" style="margin-top:8px">افتح الصيانة</button>');
  }
  h+='<div class="card">'+body+'</div>';
  h+='<div class="callout warn"><b>راجع المعالج ورقم البوردة قبل الفلاش</b>الملفات مش متجربة، وغلط الفلاشة بيوقف الرسيفر.</div>';
  if(sib.length) h+='<div class="card"><h2>موديلات بنفس الماركة والمعالج</h2>'+sib.map(rowCard).join('')+'</div>';
  return h;
}
function body(){
  var s=S.screen;
  if(s==='brands') return viewBrands();
  if(s==='brand') return viewBrand();
  if(s==='chips') return viewChips();
  if(s==='chip') return viewChip();
  if(s==='grp') return viewGroup();
  if(s==='dl') return viewDl();
  if(s==='tools') return viewTools();
  if(s==='cpu') return viewCpu();
  if(s==='model') return viewModel();
  return viewHome();
}
var stack=[];
function paint(keepScroll){
  var box=document.getElementById('rxRoot'); if(!box) return;
  box.innerHTML=body();
  if(!keepScroll){ try{ window.scrollTo(0,0); }catch(e){} }
}
function nav(screen,extra){
  stack.push({grp:S.grp,screen:S.screen,brand:S.brand,chip:S.chip,id:S.id,tab:S.tab,q:S.q});
  if(stack.length>20) stack.shift();
  S.screen=screen; S.limit=24; for(var k in extra) S[k]=extra[k];
  paint();
}
var bound=false;
window.__rxIdx=function(){ return idx(); };
window.rxView=function(){ _idx=null; return '<div id="rxRoot"></div>'; };
window.rxBind=function(){
  paint(true);
  if(bound) return; bound=true;
  document.addEventListener('input',function(e){
    var q=e.target&&e.target.closest?e.target.closest('#rxQ'):null; if(!q) return;
    S.q=q.value; S.limit=24;
    var pos=q.selectionStart; paint(true);
    var n=document.getElementById('rxQ'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} }
  });
  document.addEventListener('change',function(e){
    var f=e.target&&e.target.id==='rxCpuFile'?e.target:null;
    if(f&&f.files&&f.files[0]) cpuShow(f.files[0]);
  });
  document.addEventListener('click',function(e){
    var d=e.target&&e.target.closest?e.target.closest('[data-catdl]'):null;
    if(d && document.getElementById('rxRoot')){ catDownload(d.getAttribute('data-catdl')); return; }
    var b=e.target&&e.target.closest?e.target.closest('#rxRoot [data-rx]'):null; if(!b) return;
    var a=b.getAttribute('data-rx'), v=b.getAttribute('data-v');
    if(a==='home') nav('home',{q:''});
    else if(a==='brands') nav('brands',{});
    else if(a==='brand') nav('brand',{brand:v});
    else if(a==='chips') nav('chips',{});
    else if(a==='chip') nav('chip',{chip:v});
    else if(a==='grp') nav('grp',{grp:v});
    else if(a==='grpback') nav('grp',{grp:String(S.chip).split('|')[0]});
    else if(a==='dlonly') nav('dl',{});
    else if(a==='tools') nav('tools',{});
    else if(a==='cpu') nav('cpu',{});
    else if(a==='model') nav('model',{id:b.getAttribute('data-id'),tab:'soft',ch:'all'});
    else if(a==='tab'){ S.tab=v; paint(true); }
    else if(a==='ch'){ S.ch=v; paint(true); }
    else if(a==='more'){ S.limit+=24; paint(true); }
    else if(a==='go'){ if(typeof go==='function') go(v); }
    else if(a==='back'){ var p=stack.pop(); if(p){ for(var k in p) S[k]=p[k]; paint(); } else nav('home',{}); }
  });
};
if(typeof currentPath==='function'&&currentPath()==='/rx'&&typeof render==='function') render();
})();
