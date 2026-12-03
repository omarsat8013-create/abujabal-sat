/* ============================================================
   ابوجبل سات — أدوات أسماء القنوات (chan tools)
   قاموس تعريب بتاع البرنامج + تطويل وتوحيد الطول + تنظيف + ترتيب + عدّادات.
   القاعدة: كل تعديل بيتم في خانة الاسم بس، بنفس عدد البايتات،
   وحجم الملف ما يتغيرش ولا بايت.
   ============================================================ */
var CHANS_VER='1.0.0';
var LS_ARMAX='ajs.armax.v1';

/* ---------- حد الأحرف ---------- */
function chanMaxChars(){
  var v=parseInt(localStorage.getItem(LS_ARMAX)||'',10);
  return (v>=8&&v<=39)?v:32;
}
function chanSetMax(n){ localStorage.setItem(LS_ARMAX,String(n)); }

/* ---------- قاموس التعريب (من إعدادنا) ---------- */
var AR_DICT={
 'mbc':'إم بي سي','mbc masr':'إم بي سي مصر','mbc drama':'إم بي سي دراما','mbc drama plus':'إم بي سي دراما بلس',
 'mbc action':'إم بي سي أكشن','mbc bollywood':'إم بي سي بوليوود','mbc variety':'إم بي سي فارايتي',
 'mbc wanasah':'إم بي سي وناسة','mbc masr drama':'إم بي سي مصر دراما','mbc fm':'إم بي سي إف إم',
 'mbc egypt':'إم بي سي مصر','mbc 3 kids':'إم بي سي 3','al kahera wal nas':'القاهرة والناس',
 'al kahera':'القاهرة','al nas':'الناس','al nas drama':'الناس دراما','cbc':'سي بي سي','cbc drama':'سي بي سي دراما',
 'cbc sofia':'سي بي سي صوفيا','cbc extra':'سي بي سي إكسترا','cbc two':'سي بي سي 2','on e':'أون إي',
 'on drama':'أون دراما','on sport':'أون سبورت','dmc':'دي إم سي','dmc drama':'دي إم سي دراما',
 'al nahar':'النهار','al nahar drama':'النهار دراما','al nahar sport':'النهار سبورت','al hayah':'الحياة',
 'al hayah series':'الحياة مسلسلات','al hayah cinema':'الحياة سينما','dream':'دريم','sada el balad':'صدى البلد',
 'sada el balad drama':'صدى البلد دراما','al masrya':'المصرية','al masry':'المصري','al oula':'الأولى',
 'al thaqafiya':'الثقافية','nile drama':'نايل دراما','nile cinema':'نايل سينما','nile comedy':'نايل كوميدي',
 'nile family':'نايل فاميلي','nile life':'نايل لايف','nile sport':'نايل سبورت','nile news':'نايل نيوز',
 'nile educational':'نايل تعليمي','ten':'تن','al asema':'العاصمة','panorama film':'بانوراما فيلم',
 'panorama drama':'بانوراما دراما','rotana cinema':'روتانا سينما','rotana drama':'روتانا دراما',
 'rotana classic':'روتانا كلاسيك','rotana clip':'روتانا كليب','rotana khalijia':'روتانا خليجية',
 'rotana masriya':'روتانا مصرية','rotana comedy':'روتانا كوميدي','rotana africa':'روتانا أفريقيا',
 'rotana style':'روتانا ستايل','al arabiya':'العربية','al arabiya hadath':'العربية الحدث','al hadath':'الحدث',
 'sky news arabia':'سكاي نيوز عربية','al jazeera':'الجزيرة','al jazeera english':'الجزيرة الإنجليزية',
 'al jazeera documentary':'الجزيرة الوثائقية','al jazeera mobasher':'الجزيرة مباشر','al jazeera sport':'الجزيرة سبورت',
 'bein':'بي إن','bein sports':'بي إن سبورت','bein sport news':'بي إن سبورت نيوز','bein movies':'بي إن موفيز',
 'art':'إيه آر تي','art aflam':'إيه آر تي أفلام','art cinema':'إيه آر تي سينما','art hekayat':'إيه آر تي حكايات',
 'art variety':'إيه آر تي فارايتي','art movies':'إيه آر تي موفيز','dw arabia':'دي دبليو عربية',
 'bbc arabic':'بي بي سي عربية','france 24 arabic':'فرانس 24 عربية','rt arabic':'آر تي عربية',
 'trt arabic':'تي آر تي عربية','cgtn arabic':'سي جي تي إن عربية','cnn arabic':'سي إن إن عربية',
 'al manar':'المنار','al mayadeen':'الميادين','al alam':'العالم','al ekhbariya':'الإخبارية',
 'al saudiya':'السعودية','saudi tv':'السعودية','saudi quran':'السعودية قرآن','saudi sunna':'السعودية سنة',
 'quran tv':'قرآن','al majd':'المجد','majd quran':'المجد قرآن','kuwait tv':'تلفزيون الكويت','qatar tv':'تلفزيون قطر',
 'bahrain tv':'تلفزيون البحرين','oman tv':'تلفزيون عمان','jordan tv':'التلفزيون الأردني','palestine tv':'فلسطين',
 'syria tv':'سوريا','dubai tv':'دبي','abu dhabi':'أبوظبي','sharjah tv':'الشارقة','ajman tv':'عجمان',
 'sama dubai':'سما دبي','noor dubai':'نور دبي','nessma':'نسمة','ettounsiya':'التونسية','hannibal':'حنبعل',
 'elhiwar ettounsi':'الحوار التونسي','lbc':'إل بي سي','mtv lebanon':'إم تي في','nbn':'إن بي إن',
 'mazzika':'مزيكا','nogoum fm':'نجوم إف إم','nile fm':'نايل إف إم','radio hits':'راديو هيتس','mega fm':'ميجا إف إم',
 'quran radio':'إذاعة القرآن','radio quran':'إذاعة القرآن','al quran al karim':'القرآن الكريم','radio masr':'راديو مصر',
 'al aghani':'الأغاني','al shabab':'الشباب','sport radio':'إذاعة الرياضة','radio nile':'راديو النيل',
 'shaabi':'شعبي','mahwar':'المحور','al mahwar':'المحور','extra news':'إكسترا نيوز','al aqila':'العقيلة',
 'al rahma':'الرحمة','al nasr':'النصر','misr al balad':'مصر البلد','misr 25':'مصر 25',
 /* كلمات مفردة */
 'cinema':'سينما','drama':'دراما','movies':'أفلام','movie':'فيلم','film':'فيلم','kids':'أطفال','baby':'بيبي',
 'cartoon':'كرتون','sport':'سبورت','sports':'سبورت','news':'نيوز','series':'مسلسلات','comedy':'كوميدي',
 'music':'موسيقى','quran':'قرآن','sunnah':'سنة','sunna':'سنة','documentary':'وثائقية','documentaries':'وثائقية',
 'cooking':'طبخ','food':'أكل','travel':'سفر','health':'صحة','education':'تعليم','educational':'تعليمي',
 'family':'فاميلي','classic':'كلاسيك','clips':'كليب','style':'ستايل','variety':'فارايتي','action':'أكشن',
 'bollywood':'بوليوود','turkish':'تركي','arabic':'عربي','english':'إنجليزي','local':'محلي','channel':'قناة',
 'almawqef':'الموقف','alnaeem':'النعيم','alkafel':'الكافل','alsirat':'الصراط','alanwar':'الأنوار',
 'alhujja':'الحجة','aliman':'الإيمان','alforat':'الفرات','alkawthar':'الكوثر','aleshraq':'الإشراق',
 'altaleaa':'الطلائع','aljanoubia':'الجنوبية','alwataneh':'الوطنية','alshaaer':'الشاعر',
 'almarjaeyoun':'المرجعيون','alnajaf alashraf':'النجف الأشرف','althaqalayn':'الثقلين','alabasiya alhussainia':'العباسية الحسينية',
 'alaghile talebin':'العقيلة طالبين','almaaref':'المعارف','khozama':'خزامى','al awhad':'الأوحد','alawhad':'الأوحد',
 'bengali':'بنغالي','pishto':'بشتو','pashto':'بشتو','urdu':'أردو','hindi':'هندي','anwartv':'الأنوار',
 'imam ali':'قناة الإمام علي','imam hussein':'قناة الإمام الحسين','karbala':'كربلاء','al najaf':'النجف',
 'al najaf alashraf':'النجف الأشرف','najaf':'النجف','alabbas':'العباس','al abbas':'العباس',
 'holy quran':'إذاعة القرآن الكريم','quran kareem':'القرآن الكريم','palestine':'فلسطين','sharjah':'الشارقة',
 'alabasiya alhussainia':'العباسية الحسينية','saout alaqila':'صوت العقيلة','sout al arab':'صوت العرب',
 'al kahera al kobra':'القاهرة الكبرى','al shabab w al reyadah':'الشباب والرياضة','al bernameg al aam':'البرنامج العام',
 'al bernameg al orobi':'البرنامج الأوروبي','al bernameg al moussekey':'البرنامج الموسيقي','al sharg al awsat':'الشرق الأوسط',
 'kuwait holy quran':'إذاعة القرآن الكريم - الكويت','qatar r quran':'إذاعة القرآن - قطر','oman holyquran radio':'إذاعة القرآن - عمان',
 'pal quraan':'فلسطين قرآن','nedaa elislam':'نداء الإسلام','marjaeyat tv':'المرجعية','ishish tv':'عشيش',
 'om albaneen tv':'أم البنين','mahdi has appeared':'المهدي ظهر','sat tv demo loop':'عرض تجريبي','anwartv2':'الأنوار 2',
 'al janoubia iraq':'الجنوبية - العراق','holy quran kuwait':'إذاعة القرآن - الكويت',
 'test':'تجربة','demo':'عرض تجريبي','promo':'دعاية','network':'شبكة',
 'nilesat':'نايل سات','eutelsat':'يوتلسات','eutelsat mena':'يوتلسات الشرق الأوسط','gulfsat':'جلف سات',
 'noorsat':'نور سات','imam ali tv':'قناة الإمام علي','imam hussein tv':'قناة الإمام الحسين','karbala tv':'كربلاء',
 'karbala documentary':'كربلاء الوثائقية','al kawthar':'الكوثر','al forat':'الفرات','al ahad':'الأحد',
 'al eshraq tv':'الإشراق','al taleaa':'الطلائع','al mawqef':'الموقف',
 'al anwar tv':'الأنوار','alhujja tv':'الحجة','aliman tv':'الإيمان','al noor':'النور','al ayam':'الأيام',
 'afaq tv':'آفاق','al ahvaz':'الأحواز','alqamar':'القمر','al mahdi':'المهدي','asil tv':'أصيل',
 'al kafel tv':'الكافل','al sirat tv':'الصراط','alnaeem tv':'النعيم','al shaaer tv':'الشاعر',
 'al janoubia':'الجنوبية','alnajaf alashraf tv':'النجف الأشرف','al marjaeyoun tv':'المرجعيون',
 'al thaqalayn tv':'الثقلين','al husanya radio':'الحسينية',
 'yemen education':'تعليم اليمن','iran international':'إيران إنترناشيونال','lualua tv':'لؤلؤة','faith tv':'قناة الإيمان',
 'dua channel':'قناة الدعاء','makan':'مكان','saher allayaly':'ساهر الليالي','sawt alitra':'صوت العراق',
 'holy quran radio':'إذاعة القرآن الكريم','quran kareem jordan':'القرآن الكريم الأردن','palestine quraan':'فلسطين قرآن',
 'sharjah quran':'الشارقة قرآن','nedaa el islam':'نداء الإسلام','jordan radio':'إذاعة الأردن','mcd radio':'إم سي دي راديو',
 'hawa dijlah radio':'هواء دجلة','radio 21 september':'راديو 21 سبتمبر','al aghile talebin tv':'العقيلة طالبين',
 'almaaref tv':'المعارف','alwataneh 24':'الوطنية 24','ekhbaria':'الإخبارية',
 'stn network':'شبكة إس تي إن','viewmedia':'فيو ميديا','islamic':'إسلامي','religion':'ديني',
 'spacetoon':'سبيستون','space toon':'سبيستون','test':'تجربة','service':'خدمة','info':'معلومات','guide':'دليل','radio':'راديو','data':'بيانات',
 'main':'رئيسي','adult':'للكبار','promo':'دعاية','advertisement':'إعلانات','preview':'معاينة'
};
/* فهرس القاموس: بيطابق مع وبدون لاحقة tv/channel/hd */
var AR_INDEX=null;
function chanDict(){
  if(AR_INDEX) return AR_INDEX;
  AR_INDEX={};
  for(var k in AR_DICT){
    if(!AR_DICT.hasOwnProperty(k)) continue;
    var nk=chanNorm(k), v=AR_DICT[k];
    if(nk && !AR_INDEX[nk]) AR_INDEX[nk]=v;
    var nk2=nk.replace(/\s+(tv|channel|hd|sd|fhd)$/,'');
    if(nk2 && !AR_INDEX[nk2]) AR_INDEX[nk2]=v;
  }
  return AR_INDEX;
}
/* ---------- مساعدات النص ---------- */
function chanNorm(s){
  return String(s).toLowerCase()
    .replace(/[\u0640\u064B-\u0652\u0670]/g,'')
    .replace(/&/g,' and ')
    .replace(/[^a-z0-9\u0600-\u06FF ]+/g,' ')
    .replace(/\s+/g,' ').trim();
}
function chanHasAr(s){ return /[\u0600-\u06FF]/.test(String(s)); }
function chanLen(s){ return Array.from(String(s)).length; }
/* اقتراح عربي لاسم قناة. بيرجّع '' لو مفيش اقتراح */
function chanSuggest(name,mode){
  var raw=String(name||'').trim();
  if(!raw) return '';
  var key=chanNorm(raw), num='';
  /* 1) شيل اللواحق اللي مش جزء من الاسم */
  var tags=['fhd','uhd','hd','sd','4k','hevc','tv','channel'];
  var guard=0;
  while(guard++<3){
    var parts=key.split(' ');
    if(parts.length>1 && tags.indexOf(parts[parts.length-1])>=0){ key=parts.slice(0,-1).join(' '); continue; }
    break;
  }
  /* 2) افصل الرقم في الآخر */
  var m=key.match(/^(.*?)\s+(\d{1,4})$/);
  if(m){ key=m[1]; num=m[2]; }
  var D=chanDict(), ar=D[key];
  if(!ar) return '';
  if(mode==='brand'){
    /* حافظ على العلامة التجارية: أول كلمة لاتينية تفضل زي ما هي */
    var w0=(raw.split(/\s+/)[0]||'').replace(/[^A-Za-z0-9]/g,'');
    var rest=key.split(' ').slice(1).join(' ');
    if(w0 && /^[A-Za-z]/.test(w0) && rest && D[rest]) return w0+' '+D[rest]+(num?' '+num:'');
  }
  return ar+(num?' '+num:'');
}
/* ---------- التعامل مع خانات الأسماء ---------- */
function chanRuns(){
  try{ return binRuns(bin.cur,bin.enc).filter(function(r){ return binLooksName(r.t); }); }catch(e){ return []; }
}
/* نطاق الأدوات: لو فيه تحديد في قايمة الأسماء، الأداة تشتغل على المحدد بس */
function chanScope(){
  var all=chanRuns();
  try{
    if(typeof binSel!=='undefined' && binSel && binSel.size){
      var f=all.filter(function(r){ return binSel.has(r.o); });
      if(f.length) return f;
    }
  }catch(e){}
  return all;
}
function chanScopeNote(runs){
  var all=chanRuns();
  if(runs.length && runs.length<all.length){
    return '<div class="callout note"><b>شغّال على المحدد بس</b><b dir="ltr">'+runs.length+'</b> اسم محدد من <b dir="ltr">'+all.length+'</b> — الباقي مش هيتلمس. عايز الكل؟ اقفل الشاشة دي واضغط «إلغاء» في شريط التحديد.</div>';
  }
  return '';
}
function chanBytesLen(text){
  var e=binEncode(text,bin.enc);
  return e?e.length:-1;
}
function chanFits(text,len){
  var n=chanBytesLen(text);
  return n>=0 && n<=len;
}
/* بدائل أقصر للنص لو مش داخل في مساحة الاسم */
function chanVariants(text){
  var t=String(text).trim(), out=[t], cur=t;
  var tags=[/\s*(fhd|uhd|hd|sd|4k|hevc)\s*$/i,/\s*tv\s*$/i];
  for(var i=0;i<tags.length;i++){
    var nx=cur.replace(tags[i],'').trim();
    if(nx&&nx!==cur&&out.indexOf(nx)<0){ out.push(nx); cur=nx; }
  }
  var words=t.split(/\s+/);
  for(var k=words.length-1;k>=2;k--){
    var v=words.slice(0,k).join(' ');
    if(out.indexOf(v)<0) out.push(v);
  }
  var ns=t.replace(/\s+/g,'');
  if(ns&&out.indexOf(ns)<0) out.push(ns);
  return out;
}
/* أحسن شكل للنص يدخل في عدد البايتات المتاح */
function chanBest(text,len){
  var v=chanVariants(text);
  for(var i=0;i<v.length;i++){ if(chanFits(v[i],len)) return {text:v[i],shortened:i>0}; }
  return null;
}
/* كتابة نص في خانة اسم بنفس عدد البايتات */
function chanWriteSlot(off,len,text,pad){
  var e=binEncode(text,bin.enc);
  if(!e||e.length>len) return false;
  var i=0;
  for(;i<e.length;i++) bin.cur[off+i]=e[i];
  if(bin.enc==='utf-16le'){
    var pair=(pad==='tatweel')?[0x40,0x06]:[0x20,0x00];
    while(i+2<=len){ bin.cur[off+i]=pair[0]; bin.cur[off+i+1]=pair[1]; i+=2; }
    while(i<len){ bin.cur[off+i]=0x00; i++; }
  }else{
    var b=0x20;
    if(pad==='tatweel'){
      var rev=iso6().rev, tv=rev?rev['\u0640']:undefined;
      if(tv!==undefined) b=tv;
    }
    while(i<len){ bin.cur[off+i]=b; i++; }
  }
  return true;
}
/* ---------- أدوات التطويل والتنظيف ---------- */
function chanStripTatweel(s){ return String(s).replace(/\u0640+/g,''); }
function chanCleanName(s){
  return String(s)
    .replace(/[\u0640]+/g,'')
    .replace(/[\u064B-\u0652\u0670]/g,'')
    .replace(/[·•▪▬►◄■□◆●★☆|]+/g,' ')
    .replace(/[.\-_]{2,}/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}
function chanEvenTatweel(base,target,degree){
  /* تطويل نسي: بندخل تطويل بعد كل حرف */
  var chars=Array.from(base), out='';
  for(var i=0;i<chars.length;i++){
    out+=chars[i];
    if(chars[i]!==' ' && i<chars.length-1) out+='\u0640'.repeat(degree);
  }
  if(target&&chanLen(out)>target) out=chanPadTatweel(base,target);
  return out;
}
function chanPadTatweel(base,target){
  /* طول ثابت: بندخل التطويل بالتساوي لغاية ما نوصل للطول المطلوب */
  var chars=Array.from(base);
  if(chars.length>=target) return base;
  var need=target-chars.length;
  var slots=[];
  for(var i=0;i<chars.length-1;i++) if(chars[i]!==' ') slots.push(i);
  if(!slots.length) return base;
  var add={};
  for(var k=0;k<need;k++){ var idx=slots[k%slots.length]; add[idx]=(add[idx]||0)+1; }
  var out='';
  for(var j=0;j<chars.length;j++){ out+=chars[j]; if(add[j]) out+='\u0640'.repeat(add[j]); }
  return out;
}
/* ---------- ترتيب عربي ---------- */
var AR_ORDER='ءاأإآبتثجحخدذرزسشصضطظعغفقكلمنهويىةؤئ';
function chanSortKey(s){
  var t=String(s).replace(/[\u0640\u064B-\u0652]/g,'').toLowerCase();
  var out=[];
  for(var i=0;i<t.length;i++){
    var ch=t.charAt(i);
    var idx=AR_ORDER.indexOf(ch);
    if(idx>=0) out.push(100+idx);
    else if(/[0-9]/.test(ch)) out.push(500+parseInt(ch,10));
    else if(/[a-z]/.test(ch)) out.push(50+ch.charCodeAt(0));
    else if(ch===' ') out.push(10);
    else out.push(900);
  }
  return out;
}
function chanCmp(a,b){
  var x=chanSortKey(a), y=chanSortKey(b);
  for(var i=0;i<Math.min(x.length,y.length);i++){ if(x[i]!==y[i]) return x[i]-y[i]; }
  return x.length-y.length;
}
function chanTrailNum(s){
  var m=String(s).match(/(\d{1,4})\s*$/);
  return m?parseInt(m[1],10):-1;
}
/* ---------- عدّادات الملف (أرقام حقيقية من الملف) ---------- */
function chanStats(){
  var runs=chanRuns();
  var ar=0,en=0,tw=0,longest='',shortest='',dups=0,seen={};
  runs.forEach(function(r){
    var t=r.t.trim();
    if(chanHasAr(t)) ar++; else en++;
    if(t.indexOf('\u0640')>=0) tw++;
    if(!longest||chanLen(t)>chanLen(longest)) longest=t;
    if(!shortest||chanLen(t)<chanLen(shortest)) shortest=t;
    var k=chanNorm(t);
    if(k){ if(seen[k]) dups++; else seen[k]=1; }
  });
  return {total:runs.length,ar:ar,en:en,tatweel:tw,dups:dups,longest:longest,shortest:shortest,
          bytes:bin?bin.cur.length:0,diff:bin?binDiffList().length:0};
}
function chanStatsHtml(){
  if(!bin) return '';
  var s=chanStats();
  return '<div class="ctstat">'+
    '<div><b>'+s.total+'</b><span>اسم مقروء</span></div>'+
    '<div><b>'+s.ar+'</b><span>عربي</span></div>'+
    '<div><b>'+s.en+'</b><span>إنجليزي</span></div>'+
    '<div><b>'+s.dups+'</b><span>اسم مكرر</span></div>'+
    '<div><b>'+s.tatweel+'</b><span>فيه تطويل</span></div>'+
    '<div><b>'+(s.longest?chanLen(s.longest):0)+'</b><span>أطول اسم (حرف)</span></div>'+
    '</div>';
}
function chanToolStats(){
  if(!bin) return;
  var s=chanStats();
  var body='<div class="callout note"><b>الأرقام دي مقروءة من الملف نفسه</b>البرنامج بيعدّ الأسماء المقروءة جوه الملف (أسماء قنوات وأقمار ومزودين) بترميز '+esc(binEncName(bin.enc))+'، مش بيفترض أرقام من بره.</div>'+
    '<div class="binkv">'+
    '<div><span>إجمالي الأسماء المقروءة</span><b dir="ltr">'+s.total+'</b></div>'+
    '<div><span>أسماء عربية</span><b dir="ltr">'+s.ar+'</b></div>'+
    '<div><span>أسماء إنجليزية</span><b dir="ltr">'+s.en+'</b></div>'+
    '<div><span>أسماء مكررة (نفس الاسم)</span><b dir="ltr">'+s.dups+'</b></div>'+
    '<div><span>أسماء فيها تطويل</span><b dir="ltr">'+s.tatweel+'</b></div>'+
    '<div><span>أطول اسم</span><b dir="ltr">'+(s.longest?esc(s.longest)+' ('+chanLen(s.longest)+')':'—')+'</b></div>'+
    '<div><span>أقصر اسم</span><b dir="ltr">'+(s.shortest?esc(s.shortest)+' ('+chanLen(s.shortest)+')':'—')+'</b></div>'+
    '<div><span>حجم الملف</span><b dir="ltr">'+s.bytes.toLocaleString('en-US')+' بايت</b></div>'+
    '<div><span>بايتات متغيرة</span><b dir="ltr">'+s.diff+'</b></div>'+
    '</div>'+
    '<div class="callout warn" style="margin-top:10px"><b>اللي مش مقروء من الملف لسه</b>عدد الترددات، الأقمار، المفضلة، المقفلة، النوع (TV/راديو)، SID/PID — الحقول دي مش مفكوكة في العيلة دي، فالبرنامج مش بيعرضها ولا بيعدّها. أي رقم من دول لو ظهر في أي مكان يبقى مش من الملف.</div>';
  openModal('عدّادات الملف',body,'',null);
}
/* ---------- التعريب التلقائي ---------- */
function chanToolAr(){
  if(!bin) return;
  var runsAll=chanScope();
  if(!runsAll.length){ toast('مفيش أسماء مقروءة في الملف ده'); return; }
  var runs=runsAll.filter(function(r){ return !chanHasAr(r.t); });
  var alreadyAr=runsAll.length-runs.length;
  if(!runs.length){ toast('كل الأسماء في الملف ده عربي أصلاً — مفيش حاجة تتعرب'); return; }
  var state={mode:'full',max:chanMaxChars(),rows:[],alreadyAr:alreadyAr};
  function build(){
    state.rows=runs.map(function(r){
      var sug=chanSuggest(r.t,state.mode);
      var best=sug?chanBest(sug,r.l):null;
      return {r:r,sug:sug,best:best,on:!!best};
    });
  }
  build();
  var body=chanScopeNote(runs)+'<div class="callout note"><b>القاموس جوه البرنامج</b>بيشتغل على أسماء القنوات المقروءة في الملف، وبيكتب الاسم العربي في نفس مكان الاسم بنفس عدد البايتات. اللي مش داخل في مساحة الاسم بيستبعد، ومش بيتقص من غير ما تعرف.</div>'+
    '<div class="field"><label>طريقة التعريب</label><div class="choices" id="arMode">'+
      '<button type="button" data-armode="full" class="on">تعريب كامل</button>'+
      '<button type="button" data-armode="brand">حافظ على العلامة التجارية</button>'+
    '</div></div>'+
    '<div class="field"><label>أقصى طول للاسم (حرف) — الحد الأقصى 39</label>'+
      '<input type="number" id="arMax" min="8" max="39" value="'+state.max+'"></div>'+
    '<div class="ctsum" id="arSum">—</div>'+
    '<div class="ctlist" id="arRows"></div>';
  openModal('التعريب التلقائي',body,'طبّق التعريب',function(){
    var applied=0,skipped=0;
    state.rows.forEach(function(x){
      if(!x.on||!x.best) return;
      if(chanWriteSlot(x.r.o,x.r.l,x.best.text,'space')) applied++; else skipped++;
    });
    if(!applied){ toast('مفيش اسم اتعرّب'); return false; }
    toast('اتعرّب '+applied+' اسم'+(skipped?(' · '+skipped+' فشل'):''));
    render();
  });
  function paint(){
    var box=document.getElementById('arRows'), sum=document.getElementById('arSum');
    if(!box) return;
    var willChange=0,notFit=0,noDict=0;
    state.rows.forEach(function(x){
      if(!x.sug) noDict++;
      else if(!x.best) notFit++;
      else if(x.on) willChange++;
    });
    if(sum) sum.innerHTML='هيتعرّب <b dir="ltr">'+willChange+'</b> اسم · مش في القاموس <b dir="ltr">'+noDict+'</b> · مش داخل في مساحة الاسم <b dir="ltr">'+notFit+'</b> · عربي أصلاً <b dir="ltr">'+(state.alreadyAr||0)+'</b>';
    var shown=state.rows.filter(function(x){ return !!x.sug; }).slice(0,80);
    if(!shown.length){ box.innerHTML='<div class="caption">مفيش أسماء إنجليزية من القاموس في الملف ده'+(state.alreadyAr?(' — '+state.alreadyAr+' اسم عربي أصلاً'):'')+'.</div>'; return; }
    box.innerHTML=shown.map(function(x){
      var i=state.rows.indexOf(x);
      var tag=x.best?'':'<span class="cttag bad">مش داخل</span>';
      if(x.best&&x.best.shortened) tag+='<span class="cttag">اتقصّر</span>';
      return '<label class="ctrow'+(x.best?'':' off')+'"><input type="checkbox" data-ari="'+i+'"'+(x.on?' checked':'')+(x.best?'':' disabled')+'>'+
        '<span class="cto" dir="ltr">'+esc(x.r.t.trim())+'</span><span class="cta">←</span>'+
        '<span class="ctn">'+esc(x.best?x.best.text:x.sug)+'</span>'+tag+'</label>';
    }).join('');
  }
  paint();
  setTimeout(function(){
    var modeBox=document.getElementById('arMode');
    if(modeBox) modeBox.addEventListener('click',function(e){
      var b=e.target.closest('[data-armode]'); if(!b) return;
      state.mode=b.getAttribute('data-armode');
      Array.prototype.forEach.call(modeBox.querySelectorAll('[data-armode]'),function(x){ x.classList.toggle('on',x===b); });
      build(); paint();
    });
    var maxEl=document.getElementById('arMax');
    if(maxEl) maxEl.addEventListener('change',function(){ var v=parseInt(maxEl.value,10); if(v>=8&&v<=39){ state.max=v; chanSetMax(v); } });
    var rowsEl=document.getElementById('arRows');
    if(rowsEl) rowsEl.addEventListener('change',function(e){
      var cb=e.target.closest('[data-ari]'); if(!cb) return;
      var i=parseInt(cb.getAttribute('data-ari'),10);
      if(state.rows[i]) state.rows[i].on=cb.checked;
      paint();
    });
  },30);
}
/* ---------- التطويل وتوحيد الطول ---------- */
function chanToolLen(){
  if(!bin) return;
  var runs=chanScope();
  if(!runs.length){ toast('مفيش أسماء مقروءة في الملف ده'); return; }
  var state={mode:'strip',target:chanMaxChars(),degree:1};
  function calc(){
    return runs.map(function(r){
      var old=r.t.trim();
      var base=chanStripTatweel(chanCleanName(old));
      var nt=old;
      if(state.mode==='strip') nt=base;
      else if(state.mode==='fixed'){
        if(chanLen(base)>state.target){
          var vs=chanVariants(base), cut='';
          for(var i=0;i<vs.length;i++){ if(chanLen(vs[i])<=state.target){ cut=vs[i]; break; } }
          nt=cut;
        }else nt=chanPadTatweel(base,state.target);
      }else{
        nt=chanEvenTatweel(base,state.target,state.degree);
      }
      var best=nt?chanBest(nt,r.l):null;
      return {r:r,old:old,nt:nt,best:best,on:!!best&&best.text!==old};
    });
  }
  var rows=calc();
  var body=chanScopeNote(runs)+'<div class="callout note"><b>الأداة دي بتغيّر شكل الاسم بس</b>بتضيف أو تشيل تطويل (ـ) وتوحّد الطول، والحروف نفسها ما تتغيّرش. التعديل بيتم في نفس خانة الاسم بنفس عدد البايتات.</div>'+
    '<div class="field"><label>الوضع</label><div class="choices" id="lenMode">'+
      '<button type="button" data-lenmode="strip" class="on">إزالة التطويل</button>'+
      '<button type="button" data-lenmode="fixed">طول ثابت بالحرف</button>'+
      '<button type="button" data-lenmode="nasci">تطويل نسخ</button>'+
    '</div></div>'+
    '<div class="field"><label>الطول المطلوب (حرف) — من 8 لـ 39</label>'+
      '<div class="rngrow"><input type="range" id="lenTarget" min="8" max="39" step="1" value="'+state.target+'" aria-label="الطول المطلوب بالحرف">'+
      '<input type="number" class="rngval" id="lenTargetV" min="8" max="39" step="1" value="'+state.target+'" aria-label="الطول المطلوب (كتابة)"></div></div>'+
    '<div class="field"><label>السمك</label>'+
      '<div class="rngrow"><input type="range" id="lenDeg" min="0" max="3" step="1" value="'+state.degree+'" aria-label="السمك">'+
      '<input type="number" class="rngval" id="lenDegV" min="0" max="3" step="1" value="'+state.degree+'" aria-label="السمك (كتابة)"></div></div>'+
    '<div class="ctsum" id="lenSum">—</div>'+
    '<div class="ctlist" id="lenRows"></div>';
  openModal('التطويل وتوحيد الطول',body,'طبّق على المحدد',function(){
    var applied=0,skipped=0;
    rows.forEach(function(x){
      if(!x.on||!x.best) return;
      if(chanWriteSlot(x.r.o,x.r.l,x.best.text,'space')) applied++; else skipped++;
    });
    if(!applied){ toast('مفيش اسم اتغير'); return false; }
    toast('اتعدّل '+applied+' اسم'+(skipped?(' · '+skipped+' فشل'):''));
    render();
  });
  function paint(){
    var box=document.getElementById('lenRows'), sum=document.getElementById('lenSum');
    if(!box) return;
    var willChange=0,notFit=0;
    rows.forEach(function(x){ if(!x.best) notFit++; else if(x.on) willChange++; });
    if(sum) sum.innerHTML='هيتغير <b dir="ltr">'+willChange+'</b> اسم · مش داخل في مساحة الاسم <b dir="ltr">'+notFit+'</b>';
    var shown=rows.filter(function(x){ return x.nt!==x.old || !x.best; }).slice(0,60);
    if(!shown.length){ box.innerHTML='<div class="caption">مفيش اسم محتاج تغيير في الوضع ده.</div>'; return; }
    box.innerHTML=shown.map(function(x){
      var i=rows.indexOf(x);
      var tag=x.best?(x.on?'':'<span class="cttag">متشال</span>'):'<span class="cttag bad">مش داخل</span>';
      var newTxt=x.best?x.best.text:(x.nt||'—');
      return '<label class="ctrow'+(x.best?'':' off')+'"><input type="checkbox" data-leni="'+i+'"'+(x.on?' checked':'')+(x.best?'':' disabled')+'>'+
        '<span class="cto">'+esc(x.old)+' <i dir="ltr">('+chanLen(x.old)+')</i></span><span class="cta">←</span>'+
        '<span class="ctn">'+esc(newTxt)+' <i dir="ltr">('+chanLen(newTxt)+')</i></span>'+tag+'</label>';
    }).join('');
  }
  paint();
  setTimeout(function(){
    var mb=document.getElementById('lenMode');
    if(mb) mb.addEventListener('click',function(e){
      var b=e.target.closest('[data-lenmode]'); if(!b) return;
      state.mode=b.getAttribute('data-lenmode');
      Array.prototype.forEach.call(mb.querySelectorAll('[data-lenmode]'),function(x){ x.classList.toggle('on',x===b); });
      rows=calc(); paint();
    });
    /* السلايدرات: الاسم بيتغير وأنت بتسحب — بنسمع على input (مش change)
       وبنطبّق على طول مع كل حركة عشان الاسم يتحدّث تحت صباع المستخدم */
    /* التعبئة لازم توصل لمركز المقبض بالظبط: المقبض 30px بيتحرك في (عرض-30)
       فبنحسب التعبئة بنفس المعادلة بدل النسبة الخام */
    function setFill(el){
      if(!el) return;
      var mn=parseFloat(el.min)||0, mx=parseFloat(el.max)||100, v=parseFloat(el.value)||0;
      var p=(v-mn)/((mx-mn)||1); p=Math.max(0,Math.min(1,p));
      var w=el.clientWidth||0, tw=30;
      var pct=(w>tw)?(((tw/2)+(w-tw)*p)/w*100):(p*100);
      el.style.setProperty('--fill', pct.toFixed(3)+'%');
    }
    function applyTarget(v){
      if(!(v>=8&&v<=39)) return;
      state.target=v;
      var tv=document.getElementById('lenTargetV'); if(tv&&parseInt(tv.value,10)!==v) tv.value=v;
      rows=calc(); paint();
    }
    function applyDeg(v){
      if(!(v>=0&&v<=3)) return;
      state.degree=v;
      var dv=document.getElementById('lenDegV'); if(dv&&parseInt(dv.value,10)!==v) dv.value=v;
      rows=calc(); paint();
    }
    function live(el,fn){
      if(!el) return;
      setFill(el);
      /* بنطبّق على طول مع كل حركة — الاسم بيتغير تحت صباع المستخدم */
      el.addEventListener('input',function(){ setFill(el); fn(parseInt(el.value,10)); });
      el.addEventListener('change',function(){ setFill(el); fn(parseInt(el.value,10)); });
    }
    var tg=document.getElementById('lenTarget'), dg=document.getElementById('lenDeg');
    var tv=document.getElementById('lenTargetV'), dv=document.getElementById('lenDegV');
    live(tg, applyTarget); live(dg, applyDeg);
    if(tg) tg.addEventListener('change',function(){ chanSetMax(parseInt(tg.value,10)); });
    /* خانة الرقم جنب السلايدر: الكتابة فيها بتحرّك السلايدر والقايمة */
    if(tv){
      tv.addEventListener('input',function(){ var v=parseInt(tv.value,10); if(v>=8&&v<=39){ if(tg){ tg.value=v; setFill(tg); } applyTarget(v); } });
      tv.addEventListener('change',function(){ var v=parseInt(tv.value,10); if(v>=8&&v<=39) chanSetMax(v); });
    }
    if(dv) dv.addEventListener('input',function(){ var v=parseInt(dv.value,10); if(v>=0&&v<=3){ if(dg){ dg.value=v; setFill(dg); } applyDeg(v); } });
    var rb=document.getElementById('lenRows');
    if(rb) rb.addEventListener('change',function(e){
      var cb=e.target.closest('[data-leni]'); if(!cb) return;
      var i=parseInt(cb.getAttribute('data-leni'),10);
      if(rows[i]) rows[i].on=cb.checked;
      paint();
    });
  },30);
}

/* ---------- تحويل عربي ↔ إنجليزي ---------- */
var TR_AR2EN=[['ث','th'],['خ','kh'],['ذ','dh'],['ش','sh'],['ص','s'],['ض','d'],['ط','t'],['ظ','z'],['ع','a'],['غ','gh'],['ق','q'],['ة','a'],['ى','a'],['ئ','e'],['ؤ','o'],['أ','a'],['إ','a'],['آ','a'],['ء',''],['ب','b'],['ت','t'],['ج','j'],['ح','h'],['د','d'],['ر','r'],['ز','z'],['س','s'],['ف','f'],['ك','k'],['ل','l'],['م','m'],['ن','n'],['ه','h'],['و','w'],['ي','y'],['ا','a'],['ٱ','a']];
var TR_EN2AR=[['th','ث'],['kh','خ'],['dh','ذ'],['sh','ش'],['gh','غ'],['ch','تش'],['ph','ف'],['ck','ك'],['oo','و'],['ee','ي'],['aa','ا'],['ou','و'],['ai','اي']];
var TR_EN1={a:'ا',b:'ب',t:'ت',s:'س',j:'ج',h:'ه',d:'د',r:'ر',z:'ز',g:'ج',f:'ف',q:'ق',k:'ك',l:'ل',m:'م',n:'ن',w:'و',y:'ي',o:'و',u:'و',i:'ي',e:'ي',p:'ب',v:'ف',c:'ك',x:'كس'};
var TR_STRIP=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
function chanTrAr2En(s){
  var t=String(s).replace(TR_STRIP,''), out='';
  for(var i=0;i<t.length;i++){
    var ch=t[i], hit=null;
    for(var k=0;k<TR_AR2EN.length;k++){ if(TR_AR2EN[k][0]===ch){ hit=TR_AR2EN[k][1]; break; } }
    out+=(hit===null?ch:hit);
  }
  return out.replace(/\s+/g,' ').trim();
}
function chanTrEn2Ar(s){
  var t=String(s).toLowerCase(), out='', i=0;
  while(i<t.length){
    var two=t.substr(i,2), hit=null;
    for(var k=0;k<TR_EN2AR.length;k++){ if(TR_EN2AR[k][0]===two){ hit=TR_EN2AR[k][1]; break; } }
    if(hit!==null){ out+=hit; i+=2; continue; }
    var ch=t[i];
    if(TR_EN1[ch]!==undefined){ out+=TR_EN1[ch]; i++; continue; }
    out+=t[i]; i++;
  }
  return out.replace(/\s+/g,' ').trim();
}
function chanTrHasAr(s){ return /[\u0600-\u06FF]/.test(String(s)); }
function chanTrHasEn(s){ return /[A-Za-z]/.test(String(s)); }
function chanTrSkip(s){
  var t=String(s).trim();
  if(!t) return true;
  if(/[0-9\u0660-\u0669]/.test(t)) return true;
  if(/[^\u0600-\u06FF\u0750-\u077FA-Za-z\s]/.test(t)) return true;
  return false;
}
function chanToolTr(){
  if(!bin) return;
  var runs=chanScope();
  if(!runs.length){ toast('مفيش أسماء مقروءة في الملف ده'); return; }
  var all=chanRuns();
  var scoped=runs.length<all.length;
  var state={dir:'ar2en'};
  function calc(){
    return runs.map(function(r){
      var old=r.t.trim(), skip=chanTrSkip(old);
      var other=(state.dir==='ar2en')?chanTrHasAr(old):chanTrHasEn(old);
      var nt=old;
      if(!skip && other) nt=(state.dir==='ar2en'?chanTrAr2En(old):chanTrEn2Ar(old));
      var changed=(nt!==old);
      var best=changed?chanBest(nt,r.l):null;
      var over=changed?(chanLen(nt)>chanMaxChars()):false;
      return {r:r,old:old,nt:nt,skip:skip,other:other,changed:changed,best:best,over:over,on:!!best&&best.text!==old};
    });
  }
  var rows=calc();
  var body=chanScopeNote(runs)+'<div class="callout note"><b>جدول حروف مش حرف بحرف</b>ث→th · خ→kh · ذ→dh · ش→sh · ص→s · ض→d · ط→t · ظ→z · ع→a · غ→gh · ق→q · ة→a · ى→a · أ/إ/آ→a، والتشكيل والهمزات والتطويل بيتشالوا. الاتجاه العكسي بيقبل البدائل (th و t، kh و k…). الأسماء اللي فيها أرقام أو رموز بتتساب زي ما هي.</div>'+
    '<div class="field"><label>الاتجاه</label><div class="choices" id="trDir">'+
      '<button type="button" data-trdir="ar2en" class="on">عربي إلى إنجليزي</button>'+
      '<button type="button" data-trdir="en2ar">إنجليزي إلى عربي</button>'+
    '</div></div>'+
    '<div class="ctsum" id="trSum">—</div><div class="ctlist" id="trRows"></div>';
  openModal('تحويل عربي ↔ إنجليزي',body,scoped?'طبّق على المحدد':'طبّق على الكل',function(){
    var applied=0,skipped=0;
    rows.forEach(function(x){
      if(!x.on||!x.best) return;
      if(chanWriteSlot(x.r.o,x.r.l,x.best.text,'space')) applied++; else skipped++;
    });
    if(!applied){ toast('مفيش اسم اتحوّل'); return false; }
    toast('اتحوّل '+applied+' اسم'+(skipped?(' · '+skipped+' فشل'):''));
    render();
  });
  function paint(){
    var box=document.getElementById('trRows'), sum=document.getElementById('trSum');
    if(!box) return;
    var ch=0,bad=0,sk=0,over=0;
    rows.forEach(function(x){
      if(x.skip){ sk++; return; }
      if(!x.other) return;
      if(!x.best){ bad++; return; }
      if(x.on) ch++;
      if(x.over) over++;
    });
    if(sum) sum.innerHTML='هيتحوّل <b dir="ltr">'+ch+'</b> اسم · مش داخل في مساحة الاسم <b dir="ltr">'+bad+'</b> · أرقام/رموز اتسابت <b dir="ltr">'+sk+'</b>'+(over?(' · أطول من الحد <b dir="ltr">'+over+'</b>'):'');
    var shown=rows.filter(function(x){ return !x.skip && x.other && (x.changed||!x.best); }).slice(0,60);
    if(!shown.length){ box.innerHTML='<div class="caption">مفيش اسم محتاج تحويل في الاتجاه ده.</div>'; return; }
    var skipped=rows.filter(function(x){ return x.skip; }).slice(0,6);
    var skipBlock=skipped.length?('<div class="caption" style="margin:6px 0 2px">أسماء فيها أرقام أو رموز — بتتساب زي ما هي (مش بتتحول)</div>'+
      skipped.map(function(x){ return '<div class="ctrow off"><span class="cto">'+esc(x.old)+'</span><span class="cta">←</span><span class="ctn">'+esc(x.old)+'</span><span class="cttag">اتساب زي ما هو</span></div>'; }).join('')):'';
    box.innerHTML=skipBlock+shown.map(function(x){
      var i=rows.indexOf(x);
      var tag=x.best?(x.on?'':'<span class="cttag">متشال</span>'):'<span class="cttag bad">مش داخل</span>';
      if(x.over) tag+='<span class="cttag bad">أطول من الحد</span>';
      var newTxt=x.best?x.best.text:(x.nt||'—');
      return '<label class="ctrow'+(x.best?'':' off')+'"><input type="checkbox" data-tri="'+i+'"'+(x.on?' checked':'')+(x.best?'':' disabled')+'>'+
        '<span class="cto">'+esc(x.old)+' <i dir="ltr">('+chanLen(x.old)+')</i></span><span class="cta">←</span>'+
        '<span class="ctn">'+esc(newTxt)+' <i dir="ltr">('+chanLen(newTxt)+')</i></span>'+tag+'</label>';
    }).join('');
  }
  paint();
  setTimeout(function(){
    var mb=document.getElementById('trDir');
    if(mb) mb.addEventListener('click',function(e){
      var b=e.target.closest('[data-trdir]'); if(!b) return;
      state.dir=b.getAttribute('data-trdir');
      Array.prototype.forEach.call(mb.querySelectorAll('[data-trdir]'),function(x){ x.classList.toggle('on',x===b); });
      rows=calc(); paint();
    });
    var rb=document.getElementById('trRows');
    if(rb) rb.addEventListener('change',function(e){
      var cb=e.target.closest('[data-tri]'); if(!cb) return;
      var i=parseInt(cb.getAttribute('data-tri'),10);
      if(rows[i]) rows[i].on=cb.checked;
      paint();
    });
  },30);
}

/* ---------- تنظيف الأسماء ---------- */
function chanToolClean(){
  if(!bin) return;
  var runs=chanScope();
  if(!runs.length){ toast('مفيش أسماء مقروءة في الملف ده'); return; }
  var rows=runs.map(function(r){
    var old=r.t.trim();
    var nt=chanCleanName(old);
    var best=chanBest(nt,r.l);
    return {r:r,old:old,nt:nt,best:best,on:!!best&&best.text!==old};
  });
  var body=chanScopeNote(runs)+'<div class="callout note"><b>تنظيف خفيف وآمن</b>بيشيل التطويل الزايد والتشكيل والرموز الغريبة (· • ► ★ |) والمسافات المكررة والنقط والشرطات المتكررة. مش بيغيّر حروف الاسم ولا بيمسح كلمات.</div>'+
    '<div class="ctsum" id="clSum">—</div><div class="ctlist" id="clRows"></div>';
  openModal('تنظيف الأسماء',body,'نظّف المحدد',function(){
    var applied=0;
    rows.forEach(function(x){ if(x.on&&x.best&&chanWriteSlot(x.r.o,x.r.l,x.best.text,'space')) applied++; });
    if(!applied){ toast('مفيش اسم محتاج تنظيف'); return false; }
    toast('اتنضّف '+applied+' اسم');
    render();
  });
  var box=document.getElementById('clRows'), sum=document.getElementById('clSum');
  var willChange=0,notFit=0;
  rows.forEach(function(x){ if(!x.best) notFit++; else if(x.on) willChange++; });
  if(sum) sum.innerHTML='هيتنضّف <b dir="ltr">'+willChange+'</b> اسم · مش داخل في مساحة الاسم <b dir="ltr">'+notFit+'</b>';
  var shown=rows.filter(function(x){ return x.nt!==x.old || !x.best; }).slice(0,60);
  if(box){
    box.innerHTML=shown.length?shown.map(function(x){
      var i=rows.indexOf(x);
      return '<label class="ctrow'+(x.best?'':' off')+'"><input type="checkbox" data-cli="'+i+'"'+(x.on?' checked':'')+(x.best?'':' disabled')+'>'+
        '<span class="cto">'+esc(x.old)+'</span><span class="cta">←</span><span class="ctn">'+esc(x.best?x.best.text:x.nt)+'</span>'+
        (x.best?'':'<span class="cttag bad">مش داخل</span>')+'</label>';
    }).join(''):'<div class="caption">مفيش اسم فيه حاجة تتنضّف.</div>';
    box.addEventListener('change',function(e){
      var cb=e.target.closest('[data-cli]'); if(!cb) return;
      var i=parseInt(cb.getAttribute('data-cli'),10);
      if(rows[i]) rows[i].on=cb.checked;
    });
  }
}
/* ---------- ترتيب الأسماء ---------- */
function chanToolSort(){
  if(!bin) return;
  var runs=chanScope();
  if(runs.length<2){ toast('محتاج اسمين على الأقل'); return; }
  var state={mode:'ar'};
  function calc(){
    var idx=runs.map(function(r,i){ return i; });
    idx.sort(function(a,b){
      var A=runs[a].t.trim(), B=runs[b].t.trim();
      if(state.mode==='num'){
        var na=chanTrailNum(A), nb=chanTrailNum(B);
        if(na!==nb) return na-nb;
      }
      return chanCmp(A,B);
    });
    return idx.map(function(i,k){
      var r=runs[k], nm=runs[i].t.trim(), best=chanBest(nm,r.l);
      return {slot:k,from:i,old:r.t.trim(),name:nm,best:best,on:!!best&&best.text!==r.t.trim()};
    });
  }
  var rows=calc();
  var body=chanScopeNote(runs)+'<div class="callout warn"><b>الترتيب بيغيّر الأسماء في خاناتها بس</b>زي زرار ▲▼: الاسم بيتنقل لمكان اللي قبله أو بعده في الملف، والسجل نفسه (التردد وSID وغيره) مكانه ما بيتغيّرش — لأن حدود السجل لسه مش مفكوكة في العيلة دي. لو الاسم مش داخل في الخانة اللي رايح لها، بيستبعد وبيتعرض عليك.</div>'+
    '<div class="field"><label>الترتيب</label><div class="choices" id="sortMode">'+
      '<button type="button" data-sortmode="ar" class="on">أبجدي عربي</button>'+
      '<button type="button" data-sortmode="num">حسب الرقم في آخر الاسم</button>'+
    '</div></div>'+
    '<div class="ctsum" id="srtSum">—</div><div class="ctlist" id="srtRows"></div>';
  openModal('ترتيب الأسماء',body,'طبّق الترتيب',function(){
    var changed=0,cut=0;
    rows.forEach(function(x){
      if(!x.best||x.best.text===x.old) return;
      if(chanWriteSlot(runs[x.slot].o,runs[x.slot].l,x.best.text,'space')){ changed++; if(x.best.shortened) cut++; }
    });
    if(!changed){ toast('الترتيب زي ما هو'); return false; }
    toast('اتغيّر '+changed+' اسم'+(cut?(' · '+cut+' اسم اتقصّر'):''));
    render();
  });
  function paint(){
    var box=document.getElementById('srtRows'), sum=document.getElementById('srtSum');
    if(!box) return;
    var change=0,cut=0,bad=0;
    rows.forEach(function(x){ if(!x.best) bad++; else if(x.best.text!==x.old){ change++; if(x.best.shortened) cut++; } });
    if(sum) sum.innerHTML='هيتغيّر <b dir="ltr">'+change+'</b> اسم · هيتقصّر <b dir="ltr">'+cut+'</b> · مش داخل <b dir="ltr">'+bad+'</b>';
    box.innerHTML=rows.filter(function(x){ return !x.best||x.best.text!==x.old; }).slice(0,50).map(function(x){
      return '<div class="ctrow'+(x.best?'':' off')+'"><span class="cto">'+esc(x.old)+'</span><span class="cta">←</span><span class="ctn">'+esc(x.best?x.best.text:x.name)+'</span>'+(x.best?'':'<span class="cttag bad">مش داخل</span>')+'</div>';
    }).join('')||'<div class="caption">الترتيب الحالي مطابق للترتيب المطلوب.</div>';
  }
  paint();
  setTimeout(function(){
    var mb=document.getElementById('sortMode');
    if(mb) mb.addEventListener('click',function(e){
      var b=e.target.closest('[data-sortmode]'); if(!b) return;
      state.mode=b.getAttribute('data-sortmode');
      Array.prototype.forEach.call(mb.querySelectorAll('[data-sortmode]'),function(x){ x.classList.toggle('on',x===b); });
      rows=calc(); paint();
    });
  },30);
}
/* ---------- ربط الأزرار ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-ct]'):null;
  if(!b) return;
  var k=b.getAttribute('data-ct');
  if(k==='ar') chanToolAr();
  else if(k==='len') chanToolLen();
  else if(k==='tr') chanToolTr();
  else if(k==='safe') chanToolSafe();
  else if(k==='clean') chanToolClean();
  else if(k==='sort') chanToolSort();
  else if(k==='stats') chanToolStats();
});
/* ============================================================
   قارئ بنية ملف قنوات db15 (صن بلص): أقمار + ترددات + قنوات
   الترويسة 24 بايت: db15 + كلمة 0x153 + ترددات@8 + تلفزيون@12 + راديو@16 + أقمار@20
   بنجرّب أحجام السجلات المعروفة (32/36) وبندوّر على أول جدول قنوات
   بالتحقق من بايت النوع (1 تلفزيون / 2 راديو) — من غير أي تخمين.
   ============================================================ */
function chanU16(b,o){ return (b[o]|(b[o+1]<<8))&0xFFFF; }
function chanU32(b,o){ return (b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0; }
function chanClean(s){
  if(!s) return '';
  s=String(s).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
  return s;
}
function chanDecodeAt(b,o,len){
  var e=b.subarray(o,Math.min(o+len,b.length)), cut=e.length;
  for(var i=0;i<e.length;i++){ if(e[i]===0){ cut=i; break; } }
  e=e.subarray(0,cut);
  if(!e.length) return '';
  try{
    if(bin.enc==='utf-16le'){
      var s='';
      for(var k=0;k+1<e.length;k+=2) s+=String.fromCharCode(e[k]|(e[k+1]<<8));
      return chanClean(s);
    }
    if(bin.enc==='iso-8859-6'){
      var tab=iso6().tab, out='';
      for(var j=0;j<e.length;j++){ var ch=tab?tab[e[j]]:''; out+=ch||' '; }
      return chanClean(out);
    }
    return chanClean(new TextDecoder('utf-8').decode(e));
  }catch(err){ return ''; }
}
/* بيدوّر على (تردد، ترميز) جوه سجل الترددات */
function chanFreqOf(b,o,len){
  /* التردد الحقيقي لازم يكون مع ترميز مدوّر (مضاعف 500) — ده اللي بيمنع
     الأرقام الغلط اللي بتطلع من قراءة غلط لخانة تانية في السجل */
  var best=null;
  for(var k=0;k+4<=len;k++){
    var f=chanU16(b,o+k), sr=chanU16(b,o+k+2);
    if(f<1000||f>13000||sr<1000||sr>45000) continue;
    if(!best) best={freq:f,sr:sr,at:k};
    else if(sr%1000===0&&best.sr%1000!==0) best={freq:f,sr:sr,at:k};
  }
  return best;
}
/* محاذاة أسماء القنوات: بعض ملفات Combo بايت النوع فيها صفر، فالبحث بيقدر
   يبدأ الجدول متأخر شوية. بنستنتج البداية من مسافات الأسماء نفسها (زي ما
   المحرك بيعمل) ونصلّح البداية لو المحاذاة أقوى. */
function chanNameRuns(b){
  var runs=[], i=0, n=b.length;
  function textish(c){ return (c>=0x20&&c<=0x7e)||(c>=0xc1&&c<=0xda)||(c>=0xe0&&c<=0xfa); }
  function arabic(c){ return (c>=0xc1&&c<=0xda)||(c>=0xe0&&c<=0xfa)||c===0xd8||c===0xd9||c===0xda; }
  while(i<n-6){
    var j=i, chars=0, ar=false;
    while(j<n && textish(b[j])){ if(arabic(b[j])) ar=true; chars++; j++; }
    if(chars>=6 && ar){ runs.push(i); i=j; } else i++;
  }
  return runs;
}
function chanNameAlign(b, best){
  var near=(best && best.st!==undefined)?best.st:null;
  var runs=chanNameRuns(b);
  if(runs.length<50) return null;
  var gaps={}, k;
  for(k=0;k<runs.length-1;k++){ var g=runs[k+1]-runs[k]; gaps[g]=(gaps[g]||0)+1; }
  var bestGap=null, bestCnt=0;
  for(var key in gaps){ if(gaps[key]>bestCnt && +key>=40 && +key<=240){ bestCnt=gaps[key]; bestGap=+key; } }
  if(!bestGap || bestCnt<40) return null;
  var delta=(bin.enc==='utf-8')?2:3;
  var starts={}, bestStart=null, bestScore=0;
  for(k=0;k<runs.length;k++){
    var st=runs[k]-delta;
    if(st<24) continue;
    /* بنصلّح بس قريب من المكان اللي البحث وصله — مش بنقفز لمنطقة تانية خالص */
    if(near!==null && Math.abs(st-near)>2*best.cs) continue;
    if(!(st in starts)){
      var aligned=0;
      for(var q=0;q<runs.length;q++){ if((runs[q]-delta-st)%bestGap===0) aligned++; }
      starts[st]=aligned;
      if(aligned>bestScore){ bestScore=aligned; bestStart=st; }
    }
  }
  if(bestStart===null) return null;
  return {start:bestStart, score:bestScore/runs.length, gap:bestGap};
}
function chanIsSipsata(b){
  /* "0\0IS" + طول الجسم u32 @4 + توقيع "SIPSATA\0" @14 */
  if(b.length<64) return false;
  if(!(b[0]===0x30&&b[1]===0x00&&b[2]===0x49&&b[3]===0x53)) return false;
  for(var i=0;i<8;i++){ if(b[14+i]!=='SIPSATA\u0000'.charCodeAt(i)) return false; }
  return chanU32(b,4)===b.length-32;
}
function chanDb15(){
  if(!bin||!bin.cur) return null;
  if(bin._db15 && bin._db15Len===bin.cur.length) return bin._db15;
  var b=bin.cur, out=null;
  var hdr=0, tps=0, tv=0, radio=0, sats=0;
  if(b.length>128 && b[0]===0x64&&b[1]===0x62&&b[2]===0x31&&b[3]===0x35){
    hdr=24; tps=chanU32(b,8); tv=chanU32(b,12); radio=chanU32(b,16); sats=chanU32(b,20);
  } else if(chanIsSipsata(b)){
    /* GoldenMenu (SIPSATA): ترويسة 32 بايت — أقمار u8 عند 0x17
       والترددات/التلفزيون/الراديو u16 عند 0x18/0x1A/0x1C، والجسم من 32. */
    hdr=32; sats=b[0x17]; tps=chanU16(b,0x18); tv=chanU16(b,0x1A); radio=chanU16(b,0x1C);
  }
  if(hdr){
    var n=tv+radio;
    if(sats>0&&sats<300&&tps>0&&tps<4000&&n>0&&n<20000){
      var cands=[];
      var ssList=[32,36,88], tsList=[32,36,52,34,40,20,16];
      for(var si=0;si<ssList.length;si++)for(var ti=0;ti<tsList.length;ti++){
        var ss=ssList[si], ts=tsList[ti], base=hdr+sats*ss+tps*ts;
        if(base>=b.length) continue;
        for(var cs=40;cs<=240;cs++){
          if(base+n*cs>b.length) break;
          var maxPh=Math.min(cs-1,160);
          for(var ph=0;ph<=maxPh;ph++){
            var st=base+ph; if(st+n*cs>b.length) break;
            var m=Math.min(n,80), ko;
            for(var ki=0;ki<3;ki++){
              ko=(ki===0)?1:(ki===1?0:-1);
              var good=0;
              for(var i=0;i<m;i++){
                var o=st+i*cs;
                if(ko===-1){ if(b[o+2]===2) good++; }
                else if(b[o+ko]===1||b[o+ko]===2) good++;
              }
              var sc=good/m;
              if(sc>=0.95){
                cands.push({sc:sc,ss:ss,ts:ts,cs:cs,st:st,ko:ko,
                            tail:b.length-(st+n*cs)});
              }
            }
          }
        }
      }
      /* الفيصل مش بايت النوع (ملفات Combo بتخليه صفر) — الفيصل إن جدول الترددات
         يتقرا كامل. بنجرّب كل مرشح ونختار الأعلى في مطابقة الترددات. */
      var best=null, bestTp=null;
      var lim=Math.min(cands.length,24);
      for(var c2=0;c2<lim;c2++){
        var cand=cands[c2];
        var tp=chanTpScore(b,tps,cand);
        if(!best||tp.score>bestTp.score+1e-9||
           (Math.abs(tp.score-bestTp.score)<1e-9&&cand.sc>best.sc)||
           (Math.abs(tp.score-bestTp.score)<1e-9&&cand.sc===best.sc&&cand.tail<best.tail)){
          best=cand; bestTp=tp;
        }
      }
      if(best){
        /* تصحيح البداية بمحاذاة الأسماء: بيصلّح ملفات Combo اللي بايت نوعها صفر
           (كانت بتقرا الاسم مقصوص من أوله بحرفين). */
        var al=chanNameAlign(b,best);
        if(al && al.gap===best.cs && al.score>=0.8) best.st=al.start;
        out={tps:tps,tv:tv,radio:radio,sats:sats,n:n,hdr:hdr,satStart:hdr,satSize:best.ss,
             tpStart:hdr+sats*best.ss,tpSize:best.ts,chStart:best.st,chSize:best.cs,
             score:best.sc,kindOff:best.ko,tpScore:bestTp.score,ok:true};
      }
    }
  }
  bin._db15=out; bin._db15Len=b.length;
  return out;
}
/* أعلى مطابقة لجدول الترددات لتخطيط مرشح — بيدعم النمط العادي (16/18) وCombo (20/24) */
function chanTpScore(b,tps,cand){
  /* بيقبل تخطيط خام (ss/ts/st) أو التخطيط الجاهز (satSize/tpSize/chStart) */
  cand={ss:(cand.ss||cand.satSize||32), ts:(cand.ts||cand.tpSize||32),
        st:(cand.st!==undefined?cand.st:cand.chStart)};
  var pairs=[[16,18],[18,20],[14,16],[4,8],[4,6],[8,10],[12,14],[20,22],[10,12],[20,24],[36,40],[24,28],[28,32],[0,2],[2,4],[6,8]];
  var sizes=[cand.ts,32,36,40,52,34,20,16];
  var best={score:0,start:24,ts:cand.ts,fo:16,so:18};
  var bestGap=null;   /* كسر التعادل: نفضّل المحاذاة اللي بتنهي جدول الترددات عند جدول القنوات */
  for(var si=0;si<sizes.length;si++){
    var ts=sizes[si];
    var base=cand.st-tps*ts;
    for(var d=-8;d<=40;d++){
      var start=base+d;
      if(start<24) continue;
      for(var pi=0;pi<pairs.length;pi++){
        var fo=pairs[pi][0], so=pairs[pi][1];
        if(so+2>ts) continue;
        var m=Math.min(tps,120), good=0;
        for(var i=0;i<m;i++){
          var o=start+i*ts;
          if(o+so+2>b.length) break;
          var f=chanU16(b,o+fo), sr=chanU16(b,o+so);
          if(f>=1000&&f<=13000&&sr>=1000&&sr<=45000) good++;
        }
        var sc=good/m;
        var gap=cand.st-(start+tps*ts);
        var better=(sc>best.score+1e-9)||(Math.abs(sc-best.score)<1e-9&&sc>=0.95&&gap>=0&&(bestGap===null||gap<bestGap));
        if(better){ best={score:sc,start:start,ts:ts,fo:fo,so:so}; if(gap>=0) bestGap=gap; }
      }
    }
  }
  return best;
}
function chanSatList(){
  var p=chanDb15(); if(!p) return [];
  var out=[];
  for(var i=0;i<p.sats;i++){
    var o=p.satStart+i*p.satSize;
    var name='';
    var offs=(bin.enc==='utf-8')?[4,5,6,3,0]:[5,4,6,3,0];
    for(var a=0;a<offs.length;a++){
      var cand=chanDecodeAt(bin.cur,o+offs[a],Math.min(24,p.satSize-6));
      var letters=(cand.match(/[\u0600-\u06FFA-Za-z]/g)||[]).length;
      if(letters>=3){
        if(/[\u0600-\u06FF]/.test(cand)) cand=cand.replace(/[0-9A-Za-z]+$/,'').trim();
        name=cand; break;
      }
    }
    var pos=null;
    for(var k=Math.max(0,p.satSize-14);k<p.satSize-2;k++){
      var v=chanU16(bin.cur,o+k);
      if(v>=100&&v<=3600){ pos=v/10; break; }
    }
    out.push({i:i,name:name,pos:pos});
  }
  return out;
}
/* بنحدد إزاحة (التردد، الترميز) مرة واحدة على مستوى الجدول كله:
   بنجرّب الإزاحات المعروفة ونختار اللي بتطلع أرقام معقولة في أغلب السجلات. */
function chanTpLayout(p){
  if(p._tpLayout) return p._tpLayout;
  var t=chanTpScore(bin.cur,p.tps,p);
  var best = (t.score>=0.5)?t:null;
  if(best){ p.tpStart=best.start; p.tpSize=best.ts; }
  p._tpLayout=best;
  return best;
}
function chanTpList(){
  var p=chanDb15(); if(!p) return [];
  var lay=chanTpLayout(p);
  var out=[];
  for(var i=0;i<p.tps;i++){
    var o=p.tpStart+i*p.tpSize;
    var name=chanDecodeAt(bin.cur,o,16);
    var freq=null, sr=null, pol=null;
    if(lay && lay.score>=0.5){
      var so=lay.so||(lay.fo+2);
      var f=chanU16(bin.cur,o+lay.fo), s2=chanU16(bin.cur,o+so);
      if(f>=1000&&f<=13000&&s2>=1000&&s2<=45000){ freq=f; sr=s2; }
      if(so===lay.fo+2){   /* الاستقطاب معروف بس في النمط العادي */
        var pb=bin.cur[o+lay.fo+6];
        if(pb===1||pb===3) pol='H'; else if(pb===0||pb===2) pol='V';
      }
    }
    out.push({i:i,name:name,freq:freq,sr:sr,pol:pol});
  }
  return out;
}
function chanTableStart(){ var p=chanDb15(); return p?p.chStart:-1; }
function chanTypeName(cs){
  /* نوع قاعدة القنوات بيتحدد من حجم السجل — الأنواع المعروفة: 92 نورمال،
     96/100/104 مالتي ستريم V1/V2/V3. 88 عيلة أقدم بنفس الفكرة. */
  var m={88:'عيلة قديمة (سجل 88)',92:'Normal (سجل 92)',96:'Multistream V1 (سجل 96)',100:'Multistream V2 (سجل 100)',104:'Multistream V3 (سجل 104)',
         108:'Combo (سجل 108)',112:'Combo (سجل 112)',148:'Combo (سجل 148)'};
  return m[cs]||('سجل '+cs+' بايت');
}
function chanCount(){ var p=chanDb15(); return p?{tv:p.tv,radio:p.radio,tps:p.tps,sats:p.sats,chSize:p.chSize}:null; }
/* كشف جدول القنوات في العائلات اللي مش db15S (زي HS 1032 وTruman وAstra Ace):
   بنقسّم الأسماء المقروءة لمقاطع متصلة (أي قفزة أكبر من 600 بايت بتبدأ مقطع
   جديد)، والمقطع الكبير المنتظم — 100 اسم أو أكتر وأغلب المسافات فيه على
   مقاس سجل واحد — هو جدول القنوات. الجداول الإدارية (أقمار وترددات
   وتصنيفات) مقاطع صغيرة فبتتستبعد، حتى لو أسماء القنوات كلها إنجليزي
   والفصل بالعربي مش نافع. */
function chanSegList(runs){
  if(!runs||runs.length<100) return null;
  var SEG=600, segs=[], cur=[runs[0]], k, g;
  for(k=1;k<runs.length;k++){
    if(runs[k].o-runs[k-1].o>SEG){ segs.push(cur); cur=[runs[k]]; } else cur.push(runs[k]);
  }
  segs.push(cur);
  var out=[];
  for(var s=0;s<segs.length;s++){
    var seg=segs[s];
    if(seg.length<100) continue;
    var gaps={}, best=0;
    for(k=1;k<seg.length;k++){ g=seg[k].o-seg[k-1].o; if(g>=16&&g<=400){ gaps[g]=(gaps[g]||0)+1; if(gaps[g]>best) best=gaps[g]; } }
    if(best>=(seg.length-1)*0.35) out=out.concat(seg);
  }
  return out.length>=100?out:null;
}

/* ============================================================
   تعديل آمن لأسماء القنوات (التخطيطات الجديدة)
   ------------------------------------------------------------
   قواعد الكتابة، وكلها مقاسة من الملف نفسه مش مفترضة:
   1) مكان الاسم: نفس المكان اللي القارئ بيقرا منه (1 أو 2 أو 3 جوه السجل).
   2) مساحة الاسم: من مكان الاسم لحد أول بايت مش صفر بعد آخر حرف في الاسم.
      البايت اللي بعده حقول تانية للسجل، وعمرنا ما بنكتب فوقها.
   3) بنكتب النص + حشو تطويل لحد طول الاسم القديم + بايت صفر في الآخر،
      وأي بايت بعد كده بيفضل زي ما هو بالظبط.
   4) بعد الكتابة بنعيد قراءة الاسم؛ لو ما اتقراش زي ما اتكتب بنرفض.
   5) حجم الملف ثابت، ولو أي بايت خارج مساحة الاسم اتغيّر بنرفض الخطة كلها.
   ============================================================ */
var CHAN_SAFE_ISO_END=44, CHAN_SAFE_UTF8_END=45;

function chanSafeEncName(e){
  if(e==='iso-8859-6') return 'ISO-8859-6';
  if(e==='utf-8') return 'UTF-8';
  return String(e||'—');
}
/* فك ترميز زي المحرك: بيقف عند أول بايت صفر، وبيحوّل أي بايت تحكّم لمسافة */
function chanSafeDec(bytes, enc){
  var e=bytes, cut=e.length, i;
  for(i=0;i<e.length;i++){ if(e[i]===0){ cut=i; break; } }
  e=e.subarray(0,cut);
  if(!e.length) return '';
  var s='';
  if(enc==='iso-8859-6'){
    var t=iso6().tab;
    for(i=0;i<e.length;i++){
      var ch=t?t[e[i]]:'';
      if(!ch||ch==='\uFFFD') continue;   /* نفس المحرك: البايت غير المعرّف بيتشال */
      s+=ch;
    }
  }else{
    try{ s=new TextDecoder('utf-8').decode(e); }catch(err){ s=''; }
  }
  var out='';
  for(i=0;i<s.length;i++){ out+=(s.charCodeAt(i)<32?' ':s[i]); }
  return out.replace(/\s+/g,' ').trim();
}
/* بايتات النص في الترميز ده، مقطوعة على حدود الحرف، من غير حشو */
function chanSafeTextBytes(text, enc, maxLen){
  var chars=Array.from(String(text)), out=[], i, k;
  if(enc==='iso-8859-6'){
    var rev=iso6().rev;
    for(i=0;i<chars.length;i++){
      var b=rev?rev[chars[i]]:undefined;
      if(b===undefined) continue;
      if(out.length+1>maxLen) break;
      out.push(b);
    }
  }else if(enc==='utf-8'){
    var te=new TextEncoder();
    for(i=0;i<chars.length;i++){
      var e=te.encode(chars[i]);
      if(out.length+e.length>maxLen) break;
      for(k=0;k<e.length;k++) out.push(e[k]);
    }
  }else{
    return null;
  }
  return new Uint8Array(out);
}
function chanSafePadBytes(enc){
  return (enc==='utf-8')?[0xD9,0x80]:[0xE0];   /* تطويل: D9 80 في UTF-8 و E0 في ISO */
}
/* مكان الاسم جوه السجل — نفس منطق المحرك: +3 في نمط Combo، وغير كده
   المكان اللي بيطلع منه أكتر نص مقروء (+2/+3 في ISO، +1/+2 في UTF-8) */
function chanSafeNameOff(b, rec, cs, ko, enc){
  /* قاعدة ثابتة من الملف نفسه (مش تخمين): الاسم بيبدأ بعد علامة 0x02 لو
     موجودة في أول 3 بايت، وفي RedLine بعد علامة أو حرف ASCII لو اللي بعده
     بداية حرف UTF-8. القاعدة دي بتدّي نفس المكان بالظبط سواء بداية الجدول
     اللي القارئ حسبها صح أو اتأخرت بايتين. */
  if(enc==='utf-8'){
    var c2=b[rec+2], c3=b[rec+3];
    if(c2>=0xC0) return 2;
    if(c2>=0x20 && c2<0x7f && c3>=0xC0) return 3;
    return 2;
  }
  if(b[rec+2]===0x02) return 3;
  if(b[rec+1]===0x02) return 2;
  if(b[rec+0]===0x02) return 1;
  return 2;
}
function chanSafeNameOffScore(b, rec, cs, ko, enc){
  if(ko===-1) return 3;
  var deltas=(enc==='utf-8')?[ko+1,ko+2]:[ko+2,ko+1];
  var best=deltas[0], bestScore=-1;
  for(var i=0;i<deltas.length;i++){
    var d=deltas[i];
    if(rec+d+41>b.length) continue;
    var txt=chanSafeDec(b.subarray(rec+d, rec+d+41), enc);
    var score=0;
    for(var k=0;k<txt.length;k++){
      var c=txt[k];
      if((c>='\u0600'&&c<='\u06FF')||/[0-9A-Za-z]/.test(c)) score++;
    }
    if(score>bestScore){ best=d; bestScore=score; }
  }
  return best;
}
/* بداية نص الاسم في السجل: أول مقطع نص عربي جوه السجل (نفس اللي بيظهر
   للفني في القائمة). لو مفيش، بنستخدم مكان الاسم اللي القارئ بيقرا منه.
   الفرق مهم: في سجلات الاسم فيها بيبدأ بقوس أو علامة، لو كتبنا بعد العلامة
   بنقص حرف من الاسم، فبنكتب من نفس المكان اللي النص بيبدأ منه بالظبط. */
function chanSafeRunStart(b, rec, cs){
  var runs=chanNameRuns(b), lo=rec, hi=rec+cs, best=-1;
  for(var i=0;i<runs.length;i++){
    if(runs[i]>=lo && runs[i]<hi){ best=runs[i]; break; }
  }
  return best;
}
/* مساحة الاسم في السجل: البداية، آخر حرف في الاسم الحالي، والنهاية الآمنة */
function chanSafeArea(b, lay, idx){
  if(!lay||typeof lay.start!=='number'||typeof lay.cs!=='number') return null;
  if(idx<0||(typeof lay.n==='number'&&idx>=lay.n)) return null;
  var rec=lay.start+idx*lay.cs, cs=lay.cs;
  if(rec+cs>b.length) return null;
  var ko=(lay.kindOffset===undefined?1:lay.kindOffset);
  var noff=chanSafeNameOff(b, rec, cs, ko, lay.encoding);
  var run=chanSafeRunStart(b, rec, cs);
  if(run>=0 && run!==rec+noff){
    /* النص بيبدأ في مكان والقارئ بيقرا من مكان تاني — السجل ده مش واضح
       بما يكفي للكتابة، فبنرفضه بدل ما نكتب بايت يزحزح الاسم. */
    return {rec:rec, start:rec+noff, off:noff, textEnd:rec+noff, end:rec+noff,
            len:0, cur:chanSafeDec(b.subarray(rec+noff, Math.min(rec+noff+64,b.length)), lay.encoding),
            why:'مكان الاسم في السجل ده مش واضح: النص بيبدأ عند +'+(run-rec)+' والقارئ بيقرا من +'+noff};
  }
  var p=rec+noff, lim=Math.min(rec+cs, b.length);
  var hard=Math.min(lim, rec+(lay.encoding==='utf-8'?CHAN_SAFE_UTF8_END:CHAN_SAFE_ISO_END));
  var j=p;
  while(j<lim && b[j]!==0) j++;
  var textEnd=j, k=j;
  while(k<lim && b[k]===0) k++;
  var end=(k>textEnd && k<=hard)?k:hard;
  if(end<=p) return null;
  return {rec:rec, start:p, off:noff, textEnd:textEnd, end:end, len:end-p,
          cur:chanSafeDec(b.subarray(p, Math.min(p+64, b.length)), lay.encoding)};
}
function chanSafeStrip(s){ return String(s).replace(/[\u0640 ]+$/,''); }
/* للعرض بس: شيل التطويل من أي مكان عشان الاسم يبان زي ما هو */
function chanSafeDisp(s){ return String(s==null?'':s).replace(/\u0640/g,'').replace(/[ \t]+/g,' ').trim(); }
/* كتابة اسم واحد: بترجّع نسخة جديدة من الملف، والأصل ما بيتلمسش */
function chanSafeWriteOne(bytes, lay, idx, name){
  var a=chanSafeArea(bytes, lay, idx);
  if(!a) return {ok:false, err:'السجل ده مش معروف في الملف (رقم القناة أو بنية الملف)'};
  if(a.why) return {ok:false, err:a.why};
  if(a.len<8) return {ok:false, err:'مساحة الاسم في السجل ده صغيرة ('+a.len+' بايت) — مفيش كتابة آمنة'};
  var payload=chanSafeTextBytes(name, lay.encoding, a.len-1);
  if(!payload) return {ok:false, err:'الترميز ده مش مدعوم للكتابة'};
  if(!payload.length) return {ok:false, err:'مفيش حرف من الاسم ده ينفع في ترميز الملف ('+chanSafeEncName(lay.encoding)+')'};
  var origLen=a.textEnd-a.start;
  var target=Math.min(a.len, Math.max(payload.length+1, origLen+1));
  var field=new Uint8Array(target), i, k;
  field.set(payload.subarray(0,Math.min(payload.length,target-1)),0);
  var pad=chanSafePadBytes(lay.encoding);
  i=Math.min(payload.length,target-1);
  while(i+pad.length<=target-1){ for(k=0;k<pad.length;k++) field[i++]=pad[k]; }
  while(i<target-1) field[i++]=0x20;
  field[target-1]=0x00;
  var trial=new Uint8Array(bytes);
  for(k=0;k<target;k++) trial[a.start+k]=field[k];
  /* التحقق: القارئ لازم يقرا الاسم زي ما اتكتب من نفس المكان */
  var got=chanSafeDec(trial.subarray(a.start, a.start+target), lay.encoding);
  var want=chanSafeDec(payload, lay.encoding);
  if(chanSafeStrip(got)!==chanSafeStrip(want)){
    return {ok:false, err:'الكتابة مش آمنة على السجل ده: القارئ بيقرا «'+got+'» مش «'+want+'»'};
  }
  /* تحقق تاني: قارئ الملف نفسه (اللي بيستنتج مكان الاسم من المحتوى) لازم
     يختار نفس المكان بعد الكتابة — لو اختار مكان تاني، السجل ده مش مستقر
     ومفيش كتابة عليه. */
  var so=chanSafeNameOffScore(trial, a.rec, lay.cs, (lay.kindOffset===undefined?1:lay.kindOffset), lay.encoding);
  if(a.rec+so!==a.start){
    return {ok:false, err:'السجل ده مش مستقر: القارئ ممكن يقرا الاسم من +'+so+' مش من +'+a.off+' — مفيش كتابة عليه'};
  }
  return {ok:true, out:trial, start:a.start, len:target, enc:lay.encoding,
          cur:a.cur, name:want, changed:(function(){ var d=0; for(var q=0;q<target;q++){ if(bytes[a.start+q]!==field[q]) d++; } return d; })()};
}
/* خطة التعديل: نسخة جديدة + سطر لكل قناة (اتظبطت ولا اترفضت وليه) */
function chanSafePlan(bytes, lay, edits){
  var rows=[], out=new Uint8Array(bytes), refused=0;
  var keys=Object.keys(edits||{}).map(Number).sort(function(a,b){return a-b;});
  for(var i=0;i<keys.length;i++){
    var idx=keys[i], name=String(edits[idx]);
    var a=chanSafeArea(bytes, lay, idx);
    var prev=a?a.cur:'';
    if(!name.trim()){ rows.push({idx:idx,ok:false,err:'الاسم فاضي',prev:prev,name:name}); refused++; continue; }
    var r=chanSafeWriteOne(out, lay, idx, name);
    if(!r.ok){ rows.push({idx:idx,ok:false,err:r.err,prev:prev,name:name}); refused++; continue; }
    out=r.out;
    rows.push({idx:idx,ok:true,start:r.start,len:r.len,enc:r.enc,prev:prev,
               name:r.name,edited:name,readBack:chanSafeDec(out.subarray(r.start,r.start+r.len),r.enc),
               changed:r.changed,truncated:(chanSafeStrip(r.name)!==chanSafeStrip(name))});
  }
  var chk=chanSafeFinalCheck(bytes, out, lay, rows);
  return {ok:(refused===0&&chk.ok), out:out, rows:rows, refused:refused, check:chk};
}
/* تحقق نهائي على الملف كله: الحجم، الترويسة، وكل بايت اتغيّر لازم يكون
   جوه مساحة اسم اتعدلت — مفيش أي بايت تاني بيتلمس */
function chanSafeFinalCheck(orig, out, lay, rows){
  var res={ok:true, sizeSame:(orig.length===out.length), outside:0, outsideAt:-1,
           headerSame:true, readBackAll:true, edited:0};
  if(!res.sizeSame) return {ok:false, res:res, err:'حجم الملف اتغيّر'};
  var allowed={}, i, k;
  for(i=0;i<rows.length;i++){
    if(!rows[i].ok) continue;
    var a=chanSafeArea(orig, lay, rows[i].idx);
    if(!a) continue;
    for(k=0;k<rows[i].len;k++) allowed[a.start+k]=1;
    if(chanSafeStrip(chanSafeDec(out.subarray(a.start,a.start+rows[i].len), lay.encoding))!==chanSafeStrip(rows[i].name))
      res.readBackAll=false;
  }
  for(k=0;k<orig.length;k++){
    if(orig[k]===out[k]) continue;
    if(!allowed[k]){ res.outside++; if(res.outsideAt<0) res.outsideAt=k; }
  }
  for(k=0;k<lay.start;k++){ if(orig[k]!==out[k]){ res.headerSame=false; break; } }
  res.edited=rows.filter(function(r){return r.ok;}).length;
  if(res.outside>0) return {ok:false, res:res, err:'فيه بايت اتغيّر خارج مساحة الاسم عند 0x'+res.outsideAt.toString(16).toUpperCase()};
  if(!res.headerSame) return {ok:false, res:res, err:'فيه بايت اتغيّر قبل جدول القنوات'};
  if(!res.readBackAll) return {ok:false, res:res, err:'القارئ مش بيقرا الأسماء الجديدة زي ما اتكتبت'};
  return {ok:true, res:res};
}
/* بنية الكتابة من قارئ الويب — الترميز بيتحدد بنفس طريقة المحرك
   (نمط بايتات UTF-8 العربية في أول 40 سجل) */
function chanSafeLayout(b, p){
  if(!p||!p.ok) return null;
  var sample=Math.min(p.n,40), good=0, i, j;
  for(i=0;i<sample;i++){
    var base=p.chStart+i*p.chSize+2, pairs=0;
    for(j=0;j<43;j++){
      var c=b[base+j], d=b[base+j+1];
      if((c===0xD8||c===0xD9||c===0xDA)&&d>=0x80&&d<=0xBF) pairs++;
    }
    if(pairs>=3) good++;
  }
  var enc=(sample&&good>=sample*0.8)?'utf-8':'iso-8859-6';
  return {start:p.chStart, cs:p.chSize, n:p.n,
          kindOffset:(p.kindOff===undefined?1:p.kindOff), encoding:enc};
}

/* ============================================================
   تعديل آمن للأسماء: خانة الاسم بس + معاينة الفرق قبل أي حفظ
   ============================================================ */
function chanSafeIdxOf(lay, off){
  if(!lay||typeof lay.start!=='number'||!lay.cs) return -1;
  var rel=off-lay.start; if(rel<0) return -1;
  var idx=Math.floor(rel/lay.cs), nameOff=rel-idx*lay.cs;
  if(nameOff<1||nameOff>3) return -1;
  return idx;
}
function chanToolSafe(){
  if(!bin) return;
  var all=chanRuns(), runs=chanScope();
  if(!all.length){ toast('مفيش أسماء مقروءة في الملف ده'); return; }
  var lay=chanSafeLayout(bin.cur, chanDb15());
  if(!lay){
    openModal('تعديل آمن للأسماء',
      '<div class="callout warn"><b>الملف ده مفيش عليه كتابة آمنة</b>'+
      'الكتابة الآمنة محتاجة البرنامج يكون عارف بداية جدول القنوات وحجم السجل. '+
      'البرنامج بيقرا أسماء الملف ده، بس جدوله مش منتظم بالشكل اللي يخلي الكتابة مضمونة، فمش هيكتب عليه. '+
      'الشاشة دي بتشتغل على ملفات عيلة db15S والملفات اللي بنيتها زيها.</div>','تمام',function(){ return true; });
    return;
  }
  var rows=[], seen={};
  runs.forEach(function(r){
    var idx=chanSafeIdxOf(lay, r.o);
    if(idx<0||seen[idx]) return;
    seen[idx]=1;
    var cur=String(r.t).trim();
    rows.push({idx:idx, off:r.o, cur:cur, len:r.l, val:cur});
  });
  if(!rows.length){ toast('مفيش أسماء قابلة للتعديل في النطاق ده'); return; }
  var state={q:'',limit:40}, edits={}, plan=null, sha='';
  var body=chanScopeNote(runs)+
    '<div class="callout note"><b>الكتابة في خانة الاسم بس</b>'+
    'بعد كل اسم بتكتبه، البرنامج بيحاول يكتبه في خانته جوه السجل، وبعدين بيقرا الاسم تاني من نفس المكان اللي القارئ بيقرا منه. '+
    'لو القراءة رجعت حاجة تانية، السجل ده بيترفض وما بيتكتبش عليه. حجم الملف ما بيتغيرش، والأصل ما بيتلمسش.</div>'+
    '<div class="caption" id="sfScope">'+rows.length+' اسم من '+runs.length+' في نطاق الجدول القابل للكتابة'+(rows.length<runs.length?(' — الباقي ('+(runs.length-rows.length)+') مش جوه جدول القنوات، فمفيش كتابة آمنة عليه'):'')+'.</div>'+
    '<div class="ctsum" id="sfSum">مفيش تعديل لسه — اكتب اسم جديد في أي خانة تحت.</div>'+
    '<div class="ctsum" id="sfDiff" style="display:none;margin:0 0 8px"></div>'+
    '<div class="binsearch"><input type="text" id="sfQ" placeholder="دوّر على قناة بالاسم"></div>'+
    '<div class="ctlist" id="sfRows"></div>'+
    '<div class="callout warn" style="margin-top:10px"><b>النسخة الجديدة مش متجربة على جهاز</b>'+
    'البرنامج بيضمن إنه ما كتبش برة خانة الاسم وإن الأسماء اتقرت زي ما اتكتبت، لكن مفيش checksum معروف في الصيغة دي، '+
    'فالتجربة على جهاز واحد الأول هي الفيصل. جرّب على رسيفر واحد قبل أي جهاز تاني.</div>';
  openModal('تعديل آمن للأسماء', body, 'نزّل النسخة الجديدة', function(){
    if(!plan||!plan.ok){ toast(plan?'فيه سجلات مرفوضة — شيلها الأول أو صحّح الاسم':'مفيش تعديل لسه'); return false; }
    var d=new Date(), p2=function(x){ return (x<10?'0':'')+x; };
    var stamp=d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'-'+p2(d.getHours())+p2(d.getMinutes());
    var name=bin.name.replace(/\.bin$/i,'')+'_names_'+stamp+'.bin';
    binWrite(plan.out, name);
    toast('اتعملت نسخة جديدة: '+name);
    return true;
  });
  var sumEl=document.getElementById('sfSum'), diffEl=document.getElementById('sfDiff'),
      rowsEl=document.getElementById('sfRows');
  function shownRows(){
    var q=state.q.trim().toLowerCase();
    var f=rows.filter(function(r){ return !q || r.cur.toLowerCase().indexOf(q)>=0 || String(r.idx+1)===q; });
    return {list:f.slice(0,state.limit), total:f.length};
  }
  function tagFor(idx){
    if(!(idx in edits)) return '';
    var rr=plan?plan.rows.filter(function(x){ return x.idx===idx; })[0]:null;
    if(!rr) return '';
    if(rr.ok) return '<span class="cttag">هيتكتب</span>';
    return '<span class="cttag bad">مرفوض</span>';
  }
  function paintRows(){
    var s=shownRows(), h='';
    if(!s.total){ rowsEl.innerHTML='<div class="caption">مفيش اسم مطابق لـ«'+esc(state.q)+'».</div>'; return; }
    s.list.forEach(function(r){
      h+='<div class="ctrow"><span class="cto">'+esc(chanSafeDisp(r.cur))+' <i>('+r.len+' ب)</i></span>'+
         '<input type="text" class="sfin" data-sfi="'+r.idx+'" value="'+esc(r.val)+'" dir="auto" '+
         'style="flex:1 1 40%;min-width:120px;min-height:34px;background:#0b1425;border:1px solid var(--line2);border-radius:8px;padding:4px 8px;font-size:12px;color:#fff" '+
         'aria-label="اسم جديد للقناة '+esc(r.cur)+'">'+
         '<span id="sft'+r.idx+'">'+tagFor(r.idx)+'</span></div>';
    });
    if(s.total>s.list.length)
      h+='<button type="button" class="btn btn-sec sm" id="sfMore" style="margin-top:6px">عرض '+Math.min(40,s.total-s.list.length)+' اسم كمان (فيه '+s.total+')</button>';
    rowsEl.innerHTML=h;
    var mb=document.getElementById('sfMore');
    if(mb) mb.addEventListener('click',function(){ state.limit+=40; paintRows(); });
  }
  function paintDiff(){
    if(!plan||!plan.rows.length){
      diffEl.style.display='none'; diffEl.innerHTML='';
      sumEl.innerHTML='مفيش تعديل لسه — اكتب اسم جديد في أي خانة تحت.';
      return;
    }
    var okN=0, badN=0, bytes=0;
    plan.rows.forEach(function(r){ if(r.ok){ okN++; bytes+=(r.changed||0); } else badN++; });
    var chk=plan.check||{};
    var res=chk.res||{};
    sumEl.innerHTML='هيتكتب <b dir="ltr">'+okN+'</b> اسم · مرفوض <b dir="ltr">'+badN+'</b> · '+
      'بايتات متغيرة <b dir="ltr">'+bytes+'</b> · الحجم '+
      (res.sizeSame===false?'<b>اتغيّر ✖</b>':'زي ما هو ✔')+
      ' · بايت برة خانة الاسم <b dir="ltr">'+(res.outside||0)+'</b>'+
      (chk.ok?' · التحقق النهائي <b>تمام ✔</b>':(chk.err?(' · <b>'+esc(chk.err)+'</b>'):''));
    diffEl.style.display='block';
    diffEl.innerHTML=plan.rows.slice(0,40).map(function(r){
      var tag=r.ok?'<span class="cttag">'+(r.truncated?'اتقص':'هيتكتب')+'</span>':'<span class="cttag bad">مرفوض</span>';
      var note=r.ok?'':('<div class="caption" style="margin:2px 0 0">'+esc(r.err)+'</div>');
      var shownName=r.ok?(r.truncated?(r.readBack||r.name):r.edited):r.edited;
      return '<div class="ctrow"><span class="cto">'+esc(chanSafeDisp(r.prev||'—'))+'</span><span class="cta">←</span>'+
        '<span class="ctn">'+esc(chanSafeDisp(shownName))+' <i dir="ltr">('+chanLen(shownName)+')</i></span>'+tag+note+'</div>';
    }).join('')+(plan.rows.length>40?('<div class="caption">و'+(plan.rows.length-40)+' سجل كمان.</div>'):'');
    if(sha) diffEl.insertAdjacentHTML('beforeend','<div class="caption" style="margin-top:6px">sha256 الجديد: <span dir="ltr" style="display:inline-block;max-width:100%;word-break:break-all;text-align:left">'+esc(sha)+'</span></div>');
  }
  function recompute(){
    edits={};
    rows.forEach(function(r){ var v=String(r.val).trim(); if(v && v!==r.cur) edits[r.idx]=v; });
    var n=Object.keys(edits).length;
    if(!n){ plan=null; sha=''; paintDiff(); paintRows(); return; }
    plan=chanSafePlan(bin.cur, lay, edits);
    sha='';
    paintDiff(); paintRows();
    if(plan.ok && plan.out && typeof binSha==='function'){
      binSha(plan.out).then(function(s){ sha=s||''; paintDiff(); }).catch(function(){});
    }
  }
  paintRows();
  setTimeout(function(){
    var q=document.getElementById('sfQ');
    if(q) q.addEventListener('input',function(){ state.q=q.value; state.limit=40; paintRows(); });
    if(rowsEl) rowsEl.addEventListener('input',function(e){
      var inp=e.target.closest('[data-sfi]'); if(!inp) return;
      var idx=parseInt(inp.getAttribute('data-sfi'),10);
      var rr=rows.filter(function(x){ return x.idx===idx; })[0];
      if(!rr) return;
      rr.val=inp.value;
      recompute();
    });
  },30);
}
