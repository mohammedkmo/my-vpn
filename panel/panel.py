#!/usr/bin/python3 -I
"""My VPN dashboard. Python standard library only. Answers on the VPN address, so only VPN devices can open it."""
import base64, collections, datetime, hashlib, hmac, http.cookies, http.server, ipaddress, json, os, pwd, re, secrets, socketserver, sqlite3, subprocess
import sys, threading, time, urllib.error, urllib.parse, urllib.request, zoneinfo

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('PANEL_DATA', '/var/lib/my-vpn')
WG_CONF = os.environ.get('PANEL_WG_CONF', '/etc/wireguard/wg0.conf')
CFG = json.load(open(os.environ.get('PANEL_CONFIG', '/etc/my-vpn.json')))     # written by install.sh
SERVER_IP, SUBNET = '10.66.0.1', ipaddress.ip_network('10.66.0.0/24')
HOST, PORT = os.environ.get('PANEL_HOST', SERVER_IP), int(os.environ.get('PANEL_PORT', '80'))
# To put your own HTTPS proxy in front, set PANEL_ORIGIN to its address, PANEL_HOST to 127.0.0.1 and PANEL_PROXY to 1.
ORIGIN = os.environ.get('PANEL_ORIGIN', f'http://{HOST}' + ('' if PORT == 80 else f':{PORT}'))
SECURE, BEHIND_PROXY = ORIGIN.startswith('https'), os.environ.get('PANEL_PROXY') == '1'
ADGUARD = f'http://{SERVER_IP}:3000'
ENDPOINT = f'{CFG["address"]}:51820'
QUOTA = CFG['allowance_gb'] * 1024 ** 3 if CFG.get('allowance_gb') else None  # monthly transfer in the server plan
COUNTS = 'out' if CFG.get('counts') == 'out' else 'both'     # what the provider counts: data sent, or sent and received
SESSION_DAYS = 30
SERVICES = {'vpn': 'wg-quick@wg0', 'blocking': 'adguardhome', 'telegram': 'mtg'}
TELEGRAM = [ipaddress.ip_network(n) for n in ('149.154.160.0/20', '91.108.0.0/16', '91.105.192.0/23', '95.161.64.0/20', '185.76.151.0/24')]
KEY = re.compile(r'^[A-Za-z0-9+/]{43}=$')
DOMAIN = re.compile(r'^(?=.{3,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$')

def utc_offset():
    try: return int(datetime.datetime.now(zoneinfo.ZoneInfo(CFG.get('timezone') or 'UTC')).utcoffset().total_seconds())
    except Exception: return 0
TZ = utc_offset()                      # seconds; checked again every minute, for daylight saving
lock = threading.RLock()
here = threading.local()                # address of the device making this request


class Oops(Exception):
    def __init__(self, msg, code=400): super().__init__(msg); self.code = code


# ---------- everything that touches the machine (replaced in the local preview) ----------
def run(*cmd, stdin=None, timeout=20):
    r = subprocess.run(cmd, input=stdin, capture_output=True, text=True, timeout=timeout)
    if r.returncode: raise RuntimeError(f'{cmd[0]} failed: {r.stderr.strip()[:200]}')
    return r.stdout

def wg_dump():
    """{public key: (endpoint, last handshake, bytes from device, bytes to device)}, or None when the VPN is down."""
    try: rows = run('wg', 'show', 'wg0', 'dump').splitlines()[1:]
    except Exception: return None
    out = {}
    for r in rows:
        f = r.split('\t'); out[f[0]] = (f[2], int(f[4]), int(f[5]), int(f[6]))
    return out

def wg_up(): return os.path.exists('/sys/class/net/wg0')
def wg_sync(text): run('wg', 'syncconf', 'wg0', '/dev/stdin', stdin=text)
def genkey(): return run('wg', 'genkey').strip()
def pubkey(k): return run('wg', 'pubkey', stdin=k).strip()
def genpsk(): return run('wg', 'genpsk').strip()
def qr(text): return run('qrencode', '-t', 'SVG', '-m', '2', '-l', 'M', '-o', '-', stdin=text)
def active(unit): return subprocess.run(['systemctl', 'is-active', '-q', unit]).returncode == 0
def restart(unit): run('systemctl', 'restart', unit, timeout=60)
def reboot(): run('systemctl', 'reboot')

