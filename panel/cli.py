"""The my-vpn command. "show", "add", "telegram" and "password" print secrets, for the person at the keyboard only."""
import json, os, secrets, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.umask(0o077)
import panel as p

HELP = """My VPN

  sudo my-vpn show         QR code for your first device, dashboard login and Telegram link
  sudo my-vpn add NAME     add a device and show its QR code
  sudo my-vpn telegram     Telegram proxy link and QR code
  sudo my-vpn password     make a new dashboard password
  sudo my-vpn check        see if everything works (prints no secrets)
  sudo my-vpn update       update the VPN's own programs now
"""
at = lambda name: os.path.join(p.DATA, name)
def read(path):
    try: return open(path).read().strip()
    except FileNotFoundError: return None
def qr(text): subprocess.run(['qrencode', '-t', 'ANSIUTF8', '-m', '2'], input=text, text=True, check=True)

def setup(name):
    """First run only: the server's keys, the first device and a dashboard password."""
    if not os.path.exists(at('state.json')):
        k = p.genkey(); st = dict(server=dict(private=k, public=p.pubkey(k), port=51820), devices=[])
        d = p.genkey(); st['devices'].append(dict(id=secrets.token_hex(6), name=p.clean_name(name, st), ip='10.66.0.2', mode='all', enabled=True, private=d, public=p.pubkey(d), psk=p.genpsk(), created=int(time.time())))
        p.save(st)
    if not os.path.exists(at('login.json')): new_password()
    p.init_db()

def new_password():
    pw = '-'.join(secrets.token_hex(2) for _ in range(5)); p.set_password(pw); p.write_private(at('first-password'), pw)
    if os.path.exists(at('panel.db')): c = p.db(); c.execute('delete from sessions'); c.commit(); c.close()
    return pw

def setup_blocking():
    """AdGuard Home's first run, through its own API: block lists, private DNS over HTTPS, and a password of its own."""
    import urllib.error, urllib.request
    for _ in range(60):
        try: urllib.request.urlopen(p.ADGUARD + '/', timeout=3); break
        except urllib.error.HTTPError: break
        except OSError: time.sleep(.5)
    if read(at('adguard')): return
    pw = secrets.token_hex(14)
    body = dict(web=dict(ip=p.SERVER_IP, port=3000), dns=dict(ip=p.SERVER_IP, port=53), username='admin', password=pw)
    urllib.request.urlopen(urllib.request.Request(p.ADGUARD + '/control/install/configure', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}), timeout=30).read()
    p.write_private(at('adguard'), 'admin:' + pw)
    for _ in range(40):
        try: p.adguard('GET', '/status'); break
        except Exception: time.sleep(.5)
    lists = 'https://adguardteam.github.io/HostlistsRegistry/assets/filter_%d.txt'
    p.adguard('POST', '/dns_config', dict(upstream_dns=['https://dns.quad9.net/dns-query'], bootstrap_dns=['9.9.9.9', '1.1.1.1'], fallback_dns=['https://cloudflare-dns.com/dns-query'], disable_ipv6=True, cache_size=4194304, ratelimit=0))
    have = {f['url'] for f in p.adguard('GET', '/filtering/status').get('filters') or []}
    for name, n in (('AdGuard DNS filter', 1), ('Malware sites (URLhaus)', 11), ('Phishing sites', 30)):
        if lists % n not in have:
            try: p.adguard('POST', '/filtering/add_url', dict(name=name, url=lists % n, whitelist=False))
            except Exception as e: print(f'The list "{name}" could not be added now ({e}). You can add it later in AdGuard.')
    p.adguard('POST', '/safebrowsing/enable'); p.adguard('PUT', '/querylog/config/update', dict(enabled=True, interval=604800000, anonymize_client_ip=False, ignored=[]))
    for d in p.load()['devices']: p.label_client(d['ip'], d['name'])

def show():
    st = p.load(); first = next((d for d in st['devices'] if d.get('private') and d['enabled']), None)
    if first:
        print(f'\n1. Install the WireGuard app on {first["name"]}, tap +, choose "Create from QR code" and scan this:\n'); qr(p.client_conf(st, first))
    pw = read(at('first-password'))
    print(f'\n2. Turn the VPN on, then open the dashboard: {p.ORIGIN}\n   Username: admin\n   Password: {pw or "the one you chose (sudo my-vpn password makes a new one)"}')
    print(f'\n3. Telegram proxy. Open this link where you use Telegram, with or without the VPN:\n   {p.telegram_link()}')
    print(f'\nMore ad blocking settings, if you ever need them: {p.ADGUARD}\n   Username: admin\n   Password: {(read(at("adguard")) or ":").split(":", 1)[1]}\n\nKeep all of this private: anyone who has it can use your VPN.\n')

def check():
    ok = True
    def line(good, yes, no):
        nonlocal ok; ok &= bool(good); print(('  ok      ' + yes) if good else ('  PROBLEM ' + no))
    def eventually(fn):
        for _ in range(20):
            try:
                if fn(): return True
            except Exception: pass
            time.sleep(1)
        return False
    dig = lambda name: subprocess.run(['dig', '+short', '+time=3', '+tries=1', '@' + p.SERVER_IP, name], capture_output=True, text=True).stdout.strip()
    import urllib.request
    line(p.wg_dump() is not None, 'WireGuard is running on UDP port 51820', 'WireGuard is not running: journalctl -u wg-quick@wg0')
    line(eventually(lambda: urllib.request.urlopen(p.ORIGIN + '/', timeout=3).status == 200), f'The dashboard answers at {p.ORIGIN}, for VPN devices only', 'The dashboard does not answer: journalctl -u my-vpn-panel')
    line(eventually(lambda: dig('example.com')[:1].isdigit()), 'Websites are found', 'Website lookups fail: journalctl -u adguardhome')
    line(eventually(lambda: dig('doubleclick.net') == '0.0.0.0'), 'Ads are blocked', 'Ads are not blocked: the block lists may not have downloaded yet')
    line(eventually(lambda: p.active('mtg')) and subprocess.run(['bash', '-c', 'exec 3<>/dev/tcp/127.0.0.1/443'], capture_output=True).returncode == 0, 'The Telegram proxy is running on TCP port 443', 'The Telegram proxy is not running: journalctl -u mtg')
    line(subprocess.run(['/usr/local/sbin/my-vpn-firewall', 'check']).returncode == 0, 'The firewall rules are in place', 'Some firewall rules are missing: sudo my-vpn-firewall up puts them back')
    seen = [w[1] for w in (p.wg_dump() or {}).values() if w[1]]
    print('  info    ' + ('A device last connected ' + time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime(max(seen))) if seen else 'No device has connected yet'))
    return ok

def main(a):
    c = a[0] if a else 'help'
    if c == 'show': show()
    elif c == 'add' and len(a) > 1:
        d = p.add_device(dict(name=' '.join(a[1:]))); print(f'\nScan this with the WireGuard app on {d["name"]}:\n'); qr(d['conf'])
    elif c == 'telegram': l = p.telegram_link(); qr(l); print(l)
    elif c == 'password': print('New dashboard password for admin:', new_password())
    elif c == 'check': return 0 if check() else 1
    elif c == 'update': return subprocess.run(['/usr/local/sbin/my-vpn-update']).returncode
    elif c == 'setup': setup(a[1] if len(a) > 1 else 'Phone')
    elif c == 'setup-blocking': setup_blocking()
    else: print(HELP); return 0 if c in ('help', '-h', '--help') else 2

try: sys.exit(main(sys.argv[1:]))
except p.Oops as e: sys.exit(str(e))
