# تحقق مستقل: الملفات اللي كتبها كاتب الويب بتتقرا بمحرك بايثون نفسه.
# الاستخدام: python3 tools/safe_write_verify.py  (بعد node tools/safe_write_check.js)
# بيقارن كل أسماء القنوات قبل وبعد: اللي اتعدل لازم يتقرا زي ما اتكتب،
# والباقي لازم يفضل زي ما هو، والترددات وبنية الملف زي ما هي.

import sys, os, json
sys.path.insert(0,'/tmp/repo')
import engine
from engine.core import registry
raw='/tmp/repo/dl/chan/raw/'
js=json.load(open('/tmp/jswritten.json'))
bad=0
for f,rec in sorted(js.items()):
    if not rec['ok']: print(f,'PLAN NOT OK'); bad+=1; continue
    orig=open(raw+f,'rb').read(); new=open('/tmp/jswritten/'+f,'rb').read()
    if len(orig)!=len(new): print(f,'SIZE CHANGED'); bad+=1; continue
    c0,f0,_=registry.read(orig,f); c1,f1,_=registry.read(new,f)
    if c0 is None or c1 is None: print(f,'READ FAIL'); bad+=1; continue
    edited={r['idx']:r['name'] for r in rec['rows'] if r['ok']}
    diffs=[]
    for i,(a,b) in enumerate(zip(c0.channels,c1.channels)):
        st=lambda x: x.replace('\u0640','').strip()
        if i in edited:
            if st(b.name)!=st(edited[i]): diffs.append('idx%d كتب "%s" والقارئ قرا "%s"'%(i,edited[i],b.name))
        else:
            if a.name!=b.name: diffs.append('idx%d اسم تاني اتغير: "%s" -> "%s"'%(i,a.name,b.name))
    g=lambda c,k: c.layout.get(k)
    lay_ok=(g(c0,'channel_record')==g(c1,'channel_record') and
            g(c0,'channel_table_start')==g(c1,'channel_table_start') and
            len(c0.channels)==len(c1.channels) and
            len(c0.transponders)==len(c1.transponders) and
            [t.frequency for t in c0.transponders]==[t.frequency for t in c1.transponders])
    # بايتات خارج مساحات الاسم
    print('%-22s %s lay=%s diffs=%d %s'%(f,'OK ' if (not diffs and lay_ok) else 'FAIL', 'same' if lay_ok else 'CHANGED', len(diffs), '; '.join(diffs[:3])))
    if diffs or not lay_ok: bad+=1
print('النتيجة:', 'كله تمام ✓' if bad==0 else '%d مشكلة ✗'%bad)