def net_bytes():
    """(sent, received) by the server's network card since it started."""
    card = next((f[0] for f in map(str.split, open('/proc/net/route')) if f[1] == '00000000'), None)   # the one with the default route
    for l in open('/proc/net/dev'):
        n, _, rest = l.strip().partition(':')
        if n == card: f = rest.split(); return int(f[8]), int(f[0])
    return 0, 0

def counted(net): return net[0] if COUNTS == 'out' else net[0] + net[1]

def proxy_sockets():
    """(people's connections to the proxy, the proxy's own connections to ordinary websites), each {ip:port: (bytes in, bytes out)}."""
    uid = f'uid:{pwd.getpwnam("mtg").pw_uid} '; people, sites = {}, {}
    for l in run('ss', '-HOtnie', 'state', 'established', '( sport = :443 or dport = :443 )').splitlines():
        f = l.split()
        if len(f) < 4 or uid not in l: continue
        local, peer = (x.replace('[', '').replace(']', '').replace('::ffff:', '') for x in f[2:4])
        n = lambda k: int(m[1]) if (m := re.search(rf'\b{k}:(\d+)', l)) else 0
        if local.endswith(':443'): people[peer] = (n('bytes_received'), n('bytes_sent'))
        elif not any(ipaddress.ip_address(peer.rsplit(':', 1)[0]) in t for t in TELEGRAM): sites[peer] = (n('bytes_received'), n('bytes_sent'))
    return people, sites

def nat_sources():
    """{port seen by the proxy: VPN address}, for devices that reach the proxy through the VPN itself."""
    out = {}
    for l in run('conntrack', '-L', '-p', 'tcp', '--dport', '443', '-d', ENDPOINT.split(':')[0]).splitlines():
        src, ports = re.search(r'src=(\S+)', l), re.findall(r'dport=(\d+)', l)
        if src and len(ports) == 2 and src[1].startswith('10.66.0.'): out[ports[1]] = src[1]
    return out

def machine():
    mem = {l.split(':')[0]: int(l.split()[1]) * 1024 for l in open('/proc/meminfo')}
    d = os.statvfs('/')
    def mtime(p):
        try: return int(os.path.getmtime(p))
        except OSError: return None
    return dict(cpu=round(min(1, os.getloadavg()[0] / os.cpu_count()), 3), mem_used=mem['MemTotal'] - mem['MemAvailable'], mem_total=mem['MemTotal'],
                disk_used=(d.f_blocks - d.f_bfree) * d.f_frsize, disk_total=d.f_blocks * d.f_frsize,
                uptime=int(float(open('/proc/uptime').read().split()[0])),
                updates_checked=mtime('/var/lib/apt/periodic/update-success-stamp'), reboot_needed=os.path.exists('/var/run/reboot-required'))

def adguard(method, path, body=None):
    cred = open(os.path.join(DATA, 'adguard')).read().strip()
    h = {'Authorization': 'Basic ' + base64.b64encode(cred.encode()).decode()}
    if body is not None: h['Content-Type'] = 'application/json'
    req = urllib.request.Request(ADGUARD + '/control' + path, method=method, headers=h, data=json.dumps(body).encode() if body is not None else None)
    try: d = urllib.request.urlopen(req, timeout=8).read()
    except urllib.error.HTTPError as e: raise RuntimeError(f'AdGuard answered {e.code}')
    except OSError: raise Oops('Ad blocking is not answering. Restart it on the Server page.', 502)
    try: return json.loads(d)
    except ValueError: return None

def telegram_link():
    s = re.search(r'^\s*secret\s*=\s*"([^"]+)"', open('/etc/mtg.toml').read(), re.M)[1]
    return f'https://t.me/proxy?server={ENDPOINT.split(":")[0]}&port=443&secret={s}'


# ---------- storage ----------
def write_private(path, text):
    tmp = path + '.tmp'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f: f.write(text); f.flush(); os.fsync(f.fileno())
    os.replace(tmp, path)

def load(): return json.load(open(os.path.join(DATA, 'state.json')))

def db():
    c = sqlite3.connect(os.path.join(DATA, 'panel.db'), timeout=10); c.execute('pragma journal_mode=wal'); return c

def init_db():
    c = db()
    c.executescript('''create table if not exists usage(ts integer, dev text, up integer, down integer, primary key(ts, dev)) without rowid;
      create table if not exists daily(day text, dev text, up integer, down integer, primary key(day, dev)) without rowid;
      create table if not exists people(who text, day text, up integer, down integer, last integer, primary key(who, day)) without rowid;
      create table if not exists sessions(hash text primary key, seen integer);
      create table if not exists kv(k text primary key, v text);''')
    c.commit(); c.close()

