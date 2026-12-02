// فحص كاتب الأسماء في الويب (chans.js) على الملفات الحقيقية الـ18.
// الاستخدام: node tools/safe_write_check.js  (محتاج /tmp/safe_py.json من tools/safe_write_offsets.py)
// بيعدّل 3 قنوات في كل ملف (أول قناة، النص، آخر قناة) وبيتحقق إن:
//   - حجم الملف ما اتغيرش
//   - مفيش بايت اتغيّر خارج مساحة الاسم
//   - القارئ بيقرا الأسماء الجديدة زي ما اتكتبت
// وبعدها tools/safe_write_verify.py بيفتح الملفات الناتجة بمحرك بايثون نفسه ويتأكد.

const fs=require('fs'), vm=require('vm'), crypto=require('crypto');
const SRC=fs.readFileSync('/tmp/repo/chans.js','utf8');
const HTML=fs.readFileSync('/tmp/repo/index.html','utf8');
const _m=HTML.match(/const ISO6_TABLE='((?:[^'\\]|\\.)*)';/);
const TABLE=_m?eval("'"+_m[1]+"'"):'';
let _iso=null;
function iso6(){ if(_iso) return _iso; const tab=new Array(256).fill(''), rev={};
  for(let i=0;i<256;i++){ tab[i]=TABLE.charAt(i)||''; const ch=tab[i]; if(ch&&ch!=='\uFFFD'&&rev[ch]===undefined) rev[ch]=i; }
  _iso={tab,rev,ok:true}; return _iso; }
const store={};
global.localStorage={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=v;}};
global.document={addEventListener:function(){},querySelector:function(){return null;},querySelectorAll:function(){return [];},getElementById:function(){return null;},createElement:function(){return {style:{},appendChild:function(){}};},body:{appendChild:function(){}}};
global.iso6=iso6; global.bin=null;
vm.runInThisContext(SRC);
const sha=b=>crypto.createHash('sha256').update(Buffer.from(b)).digest('hex');
const dir='/tmp/repo/dl/chan/raw/';
const ENC=JSON.parse(fs.readFileSync('/tmp/safe_py.json','utf8'));
fs.mkdirSync('/tmp/jswritten',{recursive:true});
const out={};
for(const f of Object.keys(ENC).sort()){
  const rec=ENC[f]; if(rec.error) continue;
  const buf=fs.readFileSync(dir+f);
  bin={cur:new Uint8Array(buf), enc:rec.layout.encoding, _db15:null};
  const p=chanDb15();
  const lay=chanSafeLayout(bin.cur,p);
  const n=lay.n;
  const edits={0:'قناة اختبار طويلة جدا للتحقق من القطع',[Math.floor(n/2)]:'Test HD',[n-1]:'الجزيرة مباشر'};
  const plan=chanSafePlan(bin.cur, lay, edits);
  fs.writeFileSync('/tmp/jswritten/'+f, Buffer.from(plan.out));
  out[f]={ok:plan.ok, refused:plan.refused, check:plan.check, sha:sha(plan.out),
          lay:{st:lay.start,cs:lay.cs,n:lay.n,ko:lay.kindOffset,enc:lay.encoding},
          rows:plan.rows.map(r=>({idx:r.idx,ok:r.ok,err:r.err,prev:r.prev,name:r.name,changed:r.changed,len:r.len,start:r.start,trunc:r.truncated}))};
  console.log(`${f.padEnd(22)} ${plan.ok?'OK ':'FAIL'} refused=${plan.refused} outside=${plan.check.res?plan.check.res.outside:'-'} rows=${plan.rows.map(r=>r.idx+':'+(r.ok?r.len+'B/'+r.changed+'chg'+(r.truncated?'/trunc':''):'REFUSED')).join(' ')}  sha=${out[f].sha.slice(0,10)}`);
}
fs.writeFileSync('/tmp/jswritten.json', JSON.stringify(out,null,1));
