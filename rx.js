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
var S={grp:'',screen:'home',q:'',brand:'',chip:'',id:'',tab:'soft',ch:'all',dlOnly:false,limit:24,fk:'soft',fq:'',sec:'',rmq:'',remk:'rx',chf:'all',remt:'brands',rlim:24};
/* تقسيم المعالجات بترتيب مصراوي سات (قسم «الريسيفرات» في المنتدى: جي اكس ← صن بلص ← علي ← مونتاج ← نوفاتيك ← هاي سيلكون ← TDX).
   مصراوي بيقسّم الأنواع من تحت: «Sunplus 1506 HD» و«1507 HD» و«1512 HD» والكومبو والأجهزة الجديدة (2517D / 2517 / 2507 / 2569)،
   ونوع المعالج بالظبط (1506TV / 1506HV / 1506G …) بيتسجل في موسوعة الريسيفرات على صفحة كل جهاز. */
var PG=[
 {k:'gx',ar:'جي اكس (GX)',secs:[{n:'GX 6605 / 6605S HD',t:['GX 6605','GX 6605S']},{n:'GX 6607 H2 / 6621 / 6605H HD',t:['GX 6605H','GX 6607H2','GX 6621']}]},
 {k:'sunplus',ar:'صن بلص (Sunplus)',secs:[{n:'Sunplus 1506 HD',t:['1506TV','1506HV','1506G','1506C','1506F','1506T','1506LV','1506E','1506']},{n:'Sunplus 1507 HD',t:['1507A','1507G','1507']},{n:'Sunplus 1512 HD',t:['1512']},{n:'الكومبو (Combo)',t:['Combo']},{n:'الأجهزة الجديدة (2517D / 2517 / 2507 / 2569)',t:['2517D','2517','2507L','2507','2569']}]},
 {k:'vanilla',ar:'فانيلا (Vanilla)',secs:[],fam:1,desc:'بوردات فانيلا — بتتفلش صن بلص، وملفاتها بتتظبط في قسم الفانيلا.'},
 {k:'combo',ar:'كومبو (Combo)',secs:[],fam:1,desc:'الأجهزة الكومبو — ملفاتها بتتفلش على أكتر من نوع.'},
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
function isChan(r){ return r.kind==='channels'; }
function isDump(r){ return r.kind==='dump'||r.kind==='firmware-or-dump'; }
var FT=[['soft','سوفت وير'],['dump','دامب'],['chan','ملفات قنوات'],['load','لودر'],['conv','تحويلات'],['fix','أعطال وصيانة']];
var FTN={}; FT.forEach(function(f){ FTN[f[0]]=f[1]; });
function fcount(arr,k){ if(k==='soft') return arr.filter(function(m){ return isSoft(m.r); }).length; if(k==='dump') return arr.filter(function(m){ return isDump(m.r); }).length; if(k==='chan') return chanForModels(arr).length; if(k==='conv') return arr.filter(function(m){ return hasTag(m.r,'conv'); }).length; if(k==='fix') return 0; return 0; }
function fempty(k){
  if(k==='chan') return 'ملفات قنوات للموديلات دي لسه ما اتسجلتش. تقدر تفتح أي ملف قنوات عندك في محرر القنوات وتعدله.';
  if(k==='load') return 'لودرات مخصوصة للنوع ده لسه ما اتسجلتش. اللودرات العامة في تاب اللودرات.';
  if(k==='conv') return 'تحويلات النوع ده لسه ما اتسجلتش.';
  if(k==='soft') return 'مفيش سوفت وير مسجل للنوع ده لسه.';
  if(k==='dump') return 'مفيش دامب فلاشة مسجل للنوع ده لسه.';
  return 'لسه مفيش ملفات هنا.';
}
function fgrid(arr){ return '<div class="rxgrid">'+FT.map(function(f){ var n=fcount(arr,f[0]); return '<button type="button" class="btn '+(n?'btn-sec':'btn-ghost')+' rxb" data-rx="fk" data-v="'+f[0]+'"><b>'+E(f[1])+'</b><i>'+n+' ملف</i></button>'; }).join('')+'</div>'; }
var CONVN={gx:'إلى جي اكس (GX)',ali:'إلى علي (ALI)',montage:'إلى مونتاج',vanilla:'إلى فانيلا',combo:'إلى كومبو','1512':'إلى 1512','1507':'إلى 1507',sunplus:'إلى صن بلص',unknown:'الهدف غير محدد'};
function hasTag(r,tag){
  if(!r) return false;
  if(tag==='chanhd') return isChan(r) && !(r.chip&&r.chip!=='unknown');
  return (r.tags||[]).indexOf(tag)>=0;
}
function tagList(tag){ return idx().filter(function(m){ return hasTag(m.r,tag); }); }
var TAGN={conv:['التحويلات','سوفتات التحويل بين المعالجات — كل تحويلة بمصدرها، راجع المعالج قبل الفلاش'],smartcard:['البطاقة الذكية','سوفتات البطاقة الذكية (سوبر كايس وغيره)'],gshare:['G Share Pro','سوفتات G Share Pro'],localku:['Local KU','سوفتات Local KU — لوكال كيو'],chanhd:['ملفات قنوات HD','ملفات قنوات مش تابعة لمعالج محدد (زي قسم «ملفات قنوات الريسيفرات المختلفة» في المنتدى)']};
function viewTag(){
  var tag=S.tag||'', arr=tagList(tag), ti=TAGN[tag]||['قسم',''];
  var h='<div class="card"><h2>'+E(ti[0])+'<span class="sub">'+arr.length+' ملف</span></h2><div class="caption">'+E(ti[1])+'</div>';
  if(tag==='conv'&&arr.length){
    var by={}; arr.forEach(function(m){ var k=(m.r.convTo||'unknown'); by[k]=(by[k]||0)+1; });
    h+='<div class="choices">'+Object.keys(by).sort(function(a,b){ return by[b]-by[a]; }).map(function(k){ return '<span class="badge">'+E(CONVN[k]||k)+' ('+by[k]+')</span>'; }).join('')+'</div>';
  }
  h+=(arr.length?list(arr):empty('مفيش ملفات في القسم ده لسه. القسم بيتملي أول ما ينزل ملف جديد على المنتدى.'));
  return h+'</div>';
}
function fbody(arr){
  var k=S.fk||'soft';
  if(k==='conv'){
    var cv=arr.filter(function(m){ return hasTag(m.r,'conv'); });
    var byc={}; cv.forEach(function(m){ var t2=(m.r.convTo||'unknown'); byc[t2]=(byc[t2]||0)+1; });
    var hc2='<div class="rxsec"><div class="rxsech">تحويلات الموديلات دي ('+cv.length+')</div>'+
      '<div class="caption">التحويل بيغيّر المعالج اللي الجهاز بيشتغل بيه — راجع المعالج الجديد ورقم البوردة قبل الفلاش.</div>';
    if(cv.length){
      hc2+='<div class="choices">'+Object.keys(byc).sort(function(a,b){ return byc[b]-byc[a]; }).map(function(x){ return '<span class="badge">'+E(CONVN[x]||x)+' ('+byc[x]+')</span>'; }).join('')+'</div>';
      hc2+=list(cv);
    } else hc2+=empty('مفيش تحويلات مسجلة للموديلات دي لسه.');
    return hc2+'</div>';
  }
  if(k==='fix') return '<div class="rxsec"><div class="rxsech">أعطال وصيانة</div><div class="caption">أعطال الأجهزة الشائعة كلها في قسم «الصيانة والأعطال».</div><button type="button" class="btn btn-sec sm" data-rx="fix">افتح الأعطال</button></div>';
  if(k==='chan'){
    var chs=chanForModels(arr), lim=S.limit||24;
    var cdl=chs.filter(hasDirect).length, cauth=chs.length-cdl;
    var hc='<div class="rxsec"><div class="rxsech">ملفات قنوات مربوطة بالموديلات دي ('+chs.length+')</div>'+
      '<div class="caption">الربط من عنوان الموضوع في كتالوج مصراوي سات: اسم الماركة أو رقم المعالج اللي مكتوب في العنوان. راجع المعالج والفلاشة قبل الاستخدام.</div>'+
      (chs.length?('<div class="caption"><b>'+cdl+'</b> ملف محفوظ عندنا بيتحمّل من البرنامج بضغطة واحدة، و<b>'+cauth+'</b> محتاج حساب على المنتدى — بيتفتح من سطر «المصدر».</div>'):'');
    if(chs.length) hc+=chs.slice(0,lim).map(chCard).join('')+(chs.length>lim?'<button type="button" class="btn btn-sec sm" data-rx="more" style="margin-top:10px">عرض المزيد</button>':'');
    else hc+=empty('مفيش ملف قنوات في الكتالوج مكتوب في عنوانه اسم الماركة دي أو رقم معالجها لسه. القسم بيتملي أول ما ينزل ملف جديد على المنتدى.',
      '<button type="button" class="btn btn-sec sm" data-rx="go" data-v="/files" style="margin-top:8px">افتح كتالوج الملفات</button>');
    return hc+'</div>';
  }
  var sub=arr.filter(function(m){ return k==='soft'?isSoft(m.r):(k==='dump'?isDump(m.r):false); });
  return '<div class="rxsec"><div class="rxsech">'+E(FTN[k]||'')+'</div>'+(sub.length?list(sub):empty(fempty(k)))+'</div>';
}
function hasDirect(r){ return (typeof ajsHasDirect==='function')?ajsHasDirect(r):!!(r&&(r.dl||(r.dls&&r.dls.length))); }
function directCount(){ return (typeof ajsDirectCount==='function')?ajsDirectCount():(recs().filter(hasDirect).length); }
function catalogTotal(){ return (typeof ajsCatalogTotal==='function')?ajsCatalogTotal():recs().length; }
function build(){
  var all=recs(), out=[], i;
  for(i=0;i<all.length;i++){
    var r=all[i], b=brandOf(r), t=title(r), pc=procOf(r);
    out.push({r:r,id:r.id,name:t,brand:b.k,brandAr:b.ar,chip:(r.chip&&r.chip!=='unknown')?r.chip:'',fam:r.family||'other',
      grp:pc.g,ptype:pc.t,dl:hasDirect(r),date:r.fetched_at||'',hay:cl(t+' '+b.k+' '+b.ar+' '+(r.chip||'')+' '+(FAMN[r.family]||'')+' '+pc.t+' '+PGBY[pc.g].ar+' '+(r.models||[]).join(' ')+' '+((r.files&&r.files.join)?r.files.join(' '):String(r.files||''))).toLowerCase()});
  }
  _idx=out; return out;
}
function idx(){ return _idx||build(); }
function byId(id){ var a=idx(); for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
function match(m){
  if(!m.__hn){ m.__hn=remNorm(m.hay); m.__hs=m.__hn.replace(/ /g,''); }
  var qn=remNorm(S.q);
  if(!qn) return true;
  var al=remAlias(qn.replace(/ /g,''));
  if(al){ for(var a=0;a<al.length;a++){ if(remAliasHit(m.__hn,m.__hs,al[a])) return true; } return false; }
  var w=qn.split(' ').filter(Boolean);
  var w2=w.filter(function(t){ return REM_STOP.indexOf(t)<0; });
  if(w2.length) w=w2;
  for(var i=0;i<w.length;i++) if(m.__hn.indexOf(w[i])<0) return false;
  return true;
}
function counts(key){ var o={}; idx().forEach(function(m){ var k=m[key]||''; if(k) o[k]=(o[k]||0)+1; }); return o; }
function sortedKeys(o){ return Object.keys(o).sort(function(a,b){ return o[b]-o[a]||a.localeCompare(b); }); }
function backBtn(label,to){ return '<button type="button" class="btn btn-ghost sm" data-rx="'+to+'">← '+label+'</button>'; }
function empty(msg,btn){ return '<div class="callout note"><b>لسه مفيش ملفات هنا</b>'+msg+'</div>'+(btn||''); }
function emptyModels(){ return '<div class="callout note"><b>لسه مفيش موديلات هنا</b>القسم ده بيتفتح أول ما يتسجل فيه أول موديل.</div>'; }
function rowIcon(m){
  var U=(typeof AJS_UI!=='undefined')?AJS_UI:null;
  var k=m.dl?'chip':'rx';
  if(U&&U.icons&&U.icons[k]) return '<span class="ric" style="background:'+(k==='chip'?'rgba(6,182,212,.10)':'rgba(13,148,136,.10)')+'">'+U.icons[k].svg+'</span>';
  return '';
}
function rowCard(m){
  var r=m.r, sz=catSize(r.size);
  return '<button type="button" class="loader rxrow rxr2" data-rx="model" data-id="'+E(m.id)+'">'+
    rowIcon(m)+
    '<span class="rtxt"><span class="head"><span class="nm">'+E(modelDisplay(m.name).name)+'</span></span>'+
    '<span class="does">'+[m.brandAr,(m.ptype?typeLabel(m.ptype):(m.chip||'')),PGBY[m.grp].ar].filter(Boolean).map(E).join(' · ')+'</span>'+
    ((sz||m.dl)?'<span class="rinfo">'+(sz?'<span class="badge" dir="ltr">'+E(sz)+'</span>':'')+(m.dl?'<span class="badge">⬇ مباشر</span>':'')+'</span>':'')+
    '</span></button>';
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
  var vb=''; try{ var bv=(typeof AJS_BUILD!=='undefined'?AJS_BUILD:''); var vv=(typeof APP_VER!=='undefined'?APP_VER:''); if(bv||vv) vb='<span class="verbadge" dir="ltr">'+E(bv+(vv?' · '+vv:''))+'</span>'; }catch(e){}
  var h='<div class="card"><h2>الرسيفرات'+vb+'<span class="sub">'+a.length+' سجل · '+dlc+' للتحميل المباشر جوه البرنامج</span></h2>'+
    '<div class="rxstart">'+
    '<button type="button" class="btn btn-primary rxbig" data-rx="chips"><b>تصفح بالمعالج</b><i>ابدأ من <span dir="ltr">GX / Sunplus / ALI</span> — التقسيم الرسمي</i></button>'+
    '<button type="button" class="btn btn-ghost rxbig" data-rx="brands"><b>تصفح بالماركة</b><i>ابدأ من اسم الجهاز <span dir="ltr">(Tiger · Truman · Qmax …)</span></i></button></div>'+
    '<div class="grid2 rxtiles">'+
    '<button type="button" class="btn btn-sec" data-rx="dlonly">جاهز للتحميل ('+dlc+')</button>'+
    '<button type="button" class="btn btn-sec" data-rx="cpu">معرفة المعالج من ملف</button>'+
    '<button type="button" class="btn btn-sec" data-rx="tools">أدوات سريعة</button></div></div>';
  if(S.q.trim()){
    var res=a.filter(match);
    h+='<div class="card"><h2>نتيجة البحث<span class="sub">'+res.length+' سجل</span></h2>'+list(res)+'</div>';
    var rr=remSearch(S.q), rn=rr.codes.length+rr.devs.length;
    if(rn){
      h+='<div class="card"><h2>من بدائل الريموت<span class="sub">'+rn+' نتيجة</span></h2>';
      rr.codes.slice(0,2).forEach(function(c){ h+=remCodeCard(c); });
      rr.devs.slice(0,3).forEach(function(o){ h+=remDevCard(o); });
      h+='<button type="button" class="btn btn-sec sm" data-rx="remq" data-v="'+E(S.q)+'" style="margin-top:6px">افتح كل نتايج الريموت ('+rn+')</button></div>';
    }
    return h;
  }
  h+='<div class="card"><h2>أقسام الرسيفرات<span class="sub">كل قسم بيفتح لوحده</span></h2><div class="rxgrid">'+
    [['fix','الصيانة والأعطال',faults().length+' عطل موثق · تشخيص أوفلاين'],['rem','بدائل الريموت',remData().codes.length+' كود متعدد · '+remData().groups.length+' مجموعة · بحث بالكود أو الجهاز'],['inst','التركيبات والترددات',secCount('inst')+' موضوع فيه ملفات · أطباق ودايزك وترددات'],['cam','الشفرات والكامات',secCount('cam')+' موضوع فيه ملفات · سوفت كام وكروت'],['en2','الإنيجما2',secCount('en2')+' موضوع فيه ملفات · اسكينات وباك اب وبلاجين'],['and','الأندرويد',secCount('and')+' موضوع فيه ملفات · بوكسات وأجهزة أندرويد']]
    .map(function(x){ return '<button type="button" class="btn btn-sec rxb" data-rx="sec" data-v="'+x[0]+'"><b>'+E(x[1])+'</b><i>'+E(x[2])+'</i></button>'; }).join('')+'</div></div>';
  var tgs=[['conv','التحويلات'],['smartcard','البطاقة الذكية'],['gshare','G Share Pro'],['localku','Local KU'],['chanhd','ملفات قنوات HD']];
  h+='<div class="card"><h2>أقسام السوفت<span class="sub">نفس تقسيم المنتدى</span></h2><div class="grid2 rxtiles">'+
    tgs.map(function(t){ var n=tagList(t[0]).length; return '<button type="button" class="btn '+(n?'btn-sec':'btn-ghost')+' rxb" data-rx="tag" data-v="'+t[0]+'"><b>'+E(t[1])+'</b><i>'+n+' ملف</i></button>'; }).join('')+'</div>'+
    '<div class="caption">التحويلات والبطاقة الذكية وG Share وLocal KU مفصولة زي المنتدى، وملفات القنوات اللي مش تابعة لمعالج ليها قسم لوحدها.</div></div>';
  var recent=a.slice().sort(function(x,y){ return String(y.date).localeCompare(String(x.date))||(y.dl-x.dl); });
  h+='<div class="card"><h2>الأحدث<span class="sub">آخر ما اتضاف للكتالوج (التحميل المباشر الأول)</span></h2>'+list(recent.slice(0,8))+'</div>';
  h+='<div class="card"><h2>أقسام الموديل<span class="sub">كل صفحة موديل فيها دول</span></h2>'+
    '<div class="rxsecs"><span class="badge">سوفتات</span><span class="badge">فلاشة / دامب</span><span class="badge">ملفات قنوات</span><span class="badge">لودر</span><span class="badge">مشاكل وحلول</span></div>'+
    '<div class="caption">الأقسام اللي لسه ملهاش ملفات بتظهر بحالة «لسه مفيش ملفات هنا» عشان تعرف إنها موجودة وهتتملي.</div></div>';
  return h;
}
function secBrandSet(){
  if(window.__secB) return window.__secB;
  var ch={}, dev={};
  recs().forEach(function(r){ var b=brandOf(r).k; if(isChan(r)) ch[b]=1; else dev[b]=1; });
  var o={};
  Object.keys(ch).forEach(function(k){ if(!dev[k]) o[k]=1; });
  window.__secB=o; return o;
}
function isSecBrand(k){ return !!secBrandSet()[k] || k==='غير محدد'; }
function viewBrands(){
  var c=counts('brand'), keys=sortedKeys(c), ar={};
  idx().forEach(function(m){ ar[m.brand]=m.brandAr; });
  var real=keys.filter(function(k){ return !isSecBrand(k); });
  function cell(k){ return '<button type="button" class="btn btn-sec rxb" data-rx="brand" data-v="'+E(k)+'"><b>'+E(ar[k]||k)+'</b><i>'+c[k]+' سجل</i></button>'; }
  var h='<div class="card"><h2>الماركات<span class="sub">'+real.length+' ماركة</span></h2>'+
    '<button type="button" class="btn btn-primary" data-rx="chips" style="margin-bottom:10px">تصفح بالمعالج — شجرة المعالجات</button>'+
    '<div class="rxgrid">'+real.map(cell).join('')+'</div></div>';
  return h;
}
function viewBrand(){
  var arr=idx().filter(function(m){ return m.brand===S.brand; });
  var nm=arr.length?arr[0].brandAr:S.brand;
  return '<div class="card"><h2>'+E(nm)+'<span class="sub">'+arr.length+' سجل</span></h2>'+fgrid(arr)+fbody(arr)+'</div>';
}
function isCombo(m){ return /combo|كومبو/i.test(String(m.name||'')+' '+(m.ptype||'')+' '+String(m.chip||'')); }
function isVanilla(m){ return m.fam==='vanilla'||/vanilla|فانيلا/i.test(String(m.name||'')); }
function gmembers(g){
  if(g==='vanilla') return idx().filter(isVanilla);
  if(g==='combo') return idx().filter(isCombo);
  return idx().filter(function(m){ return m.grp===g; });
}
function gcount(g){ return gmembers(g).length; }
function gico(){ var U=(typeof AJS_UI!=='undefined')?AJS_UI:null; return (U&&U.icons&&U.icons.chip)?U.icons.chip.svg:''; }
function viewChips(){
  var h='<div class="card"><h2>المعالجات<span class="sub">عدد السجلات جنب اسم كل مجموعة</span></h2>'+
    '<button type="button" class="btn btn-sec" data-rx="brands" style="margin-bottom:10px">تصفح بالماركة</button>';
  var rows=PG.map(function(g,i){ return {g:g,n:gcount(g.k),i:i}; });
  rows.sort(function(a,b){ return ((b.n>0)?1:0)-((a.n>0)?1:0) || a.i-b.i; });
  rows.forEach(function(x){
    var g=x.g, n=x.n;
    if(n>0){
      h+='<button type="button" class="loader rxrow rxr2" data-rx="grp" data-v="'+g.k+'">'+
        '<span class="ric" style="background:rgba(13,148,136,.10)">'+(gico()||'')+'</span>'+
        '<span class="rtxt"><span class="head"><span class="nm">'+E(g.ar)+'</span></span>'+
        (g.secs.length?'<span class="does">'+g.secs.map(function(y){ return E(y.n); }).join(' · ')+'</span>':(g.desc?('<span class="does">'+E(g.desc)+'</span>'):(g.k==='unk'?'<span class="does">موديلات معالجها مش مؤكد أو خارج التقسيم، مفيش تخمين</span>':'')))+
        '<span class="rinfo"><span class="badge">'+n+' سجل</span></span></span></button>';
    }
  });
  if(!rows.some(function(x){ return x.n>0; })) h+=emptyModels();
  h+='<div class="caption">التقسيم من منتدى مصراوي سات (الريسيفرات ← المعالج). النوع بالظبط (1506TV / 1506HV / 1506G …) بيتسجل في صفحة كل جهاز.</div></div>';
  var tgs=[['conv','التحويلات'],['smartcard','البطاقة الذكية'],['gshare','G Share Pro'],['localku','Local KU'],['chanhd','ملفات قنوات HD']];
  h+='<div class="card"><h2>أقسام السوفت<span class="sub">نفس تقسيم المنتدى</span></h2><div class="grid2 rxtiles">'+
    tgs.map(function(t){ var n=tagList(t[0]).length; return '<button type="button" class="btn '+(n?'btn-sec':'btn-ghost')+' rxb" data-rx="tag" data-v="'+t[0]+'"><b>'+E(t[1])+'</b><i>'+n+' ملف</i></button>'; }).join('')+'</div>'+
    '<div class="caption">التحويلات والبطاقة الذكية وG Share وLocal KU مفصولة زي المنتدى، وملفات القنوات اللي مش تابعة لمعالج ليها قسم لوحدها.</div></div>';
  return h;
}
function viewGroup(){
  var g=PGBY[S.grp]||PGBY.unk, all=gmembers(g.k);
  var h='<div class="card"><h2>'+E(g.ar)+'<span class="sub">'+all.length+' سجل</span></h2>';
  if(!all.length) return h+emptyModels()+'</div>';
  if(!g.secs.length) return h+list(all)+'</div>';
  var seen={}, shown=0;
  g.secs.forEach(function(sec){
    var ts=sec.t.map(function(t,i){ return {t:t,i:i,n:all.filter(function(m){ return m.ptype===t; }).length}; });
    ts.forEach(function(x){ seen[x.t]=1; });
    /* المجموعات اللي عددها صفر مابتتعرضش — الفني مايدوسش على حاجة فاضية */
    ts=ts.filter(function(x){ return x.n>0; });
    if(!ts.length) return;
    shown++;
    h+='<div class="rxsec"><div class="rxsech">'+E(sec.n)+'</div><div class="rxgrid">';
    ts.forEach(function(x){
      h+='<button type="button" class="btn btn-sec rxb" data-rx="chip" data-v="'+E(g.k+'|'+x.t)+'"><b dir="auto">'+E(typeLabel(x.t))+'</b><i>'+x.n+' سجل</i></button>';
    });
    h+='</div></div>';
  });
  var other=uniq(all.map(function(m){ return m.ptype; }).filter(function(t){ return t&&!seen[t]; }));
  if(other.length) h+='<div class="rxsec"><div class="rxsech">أنواع تانية</div><div class="rxgrid">'+other.map(function(t){ var n=all.filter(function(m){return m.ptype===t;}).length; return '<button type="button" class="btn btn-sec rxb" data-rx="chip" data-v="'+E(g.k+'|'+t)+'"><b dir="auto">'+E(t)+'</b><i>'+n+' سجل</i></button>'; }).join('')+'</div></div>';
  if(!shown && !other.length) return h+emptyModels()+'</div>';
  return h+'<button type="button" class="btn btn-sec sm" data-rx="chip" data-v="'+E(g.k+'|*')+'" style="margin-top:10px">كل موديلات '+E(g.ar)+' ('+all.length+')</button></div>';
}
function viewChip(){
  var p=String(S.chip).split('|'), g=PGBY[p[0]]||PGBY.unk, t=p[1]||'*';
  var arr=idx().filter(function(m){ return m.grp===g.k && (t==='*'||m.ptype===t); });
  var h='<div class="card"><h2>'+E(g.ar)+(t!=='*'?' — <span dir="auto">'+E(typeLabel(t))+'</span>':'')+'<span class="sub">'+arr.length+' سجل</span></h2>';
  if(!arr.length) return h+empty('مفيش موديلات متسجلة للنوع ده لسه. الأنواع الفاضية بتتملي مع إضافة ملفات جديدة.')+'</div>';
  return h+fgrid(arr)+fbody(arr)+'</div>';
}
function viewDl(){
  var arr=idx().filter(function(m){return m.dl;});
  return '<div class="card"><h2>جاهز للتحميل المباشر<span class="sub">'+arr.length+' ملف · بصمة sha256 مكتوبة على كل ملف (وملفات أرشيف الإنترنت بتتراجع قبل الحفظ)</span></h2>'+list(arr)+'</div>';
}
function viewCpu(){
  return '<div class="card"><h2>معرفة المعالج من الملف<span class="sub">بيشتغل على جهازك بس، الملف مابيتبعتش لأي سيرفر</span></h2>'+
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
  return '<div class="card"><h2>أدوات سريعة</h2>'+T.map(function(t){
    return '<button type="button" class="loader rxrow" data-rx="'+(t[0]==='@cpu'?'cpu':'go')+'" data-v="'+t[0]+'"><div class="head"><span class="nm">'+t[1]+'</span></div><div class="does">'+t[2]+'</div></button>';
  }).join('')+'</div>';
}

/* ================= ملفات القنوات من الكتالوج ================= */
function catChannels(){
  var all=(typeof catAll==='function')?catAll():((self.AJS_CATALOG&&self.AJS_CATALOG.records)||[]);
  return all.filter(function(r){ return r.kind==='channels'; });
}
/* ===== v92: ربط ملفات القنوات بالموديل والماركة والمعالج ===== */
var _CHIDX=null, _CHVOC=null;
function chipKey(s){
  var m=remNorm(s).replace(/\s+/g,'').match(/(1506|1507|1512|2517|2507|2569|6605|6607|3329|3510|3511|3512|3606)/);
  return m?m[1]:'';
}
function chVocab(){
  if(_CHVOC) return _CHVOC;
  var v=[], seen={};
  function add(k,ar){
    if(!k) return; var nk=remNorm(k);
    if(nk.length>=3&&!/^غير/.test(nk)&&!seen[nk]){ seen[nk]=1; v.push({k:k,n:nk}); }
    if(ar){ var na=remNorm(ar); if(na.length>=3&&!/^غير/.test(na)&&!seen[na]){ seen[na]=1; v.push({k:k,n:na}); } }
  }
  BR.forEach(function(b){ add(b[1],b[2]); });
  idx().forEach(function(m){ add(m.brand,m.brandAr); });
  _CHVOC=v; return v;
}
function chTags(r){
  if(r.__tg) return r.__tg;
  var t=remNorm(chHay(r)), brands=[], chips=[], fams=[];
  chVocab().forEach(function(v){ if(t.indexOf(v.n)>=0) brands.push(remNorm(v.k)); });
  var mm=t.match(/(1506[a-z]*|1507|1512|2517|2507|2569|6605[a-z]*|6607|3329[a-z]*|3510|3511|3512|3606)/g);
  if(mm) mm.forEach(function(x){ var k=chipKey(x); if(k&&chips.indexOf(k)<0) chips.push(k); });
  if(/(^| )جي اكس( |$)|(^| )gx( |$)|6605|6607/.test(t)) fams.push('gx');
  if(/صن بلص|sunplus|1506|1507|1512|2517|2507|2569/.test(t)) fams.push('sunplus');
  if(/(^| )علي( |$)|(^| )ali( |$)|3329|3510|3511|3512/.test(t)) fams.push('ali');
  if(/مونتاج|montage/.test(t)) fams.push('montage');
  r.__tg={brands:uniq(brands),chips:chips,fams:uniq(fams)};
  return r.__tg;
}
function chanIndex(){
  if(_CHIDX) return _CHIDX;
  var recs=catChannels(), byBrand={}, byChip={}, byFam={};
  function push(o,k,r){ (o[k]=o[k]||[]).push(r); }
  recs.forEach(function(r){
    var t=chTags(r);
    t.brands.forEach(function(b){ push(byBrand,b,r); });
    t.chips.forEach(function(c){ push(byChip,c,r); });
    t.fams.forEach(function(f){ push(byFam,f,r); });
  });
  _CHIDX={recs:recs,byBrand:byBrand,byChip:byChip,byFam:byFam};
  return _CHIDX;
}
function chanForModel(m){
  var I=chanIndex(), out=[], seen={};
  function add(l){ (l||[]).forEach(function(r){ if(!seen[r.id]){ seen[r.id]=1; out.push(r); } }); }
  add(I.byBrand[remNorm(m.brand)]); add(I.byBrand[remNorm(m.brandAr)]);
  var ck=chipKey(m.chip||m.ptype); if(ck) add(I.byChip[ck]);
  return out;
}
function chanForModels(arr){
  var out=[], seen={};
  arr.forEach(function(m){ chanForModel(m).forEach(function(r){ if(!seen[r.id]){ seen[r.id]=1; out.push(r); } }); });
  return out;
}
var CHSTOP={'ملف':'1','ملفات':'1','قنوات':'1','احدث':'1','أحدث':'1','جديد':'1','جديدة':'1','بتاريخ':'1','اليوم':'1','من':'1','على':'1','مع':'1','file':'1','files':'1','channels':'1','the':'1','and':'1'};
function chTokens(name){
  var t=cl(String(name||'')).toLowerCase().replace(/[_+\/\\]+/g,' ');
  return uniq(t.split(/[^0-9a-z\u0600-\u06FF]+/).filter(function(x){
    if(!x||CHSTOP[x]) return false;
    if(/^[0-9]+$/.test(x)) return false;                 /* أرقام بحتة = تواريخ وإصدارات */
    if(/[0-9]/.test(x)) return x.length>=2;               /* h3 · 2507l · 8m */
    return x.length>=3;
  }));
}
function chIsReq(r){ var t=cl((r.models||[])[0]||'').trim(); return /^(طلب|محتاج|مطلوب|عايز|اريد|أريد)/.test(t); }
function chHay(r){ return cl(((r.models||[]).join(' '))+' '+((r.files||[]).join(' '))+' '+(r.brand||'')).toLowerCase(); }
var CHKEYS={ar:['عرب','arabic'],en:['انجل','إنجل','انجليزي','english'],isl:['اسلام','إسلام','مسلم','moslem','muslim','islam'],chr:['مسيح','christian'],nile:['نايل','nile'],mob:['متحرك','متحركة','متحركه','mobile']};
function chPass(r,f){
  if(!f||f==='all') return true;
  if(f==='dl') return hasDirect(r);
  if(f==='auth') return !hasDirect(r);
  var k=CHKEYS[f]||[], h=chHay(r);
  for(var i=0;i<k.length;i++){ if(h.indexOf(k[i])>=0) return true; }
  return false;
}
function chMatch(m,recs){
  var ex=chanForModel(m), seen={};
  ex.forEach(function(r){ seen[r.id]=1; });
  var I=chanIndex();
  var same=(I.byFam[m.fam]||[]).filter(function(r){ return !seen[r.id]; });
  return {exact:ex, same:same};
}
function chCard(r){
  var nm=catClean((r.models||[])[0]||'')||'ملف قنوات';
  var br=catClean(r.brand).replace(/\s*\(\s*masrawysat[^)]*\)\s*/gi,'').trim();
  var cp=(r.chip&&r.chip!=='unknown')?catClean(r.chip):'';
  var bits=[br,cp,catSize(r.size),(r.posted?('نزل '+r.posted):(r.fetched_at||''))].filter(function(x){ return x&&x!=='—'; });
  var fl=(r.files||[]), fc=r.file_count||fl.length;
  var dls=(r.dls||[]), dlN=dls.length;
  var has=r.dl||dlN;
  var st=has?['ok','تحميل مباشر']:(r.link==='needs_account'?['auth','محتاج حساب على المنتدى']:(CAT_LINK[r.link||'unknown']||CAT_LINK.unknown));
  var page=r.source_page||r.open_url||'';
  var btns='';
  if(r.dl) btns+='<button type="button" class="btn btn-primary sm" data-catdl="'+E(r.id)+'">⬇ حمّل الملف</button>';
  if(dlN){ btns+=ajsDlList(r,true,function(d,i){
    var fnm=String(d.name||'').replace(/\s+/g,' ').trim();
    var lbl=(dlN>1)?('⬇ حمّل الملف<span dir="auto" style="display:block;font-size:11px;line-height:1.5;opacity:.9;unicode-bidi:plaintext;word-break:break-all;margin-top:2px">'+E(fnm)+'</span>'):'⬇ حمّل الملف';
    return '<button type="button" class="btn btn-primary sm" data-catdl="'+E(r.id)+'" data-i="'+i+'">'+lbl+'</button>';
  }); }
  return '<div class="loader catcard"><div class="head"><span class="nm">'+E(nm)+'</span>'+
    '<span class="badge">'+(chIsReq(r)?'موضوع طلب · ':'')+E(String(r.format||'').toUpperCase()||'ملف')+(fc?(' · '+fc+' ملف'):'')+'</span></div>'+
    '<div class="does">'+bits.map(E).join(' · ')+'</div>'+
    '<div class="catrow"><span class="catst '+st[0]+'">'+E(st[1])+'</span><span class="catsrc">'+E(catClean(r.source)||'مصراوي سات')+'</span></div>'+
    (fl.length?('<div class="catsha" dir="auto">'+fl.slice(0,3).map(E).join(' · ')+(fl.length>3?(' +'+(fl.length-3)):'')+'</div>'):'')+
    (btns?('<div class="updbtns" style="margin-top:10px">'+btns+'</div>'):'')+
    (page?('<div class="catsrc" style="margin-top:8px">المصدر: <a href="'+E(page)+'" target="_blank" rel="noopener noreferrer">مصراوي سات</a></div>'):'')+
    '</div>';
}
function channelsBody(m){
  var recs=catChannels(), f=S.ch||'all', fm=S.chf||'all';
  var mm=chMatch(m,recs);
  var ex=mm.exact.filter(function(r){ return chPass(r,f)&&chFmt(r,fm); });
  var sm=mm.same.filter(function(r){ return chPass(r,f)&&chFmt(r,fm); });
  var dlAll=directCount(), total=catalogTotal();
  var lim=S.limit||24;
  var h='<div class="choices">'+CHF.map(function(c){ return '<button type="button" data-rx="ch" data-v="'+c[0]+'" class="'+(S.ch===c[0]?'on':'')+'">'+c[1]+'</button>'; }).join('')+'</div>'+
    '<div class="choices">'+CHFMT.map(function(c){ var n=chFmtCount(recs,c[0]); return '<button type="button" data-rx="chf" data-v="'+c[0]+'" class="'+(fm===c[0]?'on':'')+'">'+c[1]+(c[0]!=='all'?' ('+n+')':'')+'</button>'; }).join('')+'</div>';
  var chDl=recs.filter(hasDirect).length;
  h+='<div class="caption">'+recs.length+' موضوع ملفات قنوات من كتالوج منتدى مصراوي سات — '+
    (chDl?(chDl+' منهم الملف نفسه محفوظ عندنا وبيتحمّل من جوه البرنامج بضغطة واحدة، من غير حساب.'):'مفيش ملفات محفوظة عندنا لسه.')+
    ((recs.length-chDl)>0?(' الباقي ('+(recs.length-chDl)+') لسه على المنتدى وبيحتاج حساب — بيتفتح من سطر «المصدر».'):'')+'</div>';
  if(chDl) h+='<button type="button" class="btn btn-sec sm" data-rx="ch" data-v="dl" style="margin-bottom:8px">اعرض اللي للتحميل المباشر ('+chDl+')</button>';
  if(f==='dl'){
    var dls=recs.filter(function(r){ return hasDirect(r)&&chFmt(r,fm); });
    h+='<div class="rxsec"><div class="rxsech">ملفات قنوات للتحميل المباشر ('+dls.length+')</div>'+
      '<div class="caption">الملفات دي محفوظة عندنا وبتتحمّل من جوه البرنامج مباشرة، من غير حساب.</div>'+
      dls.slice(0,lim).map(chCard).join('')+'</div>';
    if(dls.length>lim) h+='<button type="button" class="btn btn-sec sm" data-rx="more" style="margin-top:10px">عرض المزيد</button>';
    return h;
  }
  if(ex.length){
    h+='<div class="rxsec"><div class="rxsech">ملفات قنوات للموديل أو الماركة ('+ex.length+')</div>'+
      '<div class="caption">الربط باسم الماركة أو رقم المعالج اللي في عنوان الموضوع في الكتالوج — مش باسم الموديل بالحرف.</div>'+
      ex.slice(0,lim).map(chCard).join('')+'</div>';
  }
  if(sm.length){
    h+='<div class="rxsec"><div class="rxsech">ملفات قنوات لنفس المعالج — '+E(PGBY[m.grp].ar)+' ('+sm.length+')</div>'+
      '<div class="caption">السجلات دي عناوين مواضيع مش أسماء موديلات، فمفيش مطابقة بالاسم. راجع المعالج والفلاشة قبل الاستخدام.</div>'+
      sm.slice(0,lim).map(chCard).join('')+'</div>';
  }
  if(!ex.length&&!sm.length){
    h+=emptyModels();
  }
  if((ex.length>lim)||(sm.length>lim)) h+='<button type="button" class="btn btn-sec sm" data-rx="more" style="margin-top:10px">عرض المزيد</button>';
  return h;
}
var CHF=[['all','الكل'],['dl','بيتحمّل من البرنامج'],['auth','محتاج حساب'],['ar','عربي'],['en','إنجليزي'],['isl','إسلامي'],['chr','مسيحي'],['nile','نايل سات'],['mob','متحرك']];
var CHFMT=[['all','كل الصيغ'],['BIN','BIN'],['RAR','RAR'],['SDX','SDX'],['ABS','ABS'],['ZIP','ZIP']];
function chFmt(r,f){ if(!f||f==='all') return true; return String(r.format||'').toUpperCase().indexOf(f)>=0; }
function chFmtCount(recs,f){ if(!f||f==='all') return recs.length; return recs.filter(function(r){ return chFmt(r,f); }).length; }
var MDROP={'internal':1,'rls':1,'flash':1,'dump':1,'backup':1,'ملف':1,'ملفات':1,'قنوات':1,'احدث':1,'أحدث':1,'جديد':1,'جديدة':1,'بتاريخ':1,'اليوم':1,'نسخة':1,'سوفت':1,'سوفتware':1,'عربى':1,'عربي':1,'انجليزي':1,'انجليزى':1,'مسلم':1,'مسيحي':1,'مسيحى':1,'متحرك':1,'ثابت':1,'ضرورى':1,'ضروري':1};
function modelDisplay(name){
  var raw=String(name||'');
  /* فك ترميز الروابط والـHTML اللي بيوصل في عناوين المنتدى */
  raw=raw.replace(/%([0-9a-fA-F]{2})/g,function(_,h){ var c=parseInt(h,16); return (c>=32&&c<127)?String.fromCharCode(c):' '; })
         .replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  raw=raw.replace(/[_\/]+/g,' ').replace(/\s+/g,' ').trim();
  /* تواريخ ملزوقة بالاسم (20150918 · 20250823) تتشال حتى لو جوه توكن */
  var base=raw.replace(/(^|[^0-9])((19|20)[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01]))(?![0-9])/g,function(_,pre){ return pre; })
              .replace(/[ \t]*[-_.]+[ \t]*(?=[ ]|$)/g,' ').replace(/\s+/g,' ').trim();
  if(!base) base=raw;
  var toks=base.split(' ').filter(function(t){
    if(!t) return false;
    var low=t.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g,'');
    if(!low) return false;
    if(/^[0-9]{6,}$/.test(low)) return false;          /* تواريخ وأرقام طويلة */
    if(MDROP[low]) return false;
    if(/^rls[0-9]/.test(low)) return false;
    return true;
  });
  var seen={}, out=[];
  toks.forEach(function(t){ var k=t.toLowerCase(); if(seen[k]) return; seen[k]=1; out.push(t); });
  var short=out.slice(0,7).join(' ');
  if(!short) short=raw;
  return {name:short,full:raw,diff:short!==raw};
}
window.__modelDisplay=modelDisplay;
function viewModel(){
  var m=byId(S.id);
  if(!m) return backBtn('الرسيفرات','home')+'<div class="callout warn"><b>السجل مش موجود</b>ممكن يكون اتشال من الكتالوج.</div>';
  var r=m.r, sib=idx().filter(function(x){ return x.grp===m.grp && x.ptype && x.ptype===m.ptype && x.id!==m.id; }).slice(0,4);
  var convBrand=idx().filter(function(x){ return hasTag(x.r,'conv') && x.brand===m.brand && x.id!==m.id; });
  var convGrp=idx().filter(function(x){ return hasTag(x.r,'conv') && x.grp===m.grp && x.id!==m.id; });
  var convMine=convBrand.length?convBrand:convGrp;
  var tcnt={soft:(isSoft(r)?1:0),dump:(isDump(r)?1:0),chan:chanForModel(m).length,load:0,conv:convMine.length,fix:0};
  var tabs=[['soft','سوفتات'],['dump','فلاشة/دامب'],['chan','ملفات قنوات'],['load','لودر'],['conv','تحويلات'],['fix','مشاكل']];
  var dn=modelDisplay(m.name);
  var h=backBtn('رجوع','back')+'<div class="card"><h2 class="rxmodel" style="margin-bottom:2px">'+E(dn.name)+'</h2>'+
    (dn.diff?'<div class="rxorig" dir="auto">العنوان الأصلي: '+E(dn.full)+'</div>':'')+
    '<div class="rxmeta"><span class="badge">'+E(m.brandAr)+'</span>'+'<span class="badge">'+E(PGBY[m.grp].ar)+'</span>'+(m.ptype?'<span class="badge" dir="ltr">'+E(typeLabel(m.ptype))+'</span>':'<span class="badge">النوع مش محدد</span>')+'<span class="badge">البوردة: غير مسجلة</span></div>'+
    '<div class="choices" id="rxTabs">'+tabs.map(function(t){ var n=tcnt[t[0]]||0; return '<button type="button" data-rx="tab" data-v="'+t[0]+'" class="'+(S.tab===t[0]?'on':'')+(n?'':' dim')+'">'+t[1]+' <span dir="ltr">('+n+')</span></button>'; }).join('')+'</div></div>';
  var body='';
  if(S.tab==='conv'){
    var byc2={}; convMine.forEach(function(x){ var t2=(x.r.convTo||'unknown'); byc2[t2]=(byc2[t2]||0)+1; });
    body=convMine.length?('<div class="caption">تحويلات مسجلة '+(convBrand.length?'لنفس الماركة ('+E(m.brandAr)+')':'على نفس المعالج ('+E(PGBY[m.grp].ar)+')')+' — راجع المعالج الجديد قبل الفلاش.</div>'+
      '<div class="choices">'+Object.keys(byc2).sort(function(a,b){ return byc2[b]-byc2[a]; }).map(function(x){ return '<span class="badge">'+E(CONVN[x]||x)+' ('+byc2[x]+')</span>'; }).join('')+'</div>'+list(convMine))
      :empty('مفيش تحويلات مسجلة للماركة دي لسه.','<button type="button" class="btn btn-sec sm" data-rx="tag" data-v="conv" style="margin-top:8px">افتح كل التحويلات ('+tagList('conv').length+')</button>');
  }
  else if(S.tab==='soft'){
    body=isSoft(r)?catCard(r,{noname:1}):empty('ملف السوفت الكامل للموديل ده لسه ما اتسجلش. الملف المسجل ليه دامب فلاشة، شوف تبويب «فلاشة / دامب».');
  } else if(S.tab==='dump'){
    body=isDump(r)?catCard(r,{noname:1}):empty('مفيش دامب فلاشة مسجل للموديل ده لسه.');
  } else if(S.tab==='chan'){
    body=channelsBody(m);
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
function faults(){ var F=(self.AJS_FAULTS&&self.AJS_FAULTS.faults)||[]; var O=self.AJS_FAULTS_OWN; if(O&&O.length) F=F.concat(O); return F; }
function faultHay(f){ return cl([f.sym].concat(f.alt||[]).concat([f.cat||'']).concat((f.causes||[]).map(function(c){return c.n;})).join(' ')).toLowerCase(); }
function faultById(id){ var F=faults(); for(var i=0;i<F.length;i++) if(F[i].id===id) return F[i]; return null; }
function viewFix(){
  var F=faults(), q=cl(S.fq||'').toLowerCase().trim();
  var res=q?F.filter(function(f){ return faultHay(f).indexOf(q)>=0; }):F;
  var h='<div class="card"><h2>الصيانة والأعطال<span class="sub">'+F.length+' عطل مسجل · تشخيص أوفلاين</span></h2>'+
    '<div class="binsearch"><input type="text" id="rxFixQ" placeholder="اكتب العرض بالعامية (واقف على اللوجو · مفيش إشارة · ريستارت)" value="'+E(S.fq||'')+'" aria-label="بحث في الأعطال"></div>';
  if(!res.length) return h+empty('مفيش عطل مطابق للكلمة دي. جرّب كلمة من العرض اللي قدامك على الشاشة.')+'</div>';
  h+=res.map(function(f){
    return '<button type="button" class="loader rxrow" data-rx="fault" data-v="'+E(f.id)+'"><div class="head"><span class="nm">'+E(f.sym)+'</span><span class="badge">'+((f.causes||[]).length)+' سبب</span></div>'+
      '<div class="does">'+E((f.causes&&f.causes[0]?f.causes[0].n:''))+(f.cat?' · '+E(f.cat):'')+'</div></button>';
  }).join('');
  return h+'<div class="caption">كل عطل: العرض بالعامية · الأسباب مرتبة بالاحتمالية · خطوات (يتعمل / لو نجح / لو فشل) · الأكواد والملفات.</div></div>';
}
function viewFault(){
  var f=faultById(S.id);
  if(!f) return '<div class="callout warn"><b>العطل مش موجود</b>ارجع لقايمة الأعطال.</div>';
  var h='<div class="card"><h2>'+E(f.sym)+'</h2>'+(f.cat?'<div class="rxmeta"><span class="badge">'+E(f.cat)+'</span></div>':'');
  h+='<div class="rxsec"><div class="rxsech">الأسباب المحتملة (بالاحتمالية)</div><ol class="rxol">'+(f.causes||[]).map(function(c){ return '<li>'+E(c.n)+'</li>'; }).join('')+'</ol></div>';
  h+='<div class="rxsec"><div class="rxsech">خطوات الحل</div>';
  (f.steps||[]).forEach(function(st,i){
    h+='<div class="rxstep"><div class="n">'+(i+1)+'</div><div><div class="d">'+E(st.d)+'</div>'+(st.ok?'<div class="ok">لو نجح: '+E(st.ok)+'</div>':'')+(st.fail?'<div class="no">لو فشل: '+E(st.fail)+'</div>':'')+'</div></div>';
  });
  h+='</div>';
  var codes=(f.codes||[]);
  h+='<div class="rxsec"><div class="rxsech">أكواد الأعطال</div>'+(codes.length?'<div class="caption">'+codes.map(E).join(' · ')+'</div>':'<div class="caption">مفيش أكواد مسجلة للعطل ده لسه — مش هخترع أرقام.</div>')+'</div>';
  var fl=(f.files||[]);
  if(fl.length) h+='<div class="rxsec"><div class="rxsech">ملفات مرتبطة</div>'+fl.map(function(x){ return '<div class="does"><b>'+E(x.k)+'</b> — '+E(x.n)+'</div>'; }).join('')+'</div>';
  var srcs=f.src?[].concat(f.src):[];
  if(srcs.length) h+='<div class="rxsec"><div class="rxsech">المصدر الموثق</div>'+srcs.map(function(x){ return '<div class="does"><b>'+E(x.f)+'</b> — <a href="'+E(x.u)+'" target="_blank" rel="noopener">'+E(x.t)+'</a></div>'; }).join('')+'<div class="caption">كل عطل هنا متفكك من موضوع صيانة حقيقي — مفيش تأليف.</div></div>';
  return h+'</div>';
}
var SECN={inst:['التركيبات والترددات','تركيب الأطباق والدايزك والموتور والترددات — القسم جاي في الشجرة وملفاته لسه بتتجمع.'],
  cam:['الشفرات والكامات','سوفت كام والكامات والكروت — القسم جاي وملفاته لسه بتتجمع.'],
  en2:['الإنيجما2','اسكينات وباك اب وبلاجين للإنيجما2 — القسم جاي وملفاته لسه بتتجمع.'],
  and:['الأندرويد','بوكسات وأجهزة أندرويد وتطبيقاتها — القسم جاي وملفاته لسه بتتجمع.']};
/* ===== v97: الأقسام الأربعة من مواضيع المنتدى (بمصادرها) ===== */
var SECPH={inst:'ابحث في التركيبات (دايزك · موتور · سات فيندر · تردد)',cam:'ابحث في الشفرات (سوفت كام · كام · جي شير)',en2:'ابحث في الإنيجما2 (اسكين · باك اب · بلاجين)',and:'ابحث في الأندرويد (بوكس · تطبيق · ملف قنوات)'};
function secData(){ return (self.AJS_SECTIONS&&self.AJS_SECTIONS.records)||[]; }
function secRecs(sec){ return secData().filter(function(r){ return r.sec===sec; }); }
function secCount(sec){ return secRecs(sec).length; }
function secHost(){ return (self.AJS_SECTIONS&&self.AJS_SECTIONS.hostBase)||''; }
function secFileRow(f){
  var dl=f.u?('<a class="btn btn-primary sm secdl" href="'+E(secHost()+f.u)+'" target="_blank" rel="noopener noreferrer" download>⬇ حمّل</a>'):'<span class="badge">مش متاح</span>';
  return '<div class="secfile"><span class="fn" dir="auto">'+E(f.n)+'</span>'+(f.s?'<span class="badge" dir="ltr">'+E(catSize(f.s))+'</span>':'')+dl+'</div>';
}
function secCard(r){
  var fl=r.files||[], fc=fl.length, hosted=fl.filter(function(f){return f.u;}).length;
  var first=fl.slice(0,4).map(secFileRow).join(''), rest=fl.slice(4);
  var st=hosted===fc&&fc?['ok','تحميل مباشر']:(hosted?['ok','تحميل مباشر ('+hosted+' من '+fc+')']:['auth','محتاج حساب على المنتدى']);
  return '<div class="loader catcard"><div class="head"><span class="nm" dir="auto">'+E(r.t)+'</span><span class="badge">'+fc+' ملف</span></div>'+
    '<div class="does">'+E(r.f||'')+'</div>'+
    '<div class="catrow"><span class="catst '+st[0]+'">'+E(st[1])+'</span><span class="catsrc">مصراوي سات</span></div>'+
    (first?('<div class="secfiles">'+first+(rest.length?('<details class="secmore"><summary>و '+rest.length+' ملف كمان</summary>'+rest.map(secFileRow).join('')+'</details>'):'')+'</div>'):'')+
    '<div class="catsrc" style="margin-top:8px">المصدر: <a href="'+E(r.p)+'" target="_blank" rel="noopener noreferrer">مصراوي سات</a></div></div>';
}
function viewSec(){
  var sec=S.sec||'inst', nm=((self.AJS_SECTIONS&&self.AJS_SECTIONS.secs)||{})[sec]||'قسم';
  var all=secRecs(sec), q=cl(S.sq||'').toLowerCase().trim();
  var res=q?all.filter(function(r){ return ((r.t||'')+' '+(r.f||'')+' '+(r.files||[]).map(function(f){return f.n;}).join(' ')).toLowerCase().indexOf(q)>=0; }):all;
  var lim=S.limit||24;
  var h='<div class="card"><h2>'+E(nm)+'<span class="sub">'+all.length+' موضوع فيه ملفات</span></h2>'+
    '<div class="binsearch"><input type="text" id="rxSecQ" placeholder="'+E(SECPH[sec]||'ابحث في مواضيع القسم')+'" value="'+E(S.sq||'')+'" aria-label="بحث في القسم" autocomplete="off"></div>'+
    '<div class="caption">دي مواضيع المنتدى اللي فيها ملفات مرفقة. الملفات اتنزّلت من مصراوي سات واتحفظت عندنا، فبتتحمّل من البرنامج بضغطة واحدة من غير حساب. الاسم والحجم زي ما هم على المنتدى، وسطر «المصدر» بيفتح الموضوع الأصلي.</div>';
  if(!all.length) return h+empty('القسم ده لسه ما اتجمعش.')+'</div>';
  if(!res.length) return h+empty('مفيش موضوع مطابق للكلمة دي في القسم. جرّب كلمة تانية.')+'</div>';
  h+=res.slice(0,lim).map(secCard).join('');
  if(res.length>lim) h+='<button type="button" class="btn btn-sec sm" data-rx="more" style="margin-top:10px">عرض المزيد ('+(res.length-lim)+' فاضل)</button>';
  return h+'</div>';
}
function crumbs(){
  var c=[['الرسيفرات','home','']], s=S.screen;
  if(s==='home'){ /* الجذر بس */ }
  else if(s==='brands') c.push(['الماركات','','']);
  else if(s==='brand'){ c.push(['الماركات','brands','']); var a0=idx().filter(function(m){return m.brand===S.brand;}); c.push([a0.length?a0[0].brandAr:S.brand,'','']); }
  else if(s==='chips') c.push(['المعالجات','','']);
  else if(s==='grp'){ var g=PGBY[S.grp]||PGBY.unk; c.push(['المعالجات','chips','']); c.push([g.ar,'','']); }
  else if(s==='chip'){ var p=String(S.chip).split('|'), g2=PGBY[p[0]]||PGBY.unk, t=p[1]||'*'; c.push(['المعالجات','chips','']); c.push([g2.ar,'grp',g2.k]); c.push([t!=='*'?typeLabel(t):'كل الموديلات','','']); }
  else if(s==='model'){ var m=byId(S.id); if(m){ c.push(['المعالجات','chips','']); c.push([PGBY[m.grp].ar,'grp',m.grp]); if(m.ptype) c.push([typeLabel(m.ptype),'chip',m.grp+'|'+m.ptype]); c.push([modelDisplay(m.name).name,'','']); } }
  else if(s==='rem') c.push(['بدائل الريموت','','']);
  else if(s==='dl') c.push(['جاهز للتحميل','','']);
  else if(s==='tools') c.push(['أدوات سريعة','','']);
  else if(s==='cpu') c.push(['معرفة المعالج من ملف','','']);
  else if(s==='fix') c.push(['الصيانة والأعطال','','']);
  else if(s==='fault'){ c.push(['الصيانة والأعطال','fix','']); var f=faultById(S.id); c.push([f?f.sym:'عطل','','']); }
  else if(s==='soon') c.push([(SECN[S.sec]||['قسم'])[0],'','']);
  return c;
}
function topbar(){
  var c=crumbs();
  var h='<div class="rxtop"><div class="rxcrumbs">'+c.map(function(x,i){
    var seg=E(x[0].length>30?x[0].slice(0,29)+'…':x[0]);
    return (i?'<span class="rxsep">/</span>':'')+((i===c.length-1||!x[1])?'<span class="rxhere">'+seg+'</span>':'<button type="button" class="rxcrumb" data-rx="'+x[1]+'"'+(x[2]?' data-v="'+E(x[2])+'"':'')+'>'+seg+'</button>');
  }).join('')+'</div>';
  if(S.screen!=='fix'&&S.screen!=='fault'&&S.screen!=='rem') h+=searchBox();
  return h+'</div>';
}
/* ===== بدائل الريموت ===== */
function remData(){
  var base=self.AJS_REMOTES||{schema:1,th:{},codes:[],groups:[],pairs:[]};
  var om=self.AJS_REMOTES_OMAR||{codes:[],groups:[],pairs:[]};
  function tag(a){ return (a||[]).map(function(r){ r.o=1; return r; }); }
  return {schema:base.schema, th:base.th,
    codes:base.codes.concat(tag(om.codes)),
    groups:base.groups.concat(tag(om.groups)),
    pairs:base.pairs.concat(tag(om.pairs)),
    brand_codes:(base.brand_codes||[]).concat(tag(om.brand_codes))};
}
function remSrcOf(r){ return r.o?'<div class="caption rxsrc-omar">المصدر: عمر — فني (ثقة أعلى من المنتدى)</div>':remSrcs(r.s); }
function remOmarBadge(r){ return r.o?'<span class="badge badge-omar">من عمر</span>':''; }
function remTh(id){ return (remData().th||{})[id]||{f:'مصراوي سات',u:'',t:id}; }
function remSrcL(id){ var t=remTh(id); return '<div class="caption">المصدر: '+E(t.f)+' — <a href="'+E(t.u)+'" target="_blank" rel="noopener">'+E(t.t)+'</a></div>'; }
function remSrcs(s){ return [].concat(s||[]).map(remSrcL).join(''); }
self.__rxpherr=function(img){ var p=img.parentNode; p.textContent='مفيش صورة موثقة لسه'; };
function remPhoto(ph,ps){
  if(!ph) return '<div class="rxphoto">مفيش صورة موثقة لسه</div>';
  var t=remTh(ps||'');
    return '<div class="rxphoto"><img src="dl/remotes/'+E(ph)+'.webp" alt="صورة الريموت من المصدر الموثق" loading="lazy" onerror="__rxpherr(this)">'+(ps?'<div class="caption">الصورة: '+E(t.f)+' — <a href="'+E(t.u)+'" target="_blank" rel="noopener">'+E(t.t)+'</a></div>':'')+'</div>';
}
/* ===== v90: محرك بحث بدائل الريموت — تطبيع عربي/إنجليزي + أرقام + ماركة بكتابتين ===== */
var REM_STOP=['ريموت','الريموت','رسيفر','الرسيفر','ريسيفر','الريسيفر','كود','الكود','جهاز','الجهاز','بديل','بدائل','ماركه','ماركة','remote','code','receiver','device','the','for','of'];
var REM_AG=[
  ['7star','7stars','7starz','sevenstar','sevenstars','سفنستار','سفنستارز','ستارسفن','7نجوم'],
  ['ترومان','truman','trumann'],
  ['كيوماكس','qmax','qmaxx'],
  ['توشيبا','toshiba'],
  ['سامسونج','samsung','سمسونج','سامسونغ'],
  ['الجي','lg'],
  ['ستارسات','starsat','ستارتراك','startrack','startrek'],
  ['تايجر','tiger'],
  ['دريك','drake','دراك'],
  ['بريفكس','brevix','بريفيكس'],
  ['هيروشيما','hiroshima'],
  ['جولدستار','goldstar'],
  ['يونيون','union','unionaire','يونيوناير'],
  ['هايبر','hyper'],
  ['ساليك','salek','salik'],
  ['ايكولينك','echolink','echolinck'],
  ['فورتك','fortec'],
  ['نيوسات','neosat'],
  ['ستاركوم','starcom','satcom'],
  ['سوليد','solid'],
  ['بريميوم','premium'],
  ['ايكوستار','echostar']
];
function remNorm(s){
  s=String(s==null?'':s);
  s=s.replace(/[\u0660-\u0669]/g,function(d){ return String(d.charCodeAt(0)-1632); })
     .replace(/[\u06F0-\u06F9]/g,function(d){ return String(d.charCodeAt(0)-1776); });
  s=s.replace(/[\u064B-\u0652\u0670\u0640]/g,'');
  s=s.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ک/g,'ك').replace(/ی/g,'ي');
  s=s.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g,' ').trim();
  return s;
}
function remAlias(qs){ for(var i=0;i<REM_AG.length;i++){ if(REM_AG[i].indexOf(qs)>=0) return REM_AG[i]; } return null; }
function remAliasHit(h,hs,v){ if(/^[a-z0-9]{1,3}$/.test(v)) return new RegExp('(^|[^a-z0-9])'+v+'([^a-z0-9]|$)').test(h); return hs.indexOf(v)>=0; }
var REM_SKEL=false;
function remSkel(s){ return String(s||'').replace(/[اوي\s]/g,''); }
function remPrep(o,parts){
  if(!o.__hn){ var h=remNorm(parts.join(' ')); o.__hn=h; o.__hs=h.replace(/ /g,''); o.__hk=remSkel(h); }
  return o;
}
function remCopy(code,btn){
  var t=btn?btn.textContent:'';
  function done(ok){
    if(!btn) return;
    btn.textContent=ok?'اتنسخ ✓':'مقدرتش أنسخ';
    setTimeout(function(){ btn.textContent=t; },1500);
  }
  function fallback(){
    try{
      var ta=document.createElement('textarea'); ta.value=String(code); ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.top='-100px'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); var ok=document.execCommand('copy');
      document.body.removeChild(ta); return ok;
    }catch(x){ return false; }
  }
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(String(code)).then(function(){ done(true); },function(){ done(fallback()); }); }
    else done(fallback());
  }catch(e){ done(fallback()); }
}
/* بحث في كتالوج الرسيفرات — يستخدم لما مفيش بدائل ريموت للاسم */
function remCatSearch(q){
  var qn=remNorm(q); if(!qn) return {n:0,brands:[]};
  var toks=qn.split(' ').filter(function(t){ return t&&REM_STOP.indexOf(t)<0; });
  if(!toks.length) toks=qn.split(' ').filter(Boolean);
  var al=remAlias(qn.replace(/ /g,'')), n=0, brands={};
  idx().forEach(function(m){
    var h=remNorm(m.hay), hs=h.replace(/ /g,''), ok;
    if(al){ ok=false; for(var i=0;i<al.length;i++){ if(remAliasHit(h,hs,al[i])){ ok=true; break; } } }
    else { ok=true; for(var j=0;j<toks.length;j++){ if(h.indexOf(toks[j])<0){ ok=false; break; } } }
    if(ok){ n++; var bn=m.brandAr||m.brand||''; if(bn) brands[bn]=(brands[bn]||0)+1; }
  });
  return {n:n,brands:Object.keys(brands).sort(function(a,b){ return brands[b]-brands[a]||a.localeCompare(b); }).slice(0,3)};
}
function remSearch(q,kind){
  var R=remData(), tv=(kind==='tv');
  var qn=remNorm(q), all=qn?qn.split(' ').filter(Boolean):[];
  var toks=all.filter(function(t){ return REM_STOP.indexOf(t)<0; });
  if(!toks.length) toks=all.slice();
  var al=remAlias(qn.replace(/ /g,''));
  var need=al?1:toks.length;
  var out={codes:[],devs:[],brands:[],weak:false};
  if(!need) return out;
  function inKind(r){ return kind?((!!r.tv)===tv):true; }
  function sc(o){
    if(!o||!o.__hn) return 0;
    if(al){ for(var i=0;i<al.length;i++){ if(remAliasHit(o.__hn,o.__hs,al[i])) return need; } return 0; }
    var n=0;
    for(var j=0;j<toks.length;j++){
      var t=REM_SKEL?o.__hk:o.__hn, w=REM_SKEL?remSkel(toks[j]):toks[j];
      if(!w) continue;
      if(t.indexOf(w)>=0) n++;
    }
    return n;
  }
  function nameHit(name,min){ return sc(remPrep({},[name]))>=min; }
  function build(min){
    var codes=[],brands=[],groups=[],pairs=[],devs=[];
    R.codes.forEach(function(c){ if(!inKind(c)) return; remPrep(c,['كود '+c.c,' '+c.c+' ',(c.d||[]).join(' '),c.note||'']); if(sc(c)>=min) codes.push(c); });
    codes.sort(function(a,b){ var ea=remNorm(a.c)===qn?0:1, eb=remNorm(b.c)===qn?0:1; return ea-eb; });
    if(!tv) (R.brand_codes||[]).forEach(function(b){ if(b.dup) return; remPrep(b,[b.b,b.ar||'',(b.cs||[]).join(' ')]); if(sc(b)>=min) brands.push(b); });
    if(!tv) (R.groups||[]).forEach(function(g){ remPrep(g,[g.n,(g.d||[]).join(' '),g.note||'']); if(sc(g)>=min) groups.push(g); });
    (R.pairs||[]).forEach(function(p){ if(!inKind(p)) return; remPrep(p,[p.r,(p.w||[]).join(' '),p.note||'']); if(sc(p)>=min) pairs.push(p); });
    function find(name){ for(var i=0;i<devs.length;i++) if(devs[i].name===name) return devs[i]; var o={name:name,mates:[],alts:[],codes:[]}; devs.push(o); return o; }
    groups.forEach(function(g){ (g.d||[]).forEach(function(d){ if(nameHit(d,min)) find(d).mates.push(g); }); });
    pairs.forEach(function(p){ (p.w||[]).forEach(function(d){ if(nameHit(d,min)) find(d).alts.push(p); }); });
    codes.forEach(function(c){ (c.d||[]).forEach(function(d){ if(nameHit(d,min)) find(d).codes.push(c); }); });
    return {codes:codes,brands:brands,devs:devs};
  }
  var A=build(need);
  if(A.codes.length||A.brands.length||A.devs.length) return A;
  REM_SKEL=true; var S1=build(need); REM_SKEL=false;
  if(S1.codes.length||S1.brands.length||S1.devs.length){ S1.weak=true; return S1; }
  var B=build(1); B.weak=true; return B;
}
function remSrcBrandOmar(b){ return '<div class="caption rxsrc-omar">المصدر: قائمة أكواد الريموت المتعدد — عمر (إهداء منتديات مصراوي سات، arabawi – ABo 3AHAD) — ص '+b.p+'</div>'; }
/* v112: جدول أكواد الماركات بشكل إكسل، كل الصفوف بنفس ترتيب ملف عمر الأصلي (PDF)، مع بحث جوه الجدول */
function remBrandTable(){
  var L=remData().brand_codes||[], nc=0;
  var rows=L.map(function(b,i){
    nc+=b.cs.length;
    var key=remNorm([b.b,b.ar||'',b.cs.join(' ')].join(' '));
    return '<tr data-k="'+E(key)+'"><td class="n">'+(i+1)+'</td><td><b dir="ltr">'+E(b.b)+'</b>'+(b.ar?'<div class="ar">'+E(b.ar)+'</div>':'')+(b.dup?'<div class="ar">مكرر في الملف الأصلي</div>':'')+'</td><td dir="ltr" class="c">'+b.cs.map(E).join('  ')+'</td><td class="n">'+(b.p||'')+'</td></tr>';
  }).join('');
  return '<div class="rxsec"><div class="rxsech">جدول أكواد الماركات على المتعدد ('+L.length+' صف · '+nc+' كود)</div>'+
   '<div class="caption">من قائمة عمر الأصلية (أكثر من ٢٠٠٠ رسيفر، ٧ صفحات) بنفس الترتيب بالظبط. الكود للماركة كلها مش لموديل واحد، وجربهم بالترتيب.</div>'+
   '<input type="text" id="rxBrQ" placeholder="ابحث جوه الجدول: ماركة أو كود" aria-label="بحث في جدول الماركات" autocomplete="off" spellcheck="false" style="width:100%;box-sizing:border-box;margin:8px 0">'+
   '<div id="rxBrCnt" class="caption"></div>'+
   '<div class="brtw"><table class="brt"><thead><tr><th>#</th><th>الماركة</th><th>الأكواد</th><th>ص</th></tr></thead><tbody id="rxBrB">'+rows+'</tbody></table></div>'+
   '<div class="caption rxsrc-omar">المصدر: عمر — فني (الملف الأصلي، إهداء منتديات مصراوي سات). متجربتش على جهاز.</div></div>';
}
window.rxBrFilter=function(v){
  var q=remNorm(v||''), tb=document.getElementById('rxBrB'); if(!tb) return; var n=0, tot=tb.rows.length;
  for(var i=0;i<tot;i++){ var r=tb.rows[i], ok=!q||r.getAttribute('data-k').indexOf(q)>=0; r.style.display=ok?'':'none'; if(ok) n++; }
  var c=document.getElementById('rxBrCnt'); if(c) c.textContent=q?(n+' من '+tot+' صف'):'';
};
function remBrandCard(b){
  return '<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">'+E(b.ar||b.b)+(b.ar?' <span class="caption" dir="ltr">'+E(b.b)+'</span>':'')+'</span>'+remOmarBadge(b)+'<span class="badge">'+b.cs.length+' كود</span></div>'+
  '<div class="chips" style="margin-top:6px" dir="ltr">'+b.cs.map(function(x){ return '<button type="button" class="chp" data-rx="rcopy" data-v="'+E(x)+'" style="cursor:pointer">'+E(x)+'</button>'; }).join('')+'</div>'+
  '<div class="caption">دوس على الكود ينتسخ.</div>'+remSrcBrandOmar(b)+'</div>';
}
function remCodeCard(c){
  return '<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">كود <span dir="ltr">'+E(c.c)+'</span></span>'+remOmarBadge(c)+(c.d.length?'<span class="badge">'+c.d.length+' جهاز</span>':'')+'</div>'+
  (c.d.length?'<div class="does">'+c.d.map(E).join(' · ')+'</div>':'<div class="does">لسه من غير أجهزة محددة — الكود متسجل زي ما وصل.</div>')+(c.note?'<div class="caption">'+E(c.note)+'</div>':'')+
  '<button type="button" class="btn btn-sec sm" data-rx="rcopy" data-v="'+E(c.c)+'" style="margin-top:6px">انسخ الكود</button>'+
  (c.ph?remPhoto(c.ph,c.ps):'')+remSrcOf(c)+'</div>';
}
function remGroupCard(g){
  return '<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">'+E(g.n)+'</span>'+remOmarBadge(g)+'<span class="badge">'+g.d.length+' جهاز</span></div>'+
  '<div class="does">'+g.d.map(E).join(' · ')+'</div>'+(g.note?'<div class="caption">'+E(g.note)+'</div>':'')+(g.ph?remPhoto(g.ph,g.ps):'')+remSrcOf(g)+'</div>';
}
function remPairCard(p){
  return '<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">'+E(p.r)+'</span>'+remOmarBadge(p)+'</div>'+
  '<div class="does">بيشتغل بديل على: '+p.w.map(E).join(' · ')+'</div>'+(p.note?'<div class="caption">'+E(p.note)+'</div>':'')+(p.ph?remPhoto(p.ph,p.ps):'')+remSrcOf(p)+'</div>';
}
function remDevCard(o){
  var h='<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">'+E(o.name)+'</span>'+(o.codes.length?'<span class="badge">كود المتعدد: '+o.codes.map(function(c){return E(c.c);}).join(' · ')+'</span>':'')+'</div>';
  var ph=null,ps=null;
  o.codes.forEach(function(c){ if(!ph&&c.ph){ph=c.ph;ps=c.ps;} });
  o.mates.forEach(function(g){ if(!ph&&g.ph){ph=g.ph;ps=g.ps;} });
  o.alts.forEach(function(p){ if(!ph&&p.ph){ph=p.ph;ps=p.ps;} });
  h+=remPhoto(ph,ps);
  if(o.alts.length) h+='<div class="does"><b>الريموت البديل:</b> '+o.alts.map(function(p){return E(p.r);}).join(' · ')+'</div>';
  if(o.mates.length){
    var mem=[]; o.mates.forEach(function(g){ g.d.forEach(function(d){ if(d!==o.name&&mem.indexOf(d)<0) mem.push(d); }); });
    h+='<div class="does"><b>ريموت واحد مع ('+mem.length+' جهاز):</b> '+mem.slice(0,14).map(E).join(' · ')+(mem.length>14?' · وكمان '+(mem.length-14):'')+'</div>';
  }
  if(o.codes.length) h+='<div class="does"><b>كود الريموت المتعدد:</b> '+o.codes.map(function(c){return '<button type="button" class="chp" data-rx="rcopy" data-v="'+E(c.c)+'" style="cursor:pointer">'+E(c.c)+'</button>'+(c.note?' — '+E(c.note):'');}).join(' ')+'</div>';
  var srcs=[], hasOmar=false;
  [].concat(o.mates,o.alts,o.codes).forEach(function(r){ if(r.o) hasOmar=true; [].concat(r.s||[]).forEach(function(id){ if(srcs.indexOf(id)<0) srcs.push(id); }); });
  h+=srcs.map(remSrcL).join('')+(hasOmar?'<div class="caption rxsrc-omar">المصدر: عمر — فني (ثقة أعلى من المنتدى)</div>':'');
  return h+'</div>';
}
function viewRem(){
  var R=remData(), tv=S.remk==='tv';
  var h='<div class="card"><h2>بدائل الريموت<span class="sub">كلها بمصادرها</span></h2><div class="chips" style="margin:-4px 0 10px"><span class="chp">'+R.codes.length+' كود</span><span class="chp g">'+(R.brand_codes||[]).length+' ماركة</span><span class="chp">'+R.groups.length+' مجموعة</span><span class="chp">'+R.pairs.length+' بديل</span></div>'+
    '<div class="binsearch" style="display:flex;gap:6px;align-items:center"><input type="text" id="rxRemQ" placeholder="اكتب الكود أو اسم الجهاز أو الماركة (مثال: 137 · ترومان 250 · كيوماكس 999)" value="'+E(S.rmq||'')+'" aria-label="بحث في بدائل الريموت" autocomplete="off" spellcheck="false" style="flex:1">'+
    '<button type="button" class="btn btn-ghost sm" id="rxRemX" data-rx="remclear" style="'+(String(S.rmq||'').trim()?'':'display:none')+'">مسح</button></div>'+
    '<div class="choices rxtabs">'+[['rx','رسيفرات'],['tv','شاشات']].map(function(x2){ return '<button type="button" data-rx="remk" data-v="'+x2[0]+'" class="'+(S.remk===x2[0]?'on':'')+'">'+x2[1]+' ('+(x2[0]==='tv'?(R.codes.filter(function(c){return c.tv;}).length+R.pairs.filter(function(p){return p.tv;}).length):(R.codes.filter(function(c){return !c.tv;}).length+R.groups.length+R.pairs.filter(function(p){return !p.tv;}).length))+')</button>'; }).join('')+'</div>'+
    '<div id="rxRemRes">'+remResults()+'</div></div>';
  return h;
}
function remResults(){
  var R=remData(), tv=S.remk==='tv';
  var codes=R.codes.filter(function(c){ return (!!c.tv)===tv; });
  var pairs=R.pairs.filter(function(p){ return (!!p.tv)===tv; });
  var qs=String(S.rmq||'').trim();
  var h='';
  if(qs){
    var r=remSearch(qs,S.remk), n=r.codes.length+r.devs.length+r.brands.length;
    if(!n){
      h+='<div class="callout note"><b>مفيش نتيجة لـ «'+E(qs)+'» في '+(tv?'الشاشات':'الرسيفرات')+'</b>';
      var o=remSearch(qs,tv?'rx':'tv'), on=o.codes.length+o.devs.length+o.brands.length;
      if(on) h+='<div style="margin-top:6px">فيه <b>'+on+'</b> نتيجة في '+(tv?'الرسيفرات':'الشاشات')+'.</div><button type="button" class="btn btn-sec sm" data-rx="remk" data-v="'+(tv?'rx':'tv')+'" style="margin-top:6px">شوفها هناك</button>';
      var cs=remCatSearch(qs);
      if(cs.n){
        h+='<div style="margin-top:8px">مفيش بدائل ريموت موثقة للاسم ده، بس فيه <b>'+cs.n+'</b> موديل/ملف في كتالوج الرسيفرات'+(cs.brands.length?' — '+cs.brands.map(E).join(' · '):'')+'.</div>'+
          '<button type="button" class="btn btn-sec sm" data-rx="rxcatq" data-v="'+E(qs)+'" style="margin-top:6px">افتح نتايج الكتالوج</button>';
      } else {
        h+='<div style="margin-top:8px">ومفيش كمان في كتالوج الرسيفرات. جرّب كود أو اسم ماركة تاني — والبحث بيقبل العربي والإنجليزي والأرقام العربية.</div>';
      }
      return h+'</div>';
    }
    if(r.weak) h+='<div class="caption">مفيش مطابقة كاملة — دي أقرب النتايج لـ «'+E(qs)+'».</div>';
    r.codes.forEach(function(c){ h+=remCodeCard(c); });
    r.brands.forEach(function(bc){ h+=remBrandCard(bc); });
    r.devs.forEach(function(o){ h+=remDevCard(o); });
    return h+'<div class="caption">'+n+' نتيجة — كل واحدة بمصدرها الموثق.</div>';
  }
  /* v95: بدائل الريموت بقت أقسام بدل ما كل حاجة تترسم مرة واحدة (٣٦٦ كارت) */
  var secs = tv
    ? [['codes','أكواد الشاشات',codes.length],['pairs','ريموتات بديلة',pairs.length]]
    : [['brands','الماركات',(R.brand_codes||[]).length],['codes','المتعدد',codes.length],['groups','المجموعات',R.groups.length],['pairs','البدائل',pairs.length]];
  var act=S.remt||secs[0][0];
  if(!secs.some(function(x){ return x[0]===act; })) act=secs[0][0];
  var lim=S.rlim||24;
  h+='<div class="choices" style="margin-bottom:10px">'+secs.map(function(x){
    return '<button type="button" data-rx="remt" data-v="'+x[0]+'" class="'+(act===x[0]?'on':'')+(x[2]?'':' dim')+'">'+x[1]+' ('+x[2]+')</button>';
  }).join('')+'</div>';
  function sect(t,arr,card,cap){
    if(!arr.length) return '<div class="rxsec"><div class="rxsech">'+t+'</div><div class="caption">مفيش سجلات هنا لسه.</div></div>';
    var rest=Math.max(0,arr.length-lim);
    return '<div class="rxsec"><div class="rxsech">'+t+'</div>'+(cap||'')+arr.slice(0,lim).map(card).join('')+
      (rest?('<button type="button" class="btn btn-sec sm" data-rx="rmore" style="margin-top:10px">عرض المزيد ('+rest+' فاضل)</button>'):'')+'</div>';
  }
  if(act==='brands'){
    return h+remBrandTable();
  }
  if(act==='brands_old'){
    return h+sect('أكواد الماركات على المتعدد ('+(R.brand_codes||[]).length+') — من قائمة عمر: أكثر من ٢٠٠٠ رسيفر (٢٠١٣)',(R.brand_codes||[]),remBrandCard,
      '<div class="caption">اكتب اسم الماركة بالعربي أو بالإنجليزي في البحث فوق (كل ماركة ليها الاسمين) — الأكواد دي للماركة كلها مش لموديل واحد، وجربها بالترتيب.</div>'+
      '<div class="caption rxsrc-omar">اتقارنت كلها بالملف الأصلي ماركة بكود: ٢٠٧ ماركة · ٤٥٨ كود · نفس الصفحات — مفيش فرق.</div>');
  }
  if(act==='codes'){
    var intro='';
    if(tv){
      intro='<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">ريموت متعدد بيشتغل على كل أنواع الشاشات</span></div>'+
        '<div class="does">سامسونج · إل جي · توشيبا · تورنادو · يونيون اير · فريش — والأكواد تحت بتتبرمج عليه</div>'+remPhoto('tv','shop18')+'</div>'+
        '<div class="caption">أكواد الشاشات بتختلف حسب موديل الريموت المتعدد نفسه — لو كود مشتغلش جرّب اللي بعده.</div>';
    } else {
      intro='<div class="loader rxrow" style="cursor:default"><div class="head"><span class="nm">إزاي تبرمج الريموت المتعدد؟</span></div>'+
        '<div class="does">لو عارف الكود: اضغط سيت + بور مع بعض، اللمبة الحمرا تنوّر، وبعدين تدخل الـ ٣ أرقام. ولو مش عارف الكود: اضغط بور مع سيت لحد ما اللمبة تنوّر ووجّه الريموت ناحية الرسيفر، واضغط بور تاني — أول ما الرسيفر يستجيب اضغط سيت بسرعة (بحث تلقائي عن الكود).</div>'+
        remSrcs(['347300','2506652'])+
        '<div class="caption rxsrc-omar">المصدر: قائمة أكواد الريموت المتعدد — عمر (إهداء منتديات مصراوي سات، arabawi – ABo 3AHAD) — ص ٧: «الاستخدام: SET+POWER+CODE»</div></div>'+
        '<div class="caption">الأكواد بتختلف حسب موديل الريموت المتعدد نفسه — لو كود مشتغلش جرّب اللي بعده.</div>';
    }
    return h+sect((tv?'أكواد الشاشات على المتعدد':'أكواد الريموت المتعدد')+' ('+codes.length+')',codes,remCodeCard,intro);
  }
  if(act==='groups'){
    return h+sect('مجموعات التشابه ('+R.groups.length+') — أجهزة ريموتها واحد',R.groups,remGroupCard,
      '<div class="caption">الأجهزة اللي في مجموعة واحدة بيشتغل عليها نفس الريموت.</div>');
  }
  return h+sect('ريموتات بديلة موثقة ('+pairs.length+')',pairs,remPairCard,
    '<div class="caption">كل بديل مكتوب صاحبه وأي أجهزة بيشتغل عليها.</div>');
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
  if(s==='fix') return viewFix();
  if(s==='fault') return viewFault();
  if(s==='rem') return viewRem();
  if(s==='tag') return viewTag();
  if(s==='soon') return viewSec();
  return viewHome();
}
var stack=[];
function paint(keepScroll){
  var box=document.getElementById('rxRoot'); if(!box) return;
  box.innerHTML=topbar()+body();
  if(!keepScroll){ try{ window.scrollTo(0,0); }catch(e){} }
}
function nav(screen,extra){
  stack.push({grp:S.grp,screen:S.screen,brand:S.brand,chip:S.chip,id:S.id,tab:S.tab,q:S.q});
  if(stack.length>20) stack.shift();
  S.screen=screen; S.limit=24; S.rlim=24; for(var k in extra) S[k]=extra[k];
  paint();
}
var bound=false, remT=0;
window.__rxIdx=function(){ return idx(); };
window.__rxChanStats=function(){
  var a=idx(), withF=0, links=0, pages={}, pagesWith=0;
  a.forEach(function(m){
    var n=chanForModel(m).length; if(n){ withF++; links+=n; }
    if(m.ptype){ var k=m.grp+'|'+m.ptype; pages[k]=pages[k]||[]; pages[k].push(m); }
  });
  Object.keys(pages).forEach(function(k){ if(chanForModels(pages[k]).length) pagesWith++; });
  return {models:a.length, channels:chanIndex().recs.length, modelsWithFiles:withF, links:links, chipPages:Object.keys(pages).length, chipPagesWithFiles:pagesWith};
};
window.__rxSearch=function(q){ S.q=String(q||''); S.screen='home'; S.limit=24; stack=[]; };
window.__rxState=function(){ return {screen:S.screen,grp:S.grp,q:S.q,sec:S.sec}; };
window.__rxScreen=function(s,sec){ S.screen=s; S.sec=sec||''; S.q=''; stack=[]; };
window.__rxGroup=function(k){ S.screen='grp'; S.grp=k; S.chip=''; S.q=''; S.limit=24; stack=[]; };
window.__rxFix=function(){ S.screen='fix'; S.fq=''; stack=[]; };
window.rxView=function(){ _idx=null; return '<div id="rxRoot"></div>'; };
window.rxBind=function(){
  if(!bound && S.screen==='home' && !S.q){ S.screen='chips'; }
  paint(true);
  if(window.__rxPending){ var pn=window.__rxPending; window.__rxPending=null; if(pn==='fix') nav('fix',{fq:''}); else if(pn==='rem') nav('rem',{}); }
  if(bound) return; bound=true;
  document.addEventListener('input',function(e){
    var q=e.target&&e.target.closest?e.target.closest('#rxQ'):null;
    if(q){ S.q=q.value; S.limit=24; if(S.q.trim()) S.screen='home'; var pos=q.selectionStart; paint(true);
      var n=document.getElementById('rxQ'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} } return; }
    var f2=e.target&&e.target.closest?e.target.closest('#rxFixQ'):null;
    if(f2){ S.fq=f2.value; var p2=f2.selectionStart; paint(true);
      var m2=document.getElementById('rxFixQ'); if(m2){ m2.focus(); try{ m2.setSelectionRange(p2,p2); }catch(x){} } return; }
    var f5=e.target&&e.target.closest?e.target.closest('#rxSecQ'):null;
    if(f5){ S.sq=f5.value; var p5=f5.selectionStart; paint(true);
      var m5=document.getElementById('rxSecQ'); if(m5){ m5.focus(); try{ m5.setSelectionRange(p5,p5); }catch(x){} } return; }
    var fb=e.target&&e.target.id==='rxBrQ'?e.target:null; if(fb){ window.rxBrFilter(fb.value); return; }
    var f3=e.target&&e.target.closest?e.target.closest('#rxRemQ'):null;
    if(f3){
      S.rmq=f3.value;
      var xb=document.getElementById('rxRemX'); if(xb) xb.style.display=S.rmq?'':'none';
      clearTimeout(remT);
      remT=setTimeout(function(){ var rb=document.getElementById('rxRemRes'); if(rb) rb.innerHTML=remResults(); else paint(true); },110);
    }
  });
  document.addEventListener('change',function(e){
    var f=e.target&&e.target.id==='rxCpuFile'?e.target:null;
    if(f&&f.files&&f.files[0]) cpuShow(f.files[0]);
  });
  document.addEventListener('click',function(e){
    var d=e.target&&e.target.closest?e.target.closest('[data-catdl]'):null;
    if(d && document.getElementById('rxRoot')){ catDownload(d.getAttribute('data-catdl'), d.getAttribute('data-i')); return; }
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
    else if(a==='chf'){ S.chf=v; paint(true); }
    else if(a==='more'){ S.limit+=24; paint(true); }
    else if(a==='fk'){ S.fk=v; paint(true); }
    else if(a==='fix') nav('fix',{fq:''});
    else if(a==='fault') nav('fault',{id:v});
    else if(a==='sec'){ if(v==='fix') nav('fix',{fq:''}); else if(v==='rem') nav('rem',{}); else nav('soon',{sec:v,sq:''}); }
    else if(a==='rem') nav('rem',{});
    else if(a==='remq') nav('rem',{rmq:v});
    else if(a==='remk'){ S.remk=v; S.rlim=24; var rt=document.getElementById('rxRemRes'); if(rt){ rt.innerHTML=remResults(); } else paint(true); }
    else if(a==='remt'){ S.remt=v; S.rlim=24; var rt2=document.getElementById('rxRemRes'); if(rt2){ rt2.innerHTML=remResults(); } else paint(true); }
    else if(a==='rmore'){ S.rlim=(S.rlim||24)+24; var rt3=document.getElementById('rxRemRes'); if(rt3){ rt3.innerHTML=remResults(); } else paint(true); }
    else if(a==='rcopy'){ remCopy(v,b); }
    else if(a==='remclear'){ S.rmq=''; var i4=document.getElementById('rxRemQ'); if(i4){ i4.value=''; try{ i4.focus(); }catch(x){} } var x4=document.getElementById('rxRemX'); if(x4) x4.style.display='none'; var r4=document.getElementById('rxRemRes'); if(r4) r4.innerHTML=remResults(); }
    else if(a==='rxcatq'){ nav('home',{q:v}); try{ if(location.hash&&location.hash!=='#/rx'&&location.hash!=='#/') location.hash='#/rx'; }catch(x){} }
    else if(a==='tag') nav('tag',{tag:v});
    else if(a==='go'){ if(typeof go==='function') go(v); }
    else if(a==='back'){ var p=stack.pop(); if(p){ for(var k in p) S[k]=p[k]; paint(); } else nav('home',{}); }
  });
};
if(typeof currentPath==='function'&&currentPath()==='/rx'&&typeof render==='function') render();
})();