def render_conf(st, runtime=False):
    s = st['server']; out = ['[Interface]', f'PrivateKey = {s["private"]}', f'ListenPort = {s["port"]}']
    if not runtime: out[1:1] = [f'Address = {SERVER_IP}/24', 'MTU = 1420']
    for d in st['devices']:
        if d['enabled']:
            out += ['', f'# {d["name"]}'] if not runtime else ['']
            out += ['[Peer]', f'PublicKey = {d["public"]}', f'PresharedKey = {d["psk"]}', f'AllowedIPs = {d["ip"]}/32']
    return '\n'.join(out) + '\n'

def save(st):
    """Save the device list, the file WireGuard starts from, and the running VPN, without dropping other devices."""
    write_private(os.path.join(DATA, 'state.json'), json.dumps(st, indent=1))
    write_private(WG_CONF, render_conf(st))
    if wg_up(): wg_sync(render_conf(st, runtime=True))      # an error here reaches the person: a removed device must not stay connected

def client_conf(st, d):
    if not d.get('private'): raise Oops('This device was set up before this dashboard, so its key is not stored here. Make a new QR code to replace it.', 409)
    routes = f'{SERVER_IP}/32' if d['mode'] == 'dns' else '0.0.0.0/0, ::/0'
    return (f'[Interface]\nPrivateKey = {d["private"]}\nAddress = {d["ip"]}/32\nDNS = {SERVER_IP}\nMTU = 1420\n\n[Peer]\nPublicKey = {st["server"]["public"]}\n'
            f'PresharedKey = {d["psk"]}\nEndpoint = {ENDPOINT}\nAllowedIPs = {routes}\nPersistentKeepalive = 25\n')


# ---------- traffic sampler ----------
class Sampler(threading.Thread):
    def __init__(self):
        super().__init__(daemon=True); self.prev, self.rates, self.pending = {}, {}, {}
        self.socks, self.who, self.using, self.crowd = {}, {}, {}, {}; self.viewed = 0; self.dump = None; self.stamp = 0; self.wake = threading.Event()
        c = db(); r = c.execute("select v from kv where k='counters'").fetchone(); c.close()
        if r: self.prev = {k: tuple(v) for k, v in json.loads(r[0]).items()}

    def sample(self):
        with lock: self._sample()

    def _sample(self):
        now = time.time(); dump = wg_dump(); st = load(); ids = {d['public']: d['id'] for d in st['devices']}; rates = {}
        if dump is not None and set(dump) != {d['public'] for d in st['devices'] if d['enabled']}:   # paused, deleted or added, but WireGuard did not follow
            try: wg_sync(render_conf(st, runtime=True)); dump = wg_dump()
            except Exception as e: print('devices out of step:', type(e).__name__, e, file=sys.stderr, flush=True)
        cur = {p: (now, v[2], v[3]) for p, v in (dump or {}).items()}; cur['card'] = (now, *net_bytes())
        with lock:
            for k, (t, a, b) in cur.items():
                p = self.prev.get(k)
                if p is None: da, db_ = (a, b) if k != 'card' else (0, 0)
                else: da, db_ = (a - p[1] if a >= p[1] else a), (b - p[2] if b >= p[2] else b)
                dev = 'net' if k == 'card' else ids.get(k)
                if dev is None: continue
                x = self.pending.setdefault(dev, [0, 0]); x[0] += da; x[1] += db_
                if p and 0 < now - p[0] < 60: rates[dev] = (da / (now - p[0]), db_ / (now - p[0]))
            self.prev, self.rates, self.dump, self.stamp = cur, rates, dump, now
        try: self.sample_proxy(now)
        except Exception as e: self.using = {}; print('proxy:', type(e).__name__, e, file=sys.stderr, flush=True)

    def sample_proxy(self, now):
        """Who is on the Telegram proxy. Scanners do not count: the proxy hands them to a website, byte for byte."""
        conns, sites = proxy_sockets(); home = ENDPOINT.split(':')[0]; ids = {d['ip']: d['id'] for d in load()['devices']}; old, self.socks = self.socks, {}; using = {}
        if any(k.startswith(home + ':') and k not in self.who for k in conns): nat = nat_sources()
        else: nat = {}
        names = {}
        for k, (up, down) in conns.items():
            if up < 600 or any(abs(up - sent) <= 64 for _, sent in sites.values()): continue
            ip, port = k.rsplit(':', 1); who = self.who.get(k)
            if not who: ip = nat.get(port, ip) if ip == home else ip; who = 'dev:' + ids[ip] if ip in ids else ip
            names[k] = who; self.socks[k] = (now, up, down); p = old.get(k, (None, 0, 0)); du, dd = max(0, up - p[1]), max(0, down - p[2])
            u = using.setdefault(who, dict(conns=0, up=0, down=0)); u['conns'] += 1
            if p[0] and 0 < now - p[0] < 60: u['up'] += du / (now - p[0]); u['down'] += dd / (now - p[0])
            x = self.pending.setdefault('telegram', [0, 0]); x[0] += du; x[1] += dd
            c = self.crowd.setdefault(who, [0, 0, 0]); c[0] += du; c[1] += dd; c[2] = int(now)
        self.who, self.using = names, using

    def flush(self):
        global TZ
        TZ = utc_offset()
        with lock: todo, self.pending = self.pending, {}; crowd, self.crowd = self.crowd, {}; counters = json.dumps(self.prev)
        now = int(time.time()); slot = now // 300 * 300; day = time.strftime('%Y-%m-%d', time.gmtime(now + TZ)); c = db()
        for dev, (u, d) in todo.items():
            if u or d:
                c.execute('insert into usage values(?,?,?,?) on conflict do update set up=up+excluded.up, down=down+excluded.down', (slot, dev, u, d))
                c.execute('insert into daily values(?,?,?,?) on conflict do update set up=up+excluded.up, down=down+excluded.down', (day, dev, u, d))
        for who, (u, d, last) in crowd.items(): c.execute('insert into people values(?,?,?,?,?) on conflict do update set up=up+excluded.up, down=down+excluded.down, last=excluded.last', (who, day, u, d, last))
        c.execute('delete from people where last<?', (now - 30 * 86400,))
        c.execute("insert or replace into kv values('counters',?)", (counters,))
        c.execute('delete from usage where ts<?', (now - 40 * 86400,)); c.execute('delete from sessions where seen<?', (now - SESSION_DAYS * 86400,))
        c.commit(); c.close()

    def run(self):
        flushed = time.time()
        while True:
            try:
                self.sample()
                if time.time() - flushed > 60: self.flush(); flushed = time.time()
            except Exception as e: print('sampler:', type(e).__name__, e, file=sys.stderr, flush=True)
            self.wake.wait(2 if time.time() - self.viewed < 20 else 30); self.wake.clear()

    def look(self):
        idle = time.time() - self.viewed > 20; self.viewed = time.time()
        if idle: self.wake.set()


