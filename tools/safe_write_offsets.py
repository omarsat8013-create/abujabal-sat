import sys, os, collections
sys.path.insert(0,'/tmp/repo')
import engine
from engine.core import registry
raw='/tmp/repo/dl/chan/raw/'
def engine_off(data, rec, cs, ko, enc):
    if ko==-1: return 3
    deltas=(ko+1,ko+2) if enc=='utf-8' else (ko+2,ko+1)
    best=deltas[0]; bs=-1
    for d in deltas:
        if rec+d+41>len(data): continue
        seg=data[rec+d:rec+d+41]
        cut=seg.find(b'\x00')
        if cut>=0: seg=seg[:cut]
        txt=engine.core.codec.decode(seg,enc)
        sc=sum(1 for c in txt if '\u0600'<=c<='\u06ff' or c.isalnum())
        if sc>bs: best,bs=d,sc
    return best
def rule(data, rec, enc):
    if enc=='utf-8':
        return 2 if data[rec+2]>=0xC0 else 3
    return 3 if data[rec+2]==0x02 else 2
for f in sorted(os.listdir(raw)):
    if not f.endswith('.bin'): continue
    data=open(raw+f,'rb').read()
    cl,fam,_=registry.read(data,f)
    if cl is None or not cl.layout.get('matched'): continue
    lay=cl.layout; st=lay['channel_table_start']; cs=lay['channel_record']; ko=lay.get('kind_offset',1); enc=lay.get('encoding')
    bad=collections.Counter(); n=0
    for i in range(len(cl.channels)):
        rec=st+i*cs
        e=engine_off(data,rec,cs,ko,enc); r=rule(data,rec,enc)
        n+=1
        if e!=r: bad[(e,r)]+=1
    print('%-22s n=%d enc=%-11s mismatches=%s'%(f,n,enc,dict(bad) if bad else '0 ✓'))
