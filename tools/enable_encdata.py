#!/usr/bin/env python3
"""يفعّل وضع البيانات المتشفرة. يتشغّل مرة واحدة وبعد موافقة عمر. محتاج enc/catalog.enc و enc/sections.enc و enc/catalog-hosted.enc موجودين.
بيعمل: يشيل ملفات البيانات الصريحة وسكريبتاتها من index.html وsw.js، ويضيف enc/ لـ ASSETS، ويشغّل encdata في protect.js.
مفيش حاجة هنا بتمسح تاريخ git: البيانات القديمة هتفضل ظاهرة في التاريخ."""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N=['catalog','sections','catalog-hosted']
for n in N:
    if not os.path.exists(os.path.join(R,'enc',n+'.enc')): sys.exit('ناقص enc/%s.enc'%n)
def rw(f,fn):
    p=os.path.join(R,f);s=open(p,encoding='utf-8').read();t=fn(s);open(p,'w',encoding='utf-8').write(t)
def idx(s):
    for n in N: s=re.sub(r'<script src="%s\.js\?v=\d+"></script>\n?'%re.escape(n),'',s)
    return s
rw('index.html',idx)
def sw(s):
    for n in N: s=re.sub(r"'%s\.js\?v=\d+',?"%re.escape(n),'',s)
    return s.replace("'protect.js?v","'enc/catalog.enc','enc/sections.enc','enc/catalog-hosted.enc','protect.js?v",1)
rw('sw.js',sw)
rw('protect.js',lambda s:s.replace('encdata:false,','encdata:true, ',1))
for n in N:
    p=os.path.join(R,n+'.js')
    if os.path.exists(p): os.remove(p)
print('تم. راجع git diff، وبعدين ارفع إصدار جديد بالستة أماكن.')