# ---------- API ----------
cache = {}
def cached(key, secs, fn):
    v = cache.get(key)
    if v and time.time() - v[0] < secs: return v[1]
    r = fn(); cache[key] = (time.time(), r); return r

def day_key(offset=0): return time.strftime('%Y-%m-%d', time.gmtime(time.time() + TZ - offset * 86400))

def totals():
    c = db(); today, month = day_key(), day_key()[:7]
    t = {r[0]: r[1:] for r in c.execute('select dev,up,down from daily where day=?', (today,))}
    m = {r[0]: r[1:] for r in c.execute('select dev,sum(up),sum(down) from daily where day like ? group by dev', (month + '-%',))}
    c.close(); return t, m

def proxy_people(st, dump):
    """Everyone on the proxy now or in the last 30 days. People behind one internet connection share an address, so they count as one."""
    def query():
        c = db(); q = {r[0]: r[1:] for r in c.execute('select who, sum(case when day=? then up+down else 0 end), sum(up+down), max(last) from people group by who', (day_key(),))}; c.close(); return q
    with lock: using, crowd = dict(sampler.using), {k: list(v) for k, v in sampler.crowd.items()}
    past = cached('people', 15, query); names = {d['id']: d['name'] for d in st['devices']}; nets = collections.defaultdict(list)
    for d in st['devices']:
        w = (dump or {}).get(d['public'])
        if w and w[0] != '(none)' and time.time() - w[1] < 86400: nets[w[0].rsplit(':', 1)[0]].append(d['name'])
    out = []
    for who in set(using) | set(past) | set(crowd):
        t, m, last = past.get(who, (0, 0, 0)); c = crowd.get(who, (0, 0, 0)); u = using.get(who); dev = who[4:] if who.startswith('dev:') else None
        out.append(dict(name=names.get(dev, 'A deleted device') if dev else None, ip=None if dev else who, near=nets.get(who, []), online=bool(u), conns=u['conns'] if u else 0,
                        up=round(u['up']) if u else 0, down=round(u['down']) if u else 0, today=t + c[0] + c[1], total=m + c[0] + c[1], seen=max(last, c[2])))
    return sorted(out, key=lambda p: (not p['online'], 0 if p['online'] else -p['seen'], p['name'] is None, p['name'] or p['ip']))[:50]

