/* معرفة معالج الرسيفر من ملف سوفت/دامب — بتشتغل على الملف جوه جهازك بس، مفيش أي رفع.
   القاعدة: نقول «متأكد» بس لو لقينا بصمة البوت لودر نفسها. غير كده «غالبًا» أو «مش متأكد». */
(function(root){
'use strict';
function findAscii(u8,str,from,to){
  var n=str.length; to=Math.min(to||u8.length,u8.length)-n;
  for(var i=from||0;i<=to;i++){
    var j=0; while(j<n && u8[i+j]===str.charCodeAt(j)) j++;
    if(j===n) return i;
  }
  return -1;
}
function asciiRuns(u8,from,to,minLen){
  var out=[],cur='',i; to=Math.min(to,u8.length);
  for(i=from;i<to;i++){
    var c=u8[i];
    if(c>=32&&c<=126){ cur+=String.fromCharCode(c); }
    else { if(cur.length>=minLen) out.push(cur); cur=''; }
  }
  if(cur.length>=minLen) out.push(cur);
  return out;
}
function flashGuess(n){
  var MB=1048576, t={1:['8 ميجابت','25Q80'],2:['16 ميجابت','25Q16'],4:['32 ميجابت','25Q32'],8:['64 ميجابت','25Q64'],16:['128 ميجابت','25Q128']};
  var mb=n/MB;
  if(mb>=1 && mb===Math.floor(mb) && t[mb]) return {size:n,text:'فلاشة SPI '+t[mb][0]+' ('+mb+' ميجابايت) — غالبًا من نوع '+t[mb][1]+' (GD/EN/W/MX). الموديل بالظبط بيتقري من الفلاشة نفسها مش من الملف.',std:true};
  return {size:n,text:'حجم الملف '+n.toLocaleString('en-US')+' بايت مش حجم فلاشة قياسي — غالبًا فيه غلاف أو الملف ناقص.',std:false};
}
function nearly(u8,v){ var c=0,i; for(i=0;i<u8.length;i+=Math.max(1,(u8.length/4096)|0)) if(u8[i]===v) c++; return c/ Math.ceil(u8.length/Math.max(1,(u8.length/4096)|0)); }
function detect(u8){
  var r={type:'',typeSrc:'',family:null,famAr:'مش متأكد',chip:'',conf:'مش متأكد',confKey:'none',evidence:[],notes:[],flash:flashGuess(u8.length)};
  if(u8.length<4096){ r.notes.push('الملف صغير جدًا ومش سوفت أو دامب كامل.'); return r; }
  if(nearly(u8,0xFF)>0.995||nearly(u8,0)>0.995){ r.notes.push('الملف فاضي (كله FF أو صفر).'); return r; }
  if(u8[0]===0x50&&u8[1]===0x4B&&u8[2]===3&&u8[3]===4){ r.notes.push('الملف مضغوط (ZIP). فك الضغط واختار الملف اللي جوه.'); return r; }
  if(u8[0]===0x52&&u8[1]===0x61&&u8[2]===0x72&&u8[3]===0x21){ r.notes.push('الملف مضغوط (RAR). فك الضغط واختار الملف اللي جوه.'); return r; }
  /* --- Sunplus: MIPS boot b5 6f 00 24 + zeroBoot / SPI SCS --- */
  var sp=-1,i;
  for(i=0;i<=0x100&&i+8<=u8.length;i++){ if(u8[i]===0xB5&&u8[i+1]===0x6F&&u8[i+2]===0x00&&u8[i+3]===0x24&&u8[i+4]===0x19&&u8[i+5]===0x08&&u8[i+6]===0x1A&&u8[i+7]===0x3C){ sp=i; break; } }
  var zb=findAscii(u8,'zeroBoot',0,0x40000), scs=findAscii(u8,'SPI SCS flow',0,0x40000), zbt=findAscii(u8,'zboot',0,0x40000), bfs=findAscii(u8,'Boot form SPI',0,0x40000);
  if(sp>=0 && (zb>=0||scs>=0||zbt>=0||bfs>=0)){
    r.family='sunplus'; r.famAr='صن بلص (Sunplus)'; r.conf='متأكد'; r.confKey='sure';
    r.evidence.push('بوت لودر MIPS بتاع صن بلص عند البايت '+sp+'، ونصوص البوت (zeroBoot / SPI SCS flow).');
    var runs=asciiRuns(u8,0,0x40000,8).filter(function(s){ return /zeroBoot/.test(s); });
    if(runs.length) r.evidence.push('نص البوت: «'+runs[0].slice(0,40)+'»');
    r.chip='عائلة 1506 / 1507 / 2507';
    var ost=findAscii(u8,'OSTINFO',0,64), tp='', src='';
    if(sp>0) r.notes.push('الملف ليه غلاف '+sp+' بايت قبل بداية الفلاشة (غلاف من أداة).');
    if(ost>=0){ var nm=asciiRuns(u8,0,64,6).filter(function(s){return /OST\d{4}/.test(s);})[0]; if(nm){ tp=/OST(\d{4}[A-Z]{0,2})/.exec(nm)[1]; src='مكتوب في غلاف OSTINFO'; } }
    if(!tp){ var all=asciiRuns(u8,0,Math.min(u8.length,0x1000000),6); for(i=0;i<all.length&&!tp;i++){ var ms=/sphe(1[05]\d{2}[a-z]{0,2})/i.exec(all[i]); if(ms){ tp=ms[1].toUpperCase(); src='مكتوب كنص (SPHE) جوه الملف'; } } }
    if(tp){ r.type=tp; r.typeSrc=src; r.evidence.push('النوع الدقيق '+tp+' '+src+'.'); }
    var bf=runs.length&&/for\s+(\d{4}\w?)/.exec(runs[0]);
    if(bf) r.notes.push('نص البوت مكتوب لـ '+bf[1]+'؛ ده كود البوت ممكن يكون مشترك بين أنواع، مش دليل على نوع جهازك.');
    if(!r.type) r.notes.push('النوع الدقيق (1506TV / HV / G / C / F / LV…) مش مكتوب في الملف ده، فمش هخمّن. بيتحدد من البوردة وكتابة الرقاقة. اتأكد قبل الفلاش.');
    return r;
  }
  /* --- ALi: NCRC + bootloader --- */
  var nc=findAscii(u8,'NCRCbootloader',0,0x100);
  var m3={}, runs3=asciiRuns(u8,0,Math.min(u8.length,0x400000),5);
  for(i=0;i<runs3.length;i++){ var mm2=runs3[i].match(/M3\d{3}[A-Z]?/g); if(mm2) mm2.forEach(function(x){ m3[x]=1; }); }
  var m3k=Object.keys(m3);
  if(nc>=0){
    r.family='ali'; r.famAr='علي (ALi) — بنية M3xxx';
    var first=((u8[0]<<24)|(u8[1]<<16)|(u8[2]<<8)|u8[3])>>>0;
    if(first===0x23010010){ r.conf='متأكد'; r.confKey='sure'; r.evidence.push('بوت لودر ALi (NCRCbootloader) عند 0x0C وهيدر 23 01 00 10.'); }
    else { r.conf='غالبًا'; r.confKey='likely'; r.evidence.push('بوت لودر بصيغة ALi (NCRCbootloader) بس الهيدر ('+first.toString(16).toUpperCase().padStart(8,'0')+') مش اللي اتجرب عليه.'); r.notes.push('نفس بنية البوت اللي في أجهزة ALi. لو الاسم بيقول مونتاج أو شريحة تانية، راجع الشريحة على البوردة.'); }
    if(m3k.length){ r.type=m3k.join(' / '); r.typeSrc='اسم الشريحة مكتوب في الملف'; r.chip=m3k.join(' / '); r.evidence.push('اسم الشريحة جوه الملف: '+m3k.join(', ')); if(m3k.length>1) r.notes.push('لقيت أكتر من اسم شريحة في نصوص الملف؛ على الأرجح واحد منهم بس هو شريحتك.'); }
    else { r.chip='M3xxx (الرقم مش مكتوب في الملف)'; r.notes.push('رقم الشريحة (3510/3601/3602…) مش مكتوب في الملف ده. اقرأه من الرقاقة.'); }
    return r;
  }
  var ncrc=[],p=-1;
  while(ncrc.length<50 && (p=findAscii(u8,'NCRC',p+1,u8.length))>=0) ncrc.push(p);
  var blk=ncrc.filter(function(o){ if((o&0xFFF)!==0xC) return false; var k=o+4,c=0; while(k<u8.length&&c<24&&u8[k]>=32&&u8[k]<=126){k++;c++;} return c>=4; });
  if(blk.length>=1){
    r.family='ali'; r.famAr='علي (ALi) — غالبًا'; r.conf='غالبًا'; r.confKey='likely';
    r.evidence.push('لقيت '+blk.length+' بلوك بعلامة NCRC واسم (زي defaultdb) على حدود صحيحة، بس بدون بوت لودر (الجزء الأول من الفلاشة فاضي أو ناقص).');
    r.chip=m3k.length?m3k.join(' / '):'M3xxx (الرقم مش مكتوب)';
    r.notes.push('الملف جزء من فلاشة (من غير البوت). ممكن مايكفيش لوحده للفلاش.');
    return r;
  }
  if(u8[0]===0x53&&u8[1]===0x54&&u8[2]===0x42&&u8[3]===0x31){
    r.evidence.push('الملف بيبدأ بعلامة STB1 وباقيه مشفّر أو مضغوط.');
    r.notes.push('مش قادر أعرف المعالج من حاوية STB1. ده مش معناه إنها مش سليمة. جرّب الدامب الأصلي من الفلاشة.');
    return r;
  }
  r.notes.push('مفيش بصمة بوت لودر أعرفها (صن بلص أو ALi). المعالج مش متأكد منه، ومش هخمّن. جي اكس ومونتاج وغيرهم لسه ما اتضافوش للفاحص.');
  return r;
}
root.rxDetect=detect;
if(typeof module!=='undefined'&&module.exports) module.exports=detect;
})(typeof self!=='undefined'?self:this);
