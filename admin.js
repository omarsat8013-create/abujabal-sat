/* قسم إدارة الأكواد — لصاحب البرنامج بس.
   المدخل مخفي: ٥ ضغطات سريعة على رقم النسخة في الهيدر، أو ٥ ضغطات على قفل شاشة التفعيل.
   مقفول لحد ما يلصق المفتاح الخاص مرة واحدة. المفتاح بيتحفظ في متصفح الجهاز ده بس (localStorage)،
   ومفيش أي نسخة منه في الكود ولا في الريبو ولا بيتبعت لأي سيرفر.
   الشاشة دي مش متأثرة بحماية البيانات: بتفتح حتى لو البرنامج نفسه لسه متفعّلش. */
(function(){
var K_KEY='ajs_admin_key', K_LOG='ajs_admin_log', MAXLOG=50, Z=100000;
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); return v; }catch(e){ return null; } }
function b64u(buf){ var s=''; var a=new Uint8Array(buf); for(var i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function b64d(s){ s=String(s).replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; var b=atob(s),a=new Uint8Array(b.length); for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function el(id){ return document.getElementById(id); }
function fmtD(iso){ if(!iso) return 'من غير انتهاء'; var d=new Date(iso); if(isNaN(d)) return '—'; return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }
function fmtT(ts){ var d=new Date(ts); if(isNaN(d)) return ''; return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function storedKey(){ try{ var j=JSON.parse(ls(K_KEY)||'null'); return (j&&j.d)?j:null; }catch(e){ return null; } }
function readLog(){ try{ var a=JSON.parse(ls(K_LOG)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function saveLog(a){ ls(K_LOG, JSON.stringify(a.slice(0,MAXLOG))); }
function say(msg,ok){ var m=el('ad_msg'); if(!m) return; m.textContent=msg||''; m.style.color=ok?'#86efac':'#fca5a5'; }

function msgFor(c){
  return 'كود تفعيل فني برو'+(c.n?(' — '+c.n):'')+':\n\n'+c.c+'\n\n'+
   'ازاي تفعّله:\n'+
   '١. افتح البرنامج. هتلاقي شاشة التفعيل وفيها رقم جهازك.\n'+
   '٢. الصق الكود كله في الخانة واضغط «فعّل».\n'+
   '٣. الكود لجهازك انت بس، ومينفعش يشتغل على جهاز تاني.\n'+
   (c.e?('٤. الاشتراك بينتهي '+fmtD(c.e)+'.\n'):'')+
   'لو الكود مش راضي يشتغل، ابعتلي رقم جهازك تاني.';
}
function copyText(t){
  return new Promise(function(res){
    try{ navigator.clipboard.writeText(t).then(function(){ res(true); },function(){ res(fallbackCopy(t)); }); }
    catch(e){ res(fallbackCopy(t)); }
  });
}
function fallbackCopy(t){
  try{
    var ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:-1000px;left:0'; document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0,t.length); var ok=document.execCommand&&document.execCommand('copy');
    ta.remove(); return !!ok;
  }catch(e){ return false; }
}

var root=null;
function open(){
  if(!root){
    root=document.createElement('div'); root.id='adroot'; root.setAttribute('dir','rtl');
    root.style.cssText='position:fixed;inset:0;z-index:'+Z+';background:#0b1226;color:#e7edfa;overflow:auto;font-family:Tajawal,sans-serif;display:none';
    document.body.appendChild(root);
    root.addEventListener('click',function(e){
      var t=e.target; if(!t||!t.closest) return;
      if(t.closest('#ad_close')){ close(); return; }
      if(t.closest('#ad_use')){ useKey(); return; }
      if(t.closest('#ad_issue')){ issue(); return; }
      if(t.closest('#ad_forget')){ forget(); return; }
      var w=t.closest('[data-ad-wa]'), m=t.closest('[data-ad-ms]'), c=t.closest('[data-ad-copy]');
      if(w||m||c){
        var id=(w||m||c).getAttribute(w?'data-ad-wa':(m?'data-ad-ms':'data-ad-copy'));
        var item=findItem(id); if(!item) return;
        var text=msgFor(item);
        if(w){ window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank'); return; }
        if(m){ copyText(text).then(function(){ try{ location.href='fb-messenger://'; }catch(e){} setTimeout(function(){ try{ window.open('https://www.messenger.com/','_blank'); }catch(e){} },700); say('الكود اتنسخ — الصقه في المحادثة على مسنجر',true); }); return; }
        copyText(text).then(function(ok){ say(ok?'الكود اتنسخ':'النسخ مش متاح، اضغط على الكود وانسخه بإيدك',ok); });
        return;
      }
      var sw=t.closest('[data-ad-open]'); if(sw){ var it=findItem(sw.getAttribute('data-ad-open')); if(it){ showCode(it); } return; }
    });
  }
  root.style.display='block';
  document.documentElement.style.overflow='hidden';
  render();
}
function close(){ if(!root) return; root.style.display='none'; document.documentElement.style.overflow=''; }

function findItem(id){
  var a=readLog(); for(var i=0;i<a.length;i++){ if(a[i].i===id) return a[i]; } return null;
}
function showCode(it){
  var box=el('ad_out'); if(!box) return;
  box.innerHTML='<div class="adcard" style="margin-top:12px"><div style="font-size:12px;color:#8b98b8">رسالة جاهزة للجهاز '+esc(it.d)+'</div>'+
    '<textarea id="ad_msgtxt" readonly rows="7" dir="rtl" style="width:100%;margin-top:6px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:10px;font:13px/1.7 Tajawal,sans-serif">'+esc(msgFor(it))+'</textarea>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+
    '<button type="button" class="adbtn adw" data-ad-wa="'+esc(it.i)+'">ابعت على واتساب</button>'+
    '<button type="button" class="adbtn adm" data-ad-ms="'+esc(it.i)+'">ابعت على مسنجر</button>'+
    '<button type="button" class="adbtn adg" data-ad-copy="'+esc(it.i)+'">انسخ</button></div></div>';
}

function useKey(){
  var t=(el('ad_key')||{}).value||'';
  t=t.trim();
  if(!t){ say('الصق المفتاح الأول'); return; }
  var j; try{ j=JSON.parse(t); }catch(e){ say('النص ده مش JSON صالح — انسخ المفتاح كله من أول { لآخر }'); return; }
  if(!j||!j.d){ say('النص ده مش مفتاح خاص (مفيش d)'); return; }
  crypto.subtle.importKey('jwk',j,{name:'ECDSA',namedCurve:'P-256'},false,['sign']).then(function(){
    ls(K_KEY, JSON.stringify(j)); render(); say('');
  }).catch(function(){ say('المفتاح مش مقروء، اتأكد إنه متنسخش كامل'); });
}
function forget(){
  ls(K_KEY,''); if(root){ render(); }
}

function issue(){
  var key=storedKey(); if(!key){ render(); return; }
  var dev=((el('ad_dev')||{}).value||'').trim().toUpperCase();
  var name=((el('ad_name')||{}).value||'').trim();
  var exp=(el('ad_exp')||{}).value||'';
  var ep=parseInt(((el('ad_ep')||{}).value||'1'),10)||1;
  if(!dev){ say('اكتب رقم الجهاز'); return; }
  var idb=new Uint8Array(8); crypto.getRandomValues(idb);
  var AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', idc='';
  for(var i=0;i<idb.length;i++) idc+=AL[idb[i]%32];
  crypto.subtle.digest('SHA-256',new TextEncoder().encode('abujabal-content-key-v1|'+ep+'|'+key.d)).then(function(kb){
    var p={ i:idc, k:b64u(kb), ke:ep, d:dev, n:name, e:exp?new Date(exp+'T23:59:59').toISOString():0, t:Date.now() };
    var pay=new TextEncoder().encode(JSON.stringify(p));
    return crypto.subtle.importKey('jwk',key,{name:'ECDSA',namedCurve:'P-256'},false,['sign']).then(function(k){
      return crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k,pay);
    }).then(function(sig){
      var item={ i:idc, d:dev, n:name, e:p.e, c:b64u(pay)+'.'+b64u(sig), t:p.t };
      var a=readLog(); a.unshift(item); saveLog(a);
      el('ad_dev').value=''; el('ad_name').value=''; el('ad_exp').value='';
      say('اتعمل الكود ✓',true);
      render(); showCode(item);
      var box=el('ad_out'); if(box&&box.scrollIntoView) box.scrollIntoView({block:'nearest'});
    });
  }).catch(function(e){ say('مش قادر أعمل الكود: '+(e&&e.message||'خطأ')); });
}

function render(){
  if(!root) return;
  var key=storedKey();
  var head='<div style="position:sticky;top:0;background:#0b1226;border-bottom:1px solid #1f2d50;padding:12px 14px;display:flex;align-items:center;gap:10px;z-index:2">'+
    '<div style="font-size:17px;font-weight:800;flex:1">إدارة الأكواد</div>'+
    '<button type="button" id="ad_close" aria-label="إغلاق" style="background:none;border:0;color:#8b98b8;font-size:24px;line-height:1">×</button></div>';
  var body;
  if(!key){
    body='<div style="max-width:520px;margin:16px auto;padding:0 14px">'+
      '<div class="adcard" style="background:#131c36;border:1px solid #26335c;border-radius:16px;padding:16px">'+
      '<div style="font-weight:800;margin-bottom:6px">افتح القسم بالمفتاح الخاص</div>'+
      '<div style="font-size:13px;color:#b9c4de;line-height:1.7">الصق المفتاح الخاص مرة واحدة بس. بيتحفظ في المتصفح ده لوحده، ومش بيتبعت لأي سيرفر ولا بيدخل الكود.</div>'+
      '<textarea id="ad_key" rows="4" dir="ltr" placeholder="الصق محتوى المفتاح الخاص هنا" style="width:100%;margin-top:10px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:10px;font-size:12px;box-sizing:border-box"></textarea>'+
      '<div id="ad_msg" style="min-height:20px;margin:6px 0;font-size:13px"></div>'+
      '<button type="button" id="ad_use" class="adbtn adg" style="width:100%">استخدم المفتاح</button>'+
      '</div></div>';
  }else{
    var a=readLog();
    var rows=a.length? a.map(function(it){
      return '<div style="display:flex;gap:8px;align-items:center;border-top:1px solid #1f2d50;padding:9px 0;flex-wrap:wrap">'+
        '<div style="flex:1;min-width:150px"><div style="font-weight:700;font-size:13.5px" dir="ltr">'+esc(it.d)+'</div>'+
        '<div style="font-size:11.5px;color:#8b98b8">'+esc(it.n||'من غير اسم')+' · '+esc(fmtD(it.e))+' · '+esc(fmtT(it.t))+'</div></div>'+
        '<button type="button" class="adbtn adg" data-ad-open="'+esc(it.i)+'">اعرض</button>'+
        '<button type="button" class="adbtn adw" data-ad-wa="'+esc(it.i)+'">واتساب</button>'+
        '<button type="button" class="adbtn" data-ad-copy="'+esc(it.i)+'">نسخ</button></div>';
    }).join(''):'<div style="font-size:12.5px;color:#8b98b8;padding:8px 0">مفيش أكواد لسه.</div>';
    body='<div style="max-width:560px;margin:16px auto;padding:0 14px">'+
      '<div class="adcard" style="background:#131c36;border:1px solid #26335c;border-radius:16px;padding:16px">'+
      '<div style="font-weight:800;margin-bottom:10px">كود لجهاز</div>'+
      '<label style="font-size:12px;color:#8b98b8">رقم الجهاز</label>'+
      '<input id="ad_dev" dir="ltr" placeholder="XXXX-XXXX-XXXX" style="width:100%;margin:4px 0 10px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:10px;font-size:15px;letter-spacing:1px;box-sizing:border-box">'+
      '<label style="font-size:12px;color:#8b98b8">اسم الفني (اختياري)</label>'+
      '<input id="ad_name" style="width:100%;margin:4px 0 10px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:10px;font-size:14px;box-sizing:border-box">'+
      '<div style="display:flex;gap:10px;flex-wrap:wrap">'+
      '<div style="flex:1;min-width:140px"><label style="font-size:12px;color:#8b98b8">ينتهي في (اختياري)</label>'+
      '<input id="ad_exp" type="date" dir="ltr" style="width:100%;margin-top:4px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:9px;font-size:14px;box-sizing:border-box"></div>'+
      '<div style="width:110px"><label style="font-size:12px;color:#8b98b8">مفتاح البيانات</label>'+
      '<input id="ad_ep" type="number" value="1" min="1" dir="ltr" style="width:100%;margin-top:4px;border-radius:10px;border:1px solid #3a4a7c;background:#0b1226;color:#e7edfa;padding:9px;font-size:14px;box-sizing:border-box"></div></div>'+
      '<div id="ad_msg" style="min-height:20px;margin:8px 0 4px;font-size:13px"></div>'+
      '<button type="button" id="ad_issue" class="adbtn adg" style="width:100%;padding:12px;font-size:15px">اصدر الكود</button>'+
      '<div id="ad_out"></div>'+
      '<div style="margin-top:14px;font-size:11.5px;color:#8b98b8;line-height:1.7">الكود مربوط برقم الجهاز، وبيتفتح بيه بيانات النسخة الحالية. المفتاح الخاص محفوظ في المتصفح ده بس. '+
      '<button type="button" id="ad_forget" style="background:none;border:0;color:#8b98b8;text-decoration:underline;font:inherit;cursor:pointer">امسح المفتاح من المتصفح</button></div>'+
      '</div>'+
      '<div class="adcard" style="background:#131c36;border:1px solid #26335c;border-radius:16px;padding:16px;margin-top:14px">'+
      '<div style="font-weight:800;margin-bottom:4px">آخر الأكواد</div>'+rows+'</div>'+
      '</div>';
  }
  root.innerHTML='<style>.adbtn{background:#1b2a52;color:#e7edfa;border:1px solid #3a4a7c;border-radius:10px;padding:9px 14px;font:inherit;font-size:13.5px;cursor:pointer}.adbtn.adg{background:#14b8a6;color:#04201c;border-color:#14b8a6;font-weight:800}.adbtn.adw{background:#1f7a44;border-color:#1f7a44;color:#eafff2}.adbtn.adm{background:#1b3f8f;border-color:#1b3f8f;color:#eaf1ff}.adcard input:focus,.adcard textarea:focus{outline:2px solid #2dd4bf;outline-offset:1px}</style>'+head+body;
}

/* المدخل المخفي: ٥ ضغطات سريعة (خلال ٢.٥ ثانية) على رقم النسخة أو على قفل شاشة التفعيل */
var taps=[];
document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest) return;
  if(!(t.closest('#verchip')||t.closest('#liclock'))) return;
  var now=Date.now();
  taps=taps.filter(function(x){ return now-x<2500; });
  taps.push(now);
  if(taps.length>=5){ taps=[]; open(); }
},true);

window.AJS_ADMIN={open:open,close:close};
})();