def blocking_summary():
    try:
        s, st = adguard('GET', '/status'), adguard('GET', '/stats')
        bad = st['num_blocked_filtering'] + st.get('num_replaced_safebrowsing', 0)
        return dict(on=s['protection_enabled'], resume=round(s.get('protection_disabled_duration', 0) / 1000), lookups=st['num_dns_queries'], blocked=bad)
    except Exception: return None

def live(_):
    sampler.look(); st = load(); now = time.time(); t, m = cached('totals', 15, totals); devs = []
    with lock: dump, rates, stamp = sampler.dump, dict(sampler.rates), sampler.stamp
    for d in st['devices']:
        w = (dump or {}).get(d['public']); r = rates.get(d['id'], (0, 0)); seen = w[1] if w else 0
        devs.append(dict(id=d['id'], name=d['name'], ip=d['ip'], mode=d['mode'], enabled=d['enabled'], has_key=bool(d.get('private')), created=d['created'],
                         online=bool(seen and now - seen < 185), seen=seen or None, source=w[0].rsplit(':', 1)[0] if w and w[0] != '(none)' else None,
                         up=round(r[0]), down=round(r[1]), today=t.get(d['id'], (0, 0)), month=m.get(d['id'], (0, 0))))
    net = m.get('net', (0, 0))
    return dict(now=now, me=getattr(here, 'ip', None), sampled=stamp, vpn=dump is not None, devices=devs, blocking=cached('blocking', 10, blocking_summary),
                telegram=cached('tg', 10, lambda: active(SERVICES['telegram'])), people=proxy_people(st, dump), month_used=counted(net), quota=QUOTA, counts=COUNTS, city=CFG.get('city'), city_ar=CFG.get('city_ar'))

def history(q):
    rng = q.get('range', 'day'); dev = q.get('device'); now = int(time.time()); out = []; c = db()
    cond, args = (' and dev=?', [dev]) if dev else (" and dev not in ('net','telegram')", [])
    if rng == 'month':
        got = {r[0]: r[1:] for r in c.execute('select day,sum(up),sum(down) from daily where day>=?' + cond + ' group by day', [day_key(29)] + args)}
        for i in range(29, -1, -1): k = day_key(i); out.append(dict(t=k, up=got.get(k, (0, 0))[0], down=got.get(k, (0, 0))[1]))
        step = 86400
    else:
        step, n = (1800, 48) if rng == 'day' else (21600, 28); last = (now + TZ) // step * step - TZ; first = last - (n - 1) * step
        got = {r[0]: r[1:] for r in c.execute(f'select (ts+{TZ})/{step}*{step}-{TZ} b,sum(up),sum(down) from usage where ts>=?' + cond + ' group by b', [first] + args)}
        for i in range(n): k = first + i * step; out.append(dict(t=k, up=got.get(k, (0, 0))[0], down=got.get(k, (0, 0))[1]))
    # start where counting began, so a young history fills the chart from its first bar
    born = c.execute('select min(day) from daily').fetchone()[0] if rng == 'month' else c.execute(f'select (min(ts)+{TZ})/{step}*{step}-{TZ} from usage').fetchone()[0]
    if born is not None: out = [x for x in out if x['t'] >= born] or out[-1:]
    c.close(); return dict(range=rng, step=step, points=out)

def clean_name(v, st, skip=None):
    v = ' '.join(re.sub(r'[\x00-\x1f\x7f]', ' ', str(v or '')).split())
    if not 1 <= len(v) <= 32: raise Oops('Use a name between 1 and 32 characters.')
    if any(d['name'].lower() == v.lower() and d['id'] != skip for d in st['devices']): raise Oops(f'You already have a device called {v}. Pick another name.')
    return v

def find(st, i):
    for d in st['devices']:
        if d['id'] == i: return d
    raise Oops('That device no longer exists.', 404)

def package(st, d):
    text = client_conf(st, d); return dict(id=d['id'], name=d['name'], mode=d['mode'], conf=text, qr=qr(text))

