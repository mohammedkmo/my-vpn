"""The dashboard with sample data, on your own computer: python3 tests/demo.py, then open http://localhost:8899 (admin / demo-password-1)."""
import sys,os,json,time,random,math,tempfile,secrets,base64,http.server
S=os.path.dirname(os.path.abspath(__file__)); D=tempfile.mkdtemp(prefix='my-vpn-demo')
json.dump(dict(address='203.0.113.5',city=os.environ.get('DEMO_CITY','Frankfurt'),city_ar=os.environ.get('DEMO_CITY_AR','فرانكفورت'),timezone='Europe/Berlin',allowance_gb=int(os.environ.get('DEMO_GB','1024')),counts=os.environ.get('DEMO_COUNTS','both')),open(D+'/config.json','w'))
port=os.environ.get('DEMO_PORT','8899')
os.environ.update(PANEL_DATA=D,PANEL_WG_CONF=D+'/wg0.conf',PANEL_CONFIG=D+'/config.json',PANEL_HOST='127.0.0.1',PANEL_PORT=port,PANEL_ORIGIN='http://localhost:'+port,PANEL_PROXY='1')
sys.path.insert(0,S+'/../panel'); import panel as p
k=lambda: base64.b64encode(os.urandom(32)).decode()
T0=time.time(); PUBS=[k() for _ in range(4)]; CNT={x:[8e7*(i+1),6e8*(i+1)] for i,x in enumerate(PUBS)}; synced=[]
def dump():
    st=p.load(); out={}
    for i,d in enumerate(st['devices']):
        if not d['enabled']: continue
        c=CNT.setdefault(d['public'],[0,0]); on=i<2
        if on: c[0]+=random.uniform(2e4,9e4)*(1+i*6); c[1]+=random.uniform(1e5,9e5)*(1+i*6)
        out[d['public']]=('198.51.100.20:4%d'%i if on else '(none)',int(time.time()-40) if on else (int(time.time()-90000) if i==2 else 0),int(c[0]),int(c[1]))
    return out
p.wg_dump=dump; p.wg_up=lambda: True; p.wg_sync=lambda t: synced.append(t); p.genkey=p.genpsk=k; p.pubkey=lambda x:k()
p.qr=lambda t:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29"><rect width="29" height="29" fill="#fff"/>'+''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for x in range(2,27) for y in range(2,27) if random.random()<.5)+'</svg>'
p.active=lambda u:True; p.restart=lambda u:None; p.reboot=lambda:None
net=[1e10]; p.net_bytes=lambda: net.__setitem__(0,net[0]+5e5) or (int(net[0]),int(net[0]*1.1))
p.machine=lambda:dict(cpu=.07,mem_used=2.3e8,mem_total=4.32e8,disk_used=3.6e9,disk_total=2e10,uptime=93000,updates_checked=int(time.time()-7200),reboot_needed=False)
PX={f'203.0.113.5:{x}':[5e4,4e5] for x in (50001,50002)}; PX.update({'198.51.100.20:40001':[9e3,8e4],'192.0.2.44:41000':[2e4,3e6],'198.51.100.9:5555':[900,4000]})
def px():
    for k,v in PX.items():
        if not k.startswith('198.51.100.9:'): v[0]+=random.uniform(1e3,9e3); v[1]+=random.uniform(1e4,3e5)
    return {k:(int(a),int(b)) for k,(a,b) in PX.items()},{'18.1.1.1:443':(4000,900)}
p.proxy_sockets=px; p.nat_sources=lambda:{'50001':'10.66.0.3','50002':'10.66.0.3'}
prot={'on':True,'until':0}; RULES=['@@||bank.example.com^$important']
def ag(m,path,b=None):
    if path=='/status': return dict(protection_enabled=prot['on'],protection_disabled_duration=max(0,(prot['until']-time.time())*1000) if not prot['on'] else 0)
    if path=='/stats': 
        q=[int(60+50*math.sin(i/3)) for i in range(24)]; return dict(num_dns_queries=sum(q),num_blocked_filtering=sum(x//4 for x in q),num_replaced_safebrowsing=1,dns_queries=q,blocked_filtering=[x//4 for x in q],time_units='hours',top_blocked_domains=[{'beacons.gcp.gvt2.com':84},{'app-measurement.com':61},{'googleads.g.doubleclick.net':40},{'a-very-long-tracker-name.metrics.some-advertising-network.example':12}],top_clients=[{'10.66.0.3':900},{'10.66.0.2':300}])
    if path=='/filtering/status': return dict(user_rules=list(RULES),filters=[dict(name='AdGuard DNS filter',rules_count=209367,enabled=True),dict(name='Phishing sites',rules_count=14446,enabled=True)])
    if path=='/filtering/set_rules': RULES[:]=b['rules']; return
    if path=='/protection': prot.update(on=b['enabled'],until=time.time()+b.get('duration',0)/1000); return
    if path.startswith('/querylog'): return dict(data=[dict(time=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(time.time()-i*20)),question={'name':n},client='10.66.0.3',reason=r) for i,(n,r) in enumerate([('www.youtube.com','NotFilteredNotFound'),('app-measurement.com','FilteredBlackList'),('login-verify.bad.example','FilteredSafeBrowsing'),('gateway.icloud.com','NotFilteredNotFound')]) if 'blocked' not in path or r.startswith('Filtered')])
    if path=='/clients': return dict(clients=[])
p.adguard=ag; p.telegram_link=lambda:'https://t.me/proxy?server=example&port=443&secret=demo'
json.dump(dict(server=dict(private=k(),public=k(),port=51820),devices=[dict(id=secrets.token_hex(6),name=n,ip=f'10.66.0.{i+2}',mode='all',enabled=True,private=None if i<3 else k(),public=PUBS[i],psk=k(),created=int(T0)) for i,n in enumerate(['Phone','Mac','Spare','Living room TV'])]),open(D+'/state.json','w'))
import hashlib; p.pw_hash=lambda pw,s: hashlib.pbkdf2_hmac('sha256',pw.encode(),bytes.fromhex(s),1000).hex()
p.set_password('demo-password-1'); p.init_db(); c=p.db(); now=int(time.time())
for d in p.load()['devices'][:2]:
    for i in range(0,7*288): 
        v=max(0,math.sin(i/70)+random.random()-.3)*3e6; c.execute('insert into usage values(?,?,?,?)',((now//300-i-1)*300,d['id'],int(v*.2),int(v)))
    for i in range(1,30): v=random.uniform(2e8,3e9); c.execute('insert into daily values(?,?,?,?)',(p.day_key(i),d['id'],int(v*.15),int(v)))
c.execute("insert into people values('192.0.2.90',?,1000000,34000000,?)",(p.day_key(2),now-190000)); c.commit(); c.close()
if os.environ.get('DEMO_OPEN'): p.session_ok=lambda t:True
if __name__=='__main__': p.main()
