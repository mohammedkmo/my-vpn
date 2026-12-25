"""API checks. Start tests/demo.py first, and start it afresh for each run: the checks change its password."""
import os,json,urllib.request,urllib.error,re
B='http://localhost:'+os.environ.get('DEMO_PORT','8899'); ck=None; bad=0
def q(m,p,b=None,origin=B,ip=None,cookie=True):
    global ck
    h={'Content-Type':'application/json'}
    if origin and m=='POST': h['Origin']=origin
    if ip: h['X-Real-IP']=ip
    if ck and cookie: h['Cookie']=ck
    try: r=urllib.request.urlopen(urllib.request.Request(B+p,method=m,headers=h,data=json.dumps(b or {}).encode() if m=='POST' else None),timeout=10); c=r.status
    except urllib.error.HTTPError as e: r=e; c=e.code
    d=r.read(); s=r.headers.get('Set-Cookie')
    if s and c==200: ck=s.split(';')[0]
    try: return c,json.loads(d),r.headers
    except Exception: return c,d,r.headers
def t(n,ok,extra=''):
    global bad; bad+=not ok; print('ok  ' if ok else 'FAIL',n,extra if not ok else '')
for p in ('live','history','blocking','lookups','server','telegram'): t('no login -> '+p,q('GET','/api/'+p)[0]==401)
t('no login -> add',q('POST','/api/devices',{'name':'x'})[0]==401)
t('path traversal',q('GET','/../panel.py')[0]==404)
t('wrong password',q('POST','/api/login',{'user':'admin','password':'no'})[0]==401)
t('other site cannot log in',q('POST','/api/login',{'user':'admin','password':'demo-password-1'},origin='https://evil.example')[0]==403)
c,_,h=q('POST','/api/login',{'user':'admin','password':'demo-password-1'}); t('login',c==200); t('cookie flags','HttpOnly' in h['Set-Cookie'] and 'SameSite=Strict' in h['Set-Cookie'])
t('other site cannot act',q('POST','/api/devices',{'name':'x'},origin='https://evil.example')[0]==403)
c,d,_=q('POST','/api/devices',{'name':'iPad'}); t('add',c==200 and 'Address = 10.66.0.6/32' in d['conf'] and '0.0.0.0/0' in d['conf'] and '<svg' in d['qr'],d); i=d['id']
c,d2,_=q('POST','/api/devices',{'name':'Tablet','mode':'dns'}); t('ad-only device',c==200 and 'AllowedIPs = 10.66.0.1/32\n' in d2['conf'],d2)
t('duplicate name',q('POST','/api/devices',{'name':'ipad'})[0]==400); t('empty name',q('POST','/api/devices',{'name':'  '})[0]==400)
c,d,_=q('POST',f'/api/devices/{i}/rename',{'name':'x\n[Peer]\nPublicKey = z'}); t('newline in name neutralised',c==200)
L=q('GET','/api/live')[1]['devices']; phone=next(x for x in L if x['name']=='Phone'); t('name is one line','\n' not in next(x for x in L if x['id']==i)['name'])
t('cannot pause the device in use',q('POST',f"/api/devices/{phone['id']}/pause",ip='10.66.0.2')[0]==409); t('cannot delete the device in use',q('POST',f"/api/devices/{phone['id']}/delete",ip='10.66.0.2')[0]==409)
t('pause',q('POST',f'/api/devices/{i}/pause')[0]==200); t('resume',q('POST',f'/api/devices/{i}/resume')[0]==200)
c,d,_=q('POST',f'/api/devices/{i}/newkey'); t('new code',c==200); t('show code',q('POST',f'/api/devices/{i}/config')[1]['conf']==d['conf']); t('old device has no stored code',q('POST',f"/api/devices/{phone['id']}/config")[0]==409)
t('delete',q('POST',f'/api/devices/{i}/delete')[0]==200 and q('POST',f'/api/devices/{i}/delete')[0]==404)
for r,n in (('day',48),('week',28),('month',30)): t('history '+r,len(q('GET','/api/history?range='+r)[1]['points'])==n)
t('allow site',q('POST','/api/site',{'domain':'https://Shop.example.com/x','rule':'allow'})[1].get('domain')=='shop.example.com'); t('bad site',q('POST','/api/site',{'domain':'a^b','rule':'allow'})[0]==400)
t('unknown service',q('POST','/api/restart',{'service':'ssh; ls'})[0]==404); t('blocking',q('GET','/api/blocking')[1]['allowed'].count('shop.example.com')==1); t('server',q('GET','/api/server')[0]==200)
t('weak new password',q('POST','/api/password',{'current':'demo-password-1','new':'short'})[0]==400); old=ck; t('change password',q('POST','/api/password',{'current':'demo-password-1','new':'demo-password-22'})[0]==200); t('old session ended',q('GET','/api/live')[0]==401)
q('POST','/api/login',{'user':'admin','password':'demo-password-22'}); codes=[q('POST','/api/password',{'current':'no','new':'demo-password-33'})[0] for _ in range(8)]; t('guessing the current password is blocked',codes[0]==403 and codes[-1]==429,codes)
codes=[q('POST','/api/login',{'user':'admin','password':'no'})[0] for _ in range(8)]; t('guessing is blocked',codes[-1]==429,codes); print('failures:',bad); raise SystemExit(bool(bad))