def label_client(ip, name):
    """Keep AdGuard's own device names in step. Never stops a device change from going through."""
    try:
        for c in (adguard('GET', '/clients') or {}).get('clients') or []:
            if ip in (c.get('ids') or []): adguard('POST', '/clients/delete', {'name': c['name']})
        if name: adguard('POST', '/clients/add', dict(name=name, ids=[ip], use_global_settings=True, use_global_blocked_services=True, filtering_enabled=True, safebrowsing_enabled=True, parental_enabled=False, tags=[], upstreams=[], blocked_services=[]))
    except Exception as e: print('client name:', e, file=sys.stderr, flush=True)

def add_device(b):
    with lock:
        st = load(); name = clean_name(b.get('name'), st); mode = 'dns' if b.get('mode') == 'dns' else 'all'
        used = {d['ip'] for d in st['devices']} | {SERVER_IP}
        ip = next((str(h) for h in SUBNET.hosts() if str(h) not in used), None)
        if not ip: raise Oops('There is no room for another device. Delete one first.')
        k = genkey(); d = dict(id=secrets.token_hex(6), name=name, ip=ip, mode=mode, enabled=True, private=k, public=pubkey(k), psk=genpsk(), created=int(time.time()))
        st['devices'].append(d); save(st)
        label_client(ip, name)
        return package(st, d)

def change_device(i, action, b):
    with lock:
        st = load(); d = find(st, i)
        if action == 'config': return package(st, d)
        if action in ('pause', 'newkey', 'delete') and d['ip'] == getattr(here, 'ip', None):
            raise Oops(f'You are using {d["name"]} right now, so this would cut you off. Open the dashboard on another device to do it.', 409)
        if action == 'rename': d['name'] = clean_name(b.get('name'), st, i)
        elif action == 'pause': d['enabled'] = False
        elif action == 'resume': d['enabled'] = True
        elif action == 'newkey':
            k = genkey(); d.update(private=k, public=pubkey(k), psk=genpsk(), enabled=True)
            if b.get('mode') in ('all', 'dns'): d['mode'] = b['mode']
        elif action == 'delete': st['devices'].remove(d)
        else: raise Oops('Unknown action.', 404)
        sampler.sample(); save(st)
        if action in ('rename', 'delete'): label_client(d['ip'], d['name'] if action == 'rename' else None)
        return package(st, d) if action == 'newkey' else {'ok': True}

def blocking(_):
    s = adguard('GET', '/stats'); f = adguard('GET', '/filtering/status'); rules = f.get('user_rules') or []
    pairs = lambda k, n: [dict(name=a, count=b) for x in (s.get(k) or [])[:n] for a, b in x.items()]
    names = {d['ip']: d['name'] for d in load()['devices']}
    return dict(summary=blocking_summary(), top=pairs('top_blocked_domains', 8), hours=s.get('blocked_filtering') or [], hours_all=s.get('dns_queries') or [], units=s.get('time_units'),
                clients=[dict(name=names.get(c['name'], c['name']), count=c['count']) for c in pairs('top_clients', 20) if c['name'] in names],
                allowed=[m[1] for r in rules if (m := re.match(r'^@@\|\|([^\^/]+)\^', r))], blocked=[m[1] for r in rules if (m := re.match(r'^\|\|([^\^/]+)\^$', r))],
                lists=[dict(name=x['name'], rules=x['rules_count']) for x in f.get('filters') or [] if x['enabled']])

def lookups(q):
    p = {'limit': '60'}
    if q.get('blocked') == '1': p['response_status'] = 'blocked'
    if q.get('search'): p['search'] = str(q['search'])[:100]
    names = {d['ip']: d['name'] for d in load()['devices']}
    data = (adguard('GET', '/querylog?' + urllib.parse.urlencode(p)) or {}).get('data') or []
    return dict(items=[dict(time=x['time'], name=x['question']['name'], device=names.get(x['client'], x['client']), blocked=x['reason'].startswith('Filtered'),
                            why='Dangerous site' if 'SafeBrowsing' in x['reason'] else None) for x in data])

def set_protection(b):
    mins = b.get('minutes'); body = {'enabled': bool(b.get('on'))}
    if not body['enabled'] and isinstance(mins, int) and 0 < mins <= 1440: body['duration'] = mins * 60000
    adguard('POST', '/protection', body); cache.pop('blocking', None); return {'ok': True}

