/* v105 الحماية: (1) تفعيل بكود موقّع مربوط بالجهاز، (2) منع تحديد/نسخ النص في الكروت.
   مقفولة افتراضيًا: مفيش حاجة بتشتغل غير لما عمر يفعّل الإعدادات تحت (license / nocopy) ويحط المفتاح العام.
   صدق: ده رادع مش حماية حقيقية. الكود جافاسكريبت على جهاز المستخدم وممكن يتعدّل، والموقع نفسه والبيانات علنية على GitHub Pages.
   مفيش أي بيانات بتخرج من الجهاز، والتحقق كله محلي (WebCrypto). */
(function(){
var CFG=window.AJS_PROTECT_CFG||{
  license:true,           /* true = يطلب كود تفعيل */
  nocopy:false,           /* true = يمنع تحديد ونسخ النص في الكروت */
  pub:{"kty":"EC","crv":"P-256","x":"8qm7WeI9JUbuNGNB3qOioR5D1LycuWqtW5wBavQmwZ0","y":"03LoRRkrOJ9OEIMiPyEhPNPKtdv8bK_E2HY_YEQX0J4"},               /* المفتاح العام (JWK ECDSA P-256) من tools/license-admin.html */
  encdata:true,           /* true = البيانات الحساسة (الكتالوج وروابط الملفات والأقسام) متشفرة في enc/ وبتتفك بالكود. مش بتتفعّل غير بعد tools/enable_encdata.py */
  encBase:'enc/',
  revokedUrl:'revoked.json' 
/* قائمة الإلغاء الموقّعة (علنية: أرقام أكواد عشوائية بس). في الـAPK المضموم: رابط الموقع الكامل */
};
/* معاينة: ?protect=preview بيشغّل البوابة والتشفير في التبويب ده بس (بيضيف قيود، مبيفتحش حاجة). الإعدادات الافتراضية فوق مش بتتغير. */
try{ if(/[?&]protect=preview(&|$)/.test(location.search)){ CFG=Object.assign({},CFG,{license:true,encdata:true,encBase:'enc/'}); } }catch(e){}
var KEY_ID='ajs_dev_id', KEY_CODE='ajs_lic_code', KEY_REV='ajs_rev_list', KEY_SEEN='ajs_lic_seen';
/* v154: قسم الإدارة بقى بره البرنامج — تنظيف أي مفتاح خاص اتحفظ في متصفح التطبيق. */
try{ localStorage.removeItem('ajs_admin_key'); localStorage.removeItem('ajs_admin_pin'); localStorage.removeItem('ajs_admin_log'); }catch(e){}
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){} return null; }
function rnd(){ var a=new Uint8Array(10); (self.crypto||{}).getRandomValues(a); var s=''; var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; for(var i=0;i<a.length;i++) s+=A[a[i]%32]; return s.slice(0,4)+'-'+s.slice(4,8)+'-'+s.slice(8,10)+rnd2(); }
function rnd2(){ var a=new Uint8Array(2),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; crypto.getRandomValues(a); return A[a[0]%32]+A[a[1]%32]; }
function devId(){
  try{ if(self.AJSNative&&AJSNative.deviceId){ var n=String(AJSNative.deviceId()||''); if(n) return n; } }catch(e){}
  var id=ls(KEY_ID)||getCk(KEY_ID); if(!id){ id=rnd(); }
  if(ls(KEY_ID)!==id) ls(KEY_ID,id); setCk(KEY_ID,id); idbSet(KEY_ID,id); return id;
}
/* نسخ احتياطية لرقم الجهاز (localStorage + cookie + IndexedDB) عشان لو واحدة اتمسحت لوحدها يرجع من التانية. «مسح بيانات الموقع» بيمسح التلاتة مع بعض، فده بيصعّب بس مش بيمنع. */
function getCk(k){ try{ var m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)')); return m?decodeURIComponent(m[1]):''; }catch(e){ return ''; } }
function setCk(k,v){ try{ document.cookie=k+'='+encodeURIComponent(v)+';max-age=63072000;path=/;SameSite=Lax'; }catch(e){} }
function idbOpen(){ return new Promise(function(res,rej){ try{ var q=indexedDB.open('ajs_p',1); q.onupgradeneeded=function(){ q.result.createObjectStore('k'); }; q.onsuccess=function(){ res(q.result); }; q.onerror=function(){ rej(q.error); }; }catch(e){ rej(e); } }); }
function idbSet(k,v){ return idbOpen().then(function(db){ db.transaction('k','readwrite').objectStore('k').put(v,k); }).catch(function(){}); }
function idbGet(k){ return idbOpen().then(function(db){ return new Promise(function(res){ var r=db.transaction('k').objectStore('k').get(k); r.onsuccess=function(){ res(r.result||''); }; r.onerror=function(){ res(''); }; }); }).catch(function(){ return ''; }); }
/* قبل البوابة: لو الرقم مش في localStorage ولا cookie بنجيبه من IndexedDB */
function restoreDev(){
  try{ if(self.AJSNative&&AJSNative.deviceId&&AJSNative.deviceId()) return Promise.resolve(); }catch(e){}
  if(ls(KEY_ID)||getCk(KEY_ID)) return Promise.resolve();
  return Promise.race([idbGet(KEY_ID),new Promise(function(r){ setTimeout(function(){ r(''); },1500); })]).then(function(v){ if(v){ ls(KEY_ID,v); setCk(KEY_ID,v); } });
}
function b64u(s){ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; var b=atob(s),a=new Uint8Array(b.length); for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }

/* بيانات متشفرة: لو اتفكت في الجلسة دي (sessionStorage) بنحمّلها هنا قبل باقي السكريبتات. */
var ENC_NAMES=['catalog','sections','catalog-hosted'], KEY_PLAIN='ajs_plain'+(self.AJS_BUILD||''); /* مفتاح الكاش مربوط بالبنية: أي تحديث بيفتح البيانات الجديدة فورًا */
var plainLoaded=false;
if(CFG.encdata){ try{ var _P=sessionStorage.getItem(KEY_PLAIN); if(_P){ var _o=JSON.parse(_P); ENC_NAMES.forEach(function(n){ (0,eval)(_o[n]); }); plainLoaded=true; } }catch(e){ plainLoaded=false; } }
function decName(name,K,txt){
  var m=String(txt).trim().split('.'); if(m.length!==3||m[0]!=='AJS1') return Promise.reject(new Error('bad'));
  var raw=b64u(m[2]), iv=raw.slice(0,12), ct=raw.slice(12);
  return crypto.subtle.importKey('raw',K,'AES-GCM',false,['decrypt']).then(function(k){ return crypto.subtle.decrypt({name:'AES-GCM',iv:iv,additionalData:new TextEncoder().encode(name)},k,ct); }).then(function(b){ return new TextDecoder().decode(b); });
}
function unlockData(info){
  if(!CFG.encdata||plainLoaded) return Promise.resolve(false);
  if(!info||!info.k) return Promise.reject(new Error('كود قديم من غير مفتاح بيانات'));
  var K=b64u(info.k), out={};
  return ENC_NAMES.reduce(function(p,n){ return p.then(function(){ return fetch(CFG.encBase+n+'.enc',{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('enc '+r.status); return r.text(); }).then(function(t){ return decName(n,K,t); }).then(function(x){ out[n]=x; }); }); },Promise.resolve())
   .then(function(){ try{ sessionStorage.setItem(KEY_PLAIN,JSON.stringify(out)); }catch(e){ throw new Error('التخزين المؤقت ممتلي'); } return true; });
}
function busy(msg){
  var d=document.getElementById('licbusy'); if(!d){ d=document.createElement('div'); d.id='licbusy'; d.setAttribute('dir','rtl'); d.style.cssText='position:fixed;inset:0;z-index:99998;background:#0b1226;color:#e7edfa;display:flex;align-items:center;justify-content:center;font-family:Tajawal,sans-serif;font-size:16px;padding:20px;text-align:center'; document.body.appendChild(d); }
  d.textContent=msg;
}
function afterUnlock(info){
  if(!CFG.encdata||plainLoaded) return Promise.resolve();
  busy('جاري فتح البيانات…');
  return unlockData(info).then(function(){ location.reload(); return new Promise(function(){}); })
   .catch(function(e){ var b=document.getElementById('licbusy'); if(b) b.textContent='مقدرناش نفتح البيانات: '+((e&&e.name==='OperationError')?'الكود مش مطابق لنسخة البيانات الحالية':(e&&e.message||'خطأ'))+' (اتأكد من النت وجرب تاني)'; return new Promise(function(){}); });
}
/* قائمة الإلغاء: {p:b64u({"n":رقم متزايد,"ids":[...]}), s:b64u(توقيع)} موقّعة بنفس المفتاح الخاص. بنقبلها بس لو التوقيع سليم والرقم n مش أقل من اللي عندنا. */
function readRev(){ try{ return JSON.parse(ls(KEY_REV)||'null'); }catch(e){ return null; } }
function checkRevFile(f){
  if(!CFG.pub||!f||!f.p||!f.s) return Promise.resolve(null);
  var pay,sig; try{ pay=b64u(f.p); sig=b64u(f.s); }catch(e){ return Promise.resolve(null); }
  return crypto.subtle.importKey('jwk',CFG.pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
   .then(function(k){ return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,pay); })
   .then(function(ok){ if(!ok) return null; var o=JSON.parse(new TextDecoder().decode(pay)); if(typeof o.n!=='number'||!Array.isArray(o.ids)) return null; return o; })
   .catch(function(){ return null; });
}
/* بيجيب القائمة لو فيه نت. لو فشل أو التوقيع غلط أو n أقدم: بيفضل على المخزّن. بيرجّع الأحدث المقبولة (أو null). */
function refreshRev(){
  var cur=readRev(); var curN=cur?cur.n:-1;
  var url=CFG.revokedUrl+(CFG.revokedUrl.indexOf('?')<0?'?':'&')+'t='+Date.now();
  return fetch(url,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
   .then(function(f){ return checkRevFile(f).then(function(o){ if(o&&o.n>=curN){ ls(KEY_REV,JSON.stringify({n:o.n,ids:o.ids})); return o; } return cur; }); })
   .catch(function(){ return cur; });
}
function isRevoked(info,list){ return !!(info&&info.i&&list&&list.ids&&list.ids.indexOf(info.i)>=0); }
/* وقت الجهاز مع حماية من رجوع الساعة: بنخزّن أكبر وقت اتشاف. لو الساعة رجعت أكتر من يوم بنقارن بهيدر Date من موقعنا نفسه. لو مفيش نت: null (بيقفل). رادع مش حماية كاملة. */
var DAY=86400000;
function nowMs(){
  var n=Date.now(), seen=parseInt(ls(KEY_SEEN)||'0',10)||0;
  if(!seen||n>=seen-DAY){ if(n>seen) ls(KEY_SEEN,String(n)); return Promise.resolve(n); }
  return fetch(location.pathname+(location.pathname.indexOf('?')<0?'?':'&')+'_t='+n,{method:'HEAD',cache:'no-store'}).then(function(r){ var d=r.headers.get('Date'); var t=d?new Date(d).getTime():NaN; if(!(t>0)) return null; if(t>seen) ls(KEY_SEEN,String(t)); return t; }).catch(function(){ return null; });
}
function fmtD(x){ var d=new Date(x); if(isNaN(d)) return '—'; return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }
function peek(code){ try{ var p=String(code||'').split('.'); return JSON.parse(new TextDecoder().decode(b64u(p[0]))); }catch(e){ return null; } }
function dTxt(n){ return n===1?'يوم':n===2?'يومين':(n>=3&&n<=10)?n+' أيام':n+' يوم'; }
function daysLeft(e,now){ return Math.ceil((new Date(e).getTime()-now)/DAY); }
/* سطر «حول البرنامج»: بيقرا بيانات الكود المحفوظ (للعرض بس، التحقق الفعلي في verify) */
function aboutHtml(){
  if(!CFG.license) return '';
  var info=peek(ls(KEY_CODE)); if(!info) return '';
  var from=info.t?fmtD(info.t):'—', line;
  if(info.e){ var dl=daysLeft(info.e,Date.now()); line='التطبيق مفعّل من تاريخ <span style="font-weight:800">'+from+'</span> إلى تاريخ <span style="font-weight:800">'+fmtD(info.e)+'</span>'+(dl>=0?' <span style="opacity:.7">(باقي '+dTxt(dl)+')</span>':''); }
  else line='التطبيق مفعّل من تاريخ <span style="font-weight:800">'+from+'</span> (اشتراك مفتوح من غير تاريخ انتهاء)';
  return '<div class="callout note"><b>حالة التفعيل</b>'+line+'</div>';
}
/* تنبيه هادي في آخر 7 أيام، بيتقفل ويرجع تاني تاني يوم */
function warnBar(info,now){
  if(!info||!info.e) return; var dl=daysLeft(info.e,now); if(dl<0||dl>7) return;
  var day=new Date(now).toDateString(); if(ls('ajs_lic_warn')===day) return;
  var b=document.createElement('div'); b.id='licwarn'; b.setAttribute('dir','rtl');
  b.style.cssText='position:fixed;left:12px;right:12px;bottom:14px;z-index:9000;max-width:420px;margin:0 auto;background:#1b2440;color:#e7edfa;border:1px solid #3a4a7c;border-radius:14px;padding:10px 14px;font:13.5px/1.6 Tajawal,sans-serif;display:flex;align-items:center;gap:10px;box-shadow:0 6px 22px rgba(0,0,0,.35)';
  b.innerHTML='<span style="flex:1">اشتراكك ينتهي '+(dl<=0?'النهارده':'بعد '+dTxt(dl))+' ('+fmtD(info.e)+'). كلّم عمر للتجديد.</span><button type="button" aria-label="إغلاق" style="background:none;border:0;color:#8b98b8;font-size:20px;line-height:1">×</button>';
  b.querySelector('button').onclick=function(){ ls('ajs_lic_warn',day); b.remove(); };
  document.body.appendChild(b);
}
function verify(code){
  code=String(code||'').replace(/[^A-Za-z0-9_.\-]/g,'');  /* بيشيل المسافات وعلامات الاتجاه الخفية وأي حروف مش من الكود */
  var p=code.split('.'); if(p.length!==2||p[1].length<80) return Promise.resolve({ok:false,why:'الكود ناقص: انسخه كله من أول حرف لآخر حرف (آخره بعد النقطة حوالي 86 حرف)'});
  var payload,sig; try{ payload=b64u(p[0]); sig=b64u(p[1]); }catch(e){ return Promise.resolve({ok:false,why:'شكل الكود غلط'}); }
  var info; try{ info=JSON.parse(new TextDecoder().decode(payload)); }catch(e){ return Promise.resolve({ok:false,why:'شكل الكود غلط'}); }
  if(!CFG.pub) return Promise.resolve({ok:false,why:'مفيش مفتاح عام متسجل في التطبيق'});
  return crypto.subtle.importKey('jwk',CFG.pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
   .then(function(k){ return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,payload); })
   .then(function(ok){
     if(!ok) return {ok:false,why:'الكود مش صحيح'};
     if(info.d!==devId()) return {ok:false,why:'الكود ده لجهاز تاني'};
     if(isRevoked(info,readRev())) return {ok:false,revoked:true,why:'الكود ده اتلغى'};
     if(!info.e) return {ok:true,info:info};
     return nowMs().then(function(now){
       if(now===null) return {ok:false,clock:true,info:info,why:'ساعة الموبايل متأخرة عن الوقت الحقيقي. اضبط الساعة أو افتح النت وجرّب تاني.'};
       if(now>new Date(info.e).getTime()) return {ok:false,expired:true,info:info,why:'انتهى الاشتراك يوم '+fmtD(info.e)+'. اطلب كود تجديد.'};
       return {ok:true,info:info,now:now};
     });
   }).catch(function(){ return {ok:false,why:'التحقق مش شغال على المتصفح ده'}; });
}
self.AJS_LICENSE={devId:devId,verify:verify,refreshRev:refreshRev,aboutHtml:aboutHtml,
 cur:function(){ return peek(ls(KEY_CODE)); },
 apply:function(code){ code=String(code||'').replace(/[^A-Za-z0-9_.\-]/g,''); return refreshRev().then(function(){ return verify(code); }).then(function(r){ if(r.ok){ ls(KEY_CODE,code); try{ sessionStorage.removeItem(KEY_PLAIN); }catch(e){} } return r; }); }};

/* منع التحديد والنسخ في الكروت (الحقول وخانات الإدخال مستثناة) */
function nocopy(){
  var st=document.createElement('style');
  st.textContent='.card,.card *,.fcard,.fcard *,.bub,.bub *,[class*="card"]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select,[contenteditable],.allowsel,.allowsel *{-webkit-user-select:text;user-select:text}';
  document.head.appendChild(st);
  function inCard(t){ if(!t||!t.closest) return false; if(t.closest('input,textarea,select,[contenteditable],.allowsel')) return false; return !!t.closest('.card,.fcard,.bub,[class*="card"]'); }
  ['copy','cut','dragstart','selectstart','contextmenu'].forEach(function(ev){
    document.addEventListener(ev,function(e){ var t=e.target; if(t&&t.nodeType===3) t=t.parentElement; if(inCard(t)) e.preventDefault(); },true);
  });
}

/* بوابة التفعيل */
function gate(why){
  var d=document.createElement('div'); d.id='licgate'; d.setAttribute('dir','rtl');
  d.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b1226;color:#e7edfa;display:flex;align-items:center;justify-content:center;padding:18px;font-family:Tajawal,sans-serif';
  d.innerHTML='<div style="max-width:420px;width:100%;background:#131c36;border:1px solid #26335c;border-radius:18px;padding:20px;text-align:center">'+
   '<svg id="liclock" width="44" height="44" viewBox="0 0 24 24" fill="#14b8a6"><path d="M12 2a5 5 0 00-5 5v3H6a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2v-8a2 2 0 00-2-2h-1V7a5 5 0 00-5-5zm-3 8V7a3 3 0 016 0v3z"/></svg><h2 style="margin:6px 0">'+(why&&why.expired?'انتهى اشتراكك':'تفعيل فني برو')+'</h2>'+
   '<p style="font-size:14px;line-height:1.7;color:#b9c4de">'+(why&&why.expired?'انتهى اشتراك الجهاز ده يوم '+fmtD(why.info.e)+'. ابعت «رقم الجهاز» لعمر وهيبعتلك كود التجديد.':'ابعت «رقم الجهاز» لعمر وهيبعتلك كود التفعيل.')+'</p>'+
   '<div style="margin:10px 0;font-size:12px;color:#8b98b8">رقم الجهاز</div>'+
   '<div id="licdev" dir="ltr" style="font-size:20px;font-weight:800;letter-spacing:1px;background:#0b1226;border:1px dashed #3a4a7c;border-radius:10px;padding:10px;user-select:all;-webkit-user-select:all"></div>'+
   '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button type="button" id="licsend" style="background:#1b2a52;color:#e7edfa;border:1px solid #3a4a7c;border-radius:10px;padding:8px 14px;font-size:13px;font-family:inherit">إرسال الرقم لعمر</button><button type="button" id="liccopy" style="background:none;color:#b9c4de;border:1px solid #3a4a7c;border-radius:10px;padding:8px 14px;font-size:13px;font-family:inherit">نسخ الرقم</button></div>'+
   '<p style="font-size:12px;color:#8b98b8;margin:8px 0 0;line-height:1.6">عايز تجربة أسبوع؟ ابعت الرقم لعمر وهيبعتلك كود تجربة.</p>'+
   '<textarea id="liccode" rows="3" dir="ltr" placeholder="الصق كود التفعيل أو التجديد هنا" style="width:100%;margin-top:12px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:10px;font-size:13px;box-sizing:border-box"></textarea>'+
   '<div id="licmsg" style="min-height:22px;margin:6px 0;font-size:13px;color:#fca5a5">'+(why&&why.clock?why.why:'')+'</div>'+
   '<button id="licgo" style="background:#14b8a6;color:#04201c;border:0;border-radius:12px;padding:11px 26px;font-size:15px;font-weight:800;font-family:inherit">فعّل</button>'+
   '<p style="font-size:11.5px;color:#8b98b8;margin-top:12px;line-height:1.6">التحقق بيتم على الجهاز نفسه ومفيش حاجة بتتبعت لأي حد.</p></div>';
  document.body.appendChild(d);
  d.querySelector('#licdev').textContent=devId();
  var cp=function(t){ try{ navigator.clipboard.writeText(t).then(function(){ d.querySelector('#licmsg').style.color='#86efac'; d.querySelector('#licmsg').textContent='اتنسخ الرقم'; },function(){ d.querySelector('#licmsg').textContent='انسخ الرقم بإيدك (دوس عليه)'; }); }catch(e){ d.querySelector('#licmsg').textContent='انسخ الرقم بإيدك (دوس عليه)'; } };
  d.querySelector('#liccopy').onclick=function(){ cp(devId()); };
  d.querySelector('#licsend').onclick=function(){ var t='رقم جهازي في فني برو: '+devId()+(why&&why.expired?' — الاشتراك انتهى وعايز كود تجديد':' — عايز كود تفعيل'); window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank'); };
  d.querySelector('#licgo').onclick=function(){
    var c=d.querySelector('#liccode').value;
    refreshRev().then(function(){ return verify(c); }).then(function(r){ if(r.ok){ ls(KEY_CODE,c.replace(/[^A-Za-z0-9_.\-]/g,'')); d.remove(); afterUnlock(r.info); if(r.now) warnBar(r.info,r.now); } else d.querySelector('#licmsg').textContent=r.why; });
  };
}
function boot(){
  if(CFG.nocopy) nocopy();
  if(CFG.license){
    var saved=ls(KEY_CODE);
    if(saved){ verify(saved).then(function(r){ if(!r.ok){ gate(r); return; } warnBar(r.info,r.now||Date.now()); if(CFG.encdata&&!plainLoaded){ afterUnlock(r.info); return; } refreshRev().then(function(){ return verify(saved); }).then(function(r2){ if(!r2.ok){ if(r2.revoked){ ls(KEY_CODE,''); try{ sessionStorage.removeItem(KEY_PLAIN); }catch(e){} } gate(r2); } }); }); } else gate();
  }
}
document.addEventListener('visibilitychange',function(){ if(document.visibilityState!=='visible'||!CFG.license||document.getElementById('licgate')) return; var sv=ls(KEY_CODE); if(!sv) return; verify(sv).then(function(r){ if(!r.ok&&!document.getElementById('licgate')) gate(r); }); });
function boot2(){ restoreDev().then(boot,boot); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot2); else boot2();
})();