def set_site(b):
    name = str(b.get('domain', '')).strip().lower(); name = re.sub(r'^[a-z]+://', '', name).split('/')[0].split(':')[0].strip('.')
    if not DOMAIN.match(name): raise Oops('Enter a site like example.com.')
    with lock:
        rules = adguard('GET', '/filtering/status').get('user_rules') or []; keep = [r for r in rules if r not in (f'@@||{name}^', f'@@||{name}^$important', f'||{name}^')]
        if b.get('rule') == 'allow': keep.append(f'@@||{name}^$important')
        elif b.get('rule') == 'block': keep.append(f'||{name}^')
        elif b.get('rule') != 'none': raise Oops('Unknown rule.')
        adguard('POST', '/filtering/set_rules', {'rules': keep})
    return {'ok': True, 'domain': name}

def server(_):
    m = totals()[1].get('net', (0, 0)); c = db(); first = c.execute('select min(day) from daily').fetchone()[0]; c.close()
    return dict(machine(), services={k: active(u) for k, u in SERVICES.items()}, month_used=counted(m), quota=QUOTA, counts=COUNTS, counting_since=first, endpoint=ENDPOINT, city=CFG.get('city'), city_ar=CFG.get('city_ar'))

def service_restart(b):
    if b.get('service') not in SERVICES: raise Oops('Unknown service.', 404)
    if b['service'] == 'vpn': threading.Timer(1, lambda: restart(SERVICES['vpn'])).start()   # answer first: this connection runs through it
    else: restart(SERVICES[b['service']])
    cache.clear(); return {'ok': True}

def do_reboot(_): threading.Timer(1, reboot).start(); return {'ok': True}
def telegram(_): l = telegram_link(); return dict(link=l, qr=qr(l), running=active(SERVICES['telegram']))


# ---------- login ----------
def pw_hash(pw, salt): return hashlib.scrypt(pw.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1, dklen=32).hex()
def pw_ok(pw):
    a = json.load(open(os.path.join(DATA, 'login.json'))); return hmac.compare_digest(pw_hash(pw, a['salt']), a['hash'])
def set_password(pw):
    salt = secrets.token_hex(16); write_private(os.path.join(DATA, 'login.json'), json.dumps(dict(salt=salt, hash=pw_hash(pw, salt))))
token_hash = lambda t: hashlib.sha256(t.encode()).hexdigest()
fails, login_lock = [], threading.Lock()

def check_password(pw, wrong, known=True):
    """The only way a password is checked: one at a time, and six wrong ones in five minutes stop everyone's tries."""
    with login_lock:
        now = time.time(); fails[:] = [f for f in fails if now - f < 300]
        if len(fails) >= 6: raise Oops('Too many wrong passwords. Wait five minutes, then try again.', 429)
        if not (pw_ok(str(pw)[:200]) and known): fails.append(now); raise wrong
        fails.clear()

def login(b):
    check_password(b.get('password', ''), Oops('That username or password is not right.', 401), str(b.get('user', '')).strip().lower() == 'admin')
    t = secrets.token_urlsafe(32); c = db(); c.execute('insert into sessions values(?,?)', (token_hash(t), int(time.time()))); c.commit(); c.close(); return t

def session_ok(t):
    if not t: return False
    c = db(); h = token_hash(t); r = c.execute('select seen from sessions where hash=?', (h,)).fetchone(); now = int(time.time()); ok = bool(r and now - r[0] < SESSION_DAYS * 86400)
    if ok and now - r[0] > 3600: c.execute('update sessions set seen=? where hash=?', (now, h)); c.commit()
    c.close(); return ok

def change_password(b):
    check_password(b.get('current', ''), Oops('Your current password is not right.', 403))
    new = str(b.get('new', ''))
    if not 12 <= len(new) <= 200: raise Oops('Use at least 12 characters for the new password.')
    set_password(new); c = db(); c.execute('delete from sessions'); c.commit(); c.close()
    try: os.remove(os.path.join(DATA, 'first-password'))   # what "my-vpn show" prints until you choose your own
    except FileNotFoundError: pass
    return {'ok': True}


GET = {'live': live, 'history': history, 'blocking': blocking, 'lookups': lookups, 'server': server, 'telegram': telegram}
POST = {'devices': add_device, 'protection': set_protection, 'site': set_site, 'restart': service_restart, 'reboot': do_reboot, 'password': change_password}
STATIC = {'/': ('index.html', 'text/html; charset=utf-8'), '/app.js': ('app.js', 'text/javascript; charset=utf-8'), '/theme.js': ('theme.js', 'text/javascript; charset=utf-8'), '/style.css': ('style.css', 'text/css; charset=utf-8'),
          '/icon.svg': ('icon.svg', 'image/svg+xml'), '/icon.png': ('icon.png', 'image/png'), '/kufi-arabic.woff2': ('kufi-arabic.woff2', 'font/woff2'), '/dmsans-latin.woff2': ('dmsans-latin.woff2', 'font/woff2'), '/app.webmanifest': ('app.webmanifest', 'application/manifest+json')}


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'; server_version = 'panel'; sys_version = ''; timeout = 60
    def log_message(self, *a): pass

    def send(self, code, body, ctype='application/json', cookie=None):
        if not isinstance(body, bytes): body = json.dumps(body, separators=(',', ':')).encode()
        self.send_response(code); h = self.send_header
        h('Content-Type', ctype); h('Content-Length', str(len(body))); h('Cache-Control', 'no-store' if ctype == 'application/json' else 'public, max-age=31536000, immutable' if ctype == 'font/woff2' else 'no-cache')
        h('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
        h('X-Content-Type-Options', 'nosniff'); h('Referrer-Policy', 'no-referrer'); h('X-Frame-Options', 'DENY')
        if cookie is not None: h('Set-Cookie', cookie)
        self.end_headers()
        if self.command != 'HEAD': self.wfile.write(body)

    def token(self):
        try: m = http.cookies.SimpleCookie(self.headers.get('Cookie', '')).get('panel'); return m.value if m else None
        except http.cookies.CookieError: return None

    def cookie(self, t, age): return f'panel={t}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}' + ('; Secure' if SECURE else '')

    def guard(self, fn):
        here.ip = self.headers.get('X-Real-IP') if BEHIND_PROXY else self.client_address[0]
        try: fn()
        except Oops as e: self.send(e.code, {'error': str(e)})
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True
        except Exception as e:
            print(self.path.split('?')[0], type(e).__name__, e, file=sys.stderr, flush=True)
            self.send(500, {'error': 'The server could not do that. Check the Server page, then try again.'})

    def do_GET(self): self.guard(self.get)
    do_HEAD = do_GET
    def do_POST(self): self.guard(self.post)

    def get(self):
        u = urllib.parse.urlsplit(self.path)
        if u.path in STATIC:
            f, c = STATIC[u.path]
            with open(os.path.join(HERE, 'static', f), 'rb') as x: return self.send(200, x.read(), c)
        if not u.path.startswith('/api/'): raise Oops('Not found.', 404)
        if not session_ok(self.token()): raise Oops('Log in to continue.', 401)
        fn = GET.get(u.path[5:])
        if not fn: raise Oops('Not found.', 404)
        self.send(200, fn(dict(urllib.parse.parse_qsl(u.query))))

    def post(self):
        n = int(self.headers.get('Content-Length') or 0)
        if not 0 <= n <= 8192: self.close_connection = True; raise Oops('That request is too large.', 413)
        raw = self.rfile.read(n)
        if self.headers.get('Origin') != ORIGIN or not self.headers.get('Content-Type', '').startswith('application/json'): raise Oops('Open the dashboard at its own address.', 403)
        try: b = json.loads(raw or b'{}'); assert isinstance(b, dict)
        except (ValueError, AssertionError): raise Oops('That request was not readable.')
        p = self.path.split('?')[0]
        if p == '/api/login': return self.send(200, {'ok': True}, cookie=self.cookie(login(b), SESSION_DAYS * 86400))
        if not session_ok(self.token()): raise Oops('Log in to continue.', 401)
        if p == '/api/logout':
            c = db(); c.execute('delete from sessions where hash=?', (token_hash(self.token()),)); c.commit(); c.close()
            return self.send(200, {'ok': True}, cookie=self.cookie('', 0))
        m = re.match(r'^/api/devices/([0-9a-f]{12})/([a-z]+)$', p)
        if m: return self.send(200, change_device(m[1], m[2], b))
        fn = POST.get(p[5:]) if p.startswith('/api/') else None
        if not fn: raise Oops('Not found.', 404)
        self.send(200, fn(b))


class Web(http.server.ThreadingHTTPServer):
    daemon_threads = True
    def server_bind(self): socketserver.TCPServer.server_bind(self); self.server_name, self.server_port = HOST, PORT   # skips a slow name lookup


sampler = None
def main():
    global sampler
    os.umask(0o077); init_db(); sampler = Sampler(); sampler.start(); threading.stack_size(512 * 1024)
    s = Web((HOST, PORT), Handler)
    print('ready', flush=True)
    try: s.serve_forever()
    finally: sampler.flush()

if __name__ == '__main__':
    import signal; signal.signal(signal.SIGTERM, lambda *_: sys.exit(0)); main()
