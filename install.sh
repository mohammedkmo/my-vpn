#!/bin/bash
# My VPN: one command for a private VPN, ad blocking, a Telegram proxy and a dashboard.
# Works on any Ubuntu 22.04+ or Debian 12+ server, from any provider. Safe to run again: it updates and keeps your keys.
# Prints no passwords, keys or links. Run "sudo my-vpn show" afterwards to see them.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
umask 022

say() { printf '\n==> %s\n' "$*"; }
die() { printf '\nStopped: %s\n' "$*" >&2; exit 1; }
usage() { cat <<'U'
Usage: sudo ./install.sh [options]
  --city NAME        where the server is, shown on the dashboard, such as "Frankfurt"
  --city-ar NAME     the same city in Arabic, for the Arabic dashboard
  --timezone ZONE    your own time zone, such as Asia/Baghdad (default: the server's)
  --allowance GB     monthly data in your server plan, to show how much is left
  --counts WHAT      what your provider counts: "out" for only outgoing data, or "both" (default)
  --device NAME      name of your first device (default: Phone)
  --front SITE       website the Telegram proxy looks like (default: www.microsoft.com)
  --address IP       public IPv4 address, if it cannot be found by itself
U
}
CITY= CITY_AR= ZONE= ALLOWANCE= COUNTS= DEVICE=Phone FRONT=www.microsoft.com ADDRESS=
while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0;;
    --city|--city-ar|--timezone|--allowance|--counts|--device|--front|--address) [ $# -ge 2 ] || die "$1 needs a value.";;
    *) usage >&2; die "unknown option $1";;
  esac
  case "$1" in --city) CITY=$2;; --city-ar) CITY_AR=$2;; --timezone) ZONE=$2;; --allowance) ALLOWANCE=$2;; --counts) COUNTS=$2;; --device) DEVICE=$2;; --front) FRONT=$2;; --address) ADDRESS=$2;; esac
  shift 2
done

# ---- checks: nothing on the server is changed before these pass
[ "$(id -u)" = 0 ] || die "run it as root: sudo ./install.sh"
. /etc/os-release
case "$ID" in
  ubuntu) dpkg --compare-versions "$VERSION_ID" ge 22.04 || die "this needs Ubuntu 22.04 or newer.";;
  debian) dpkg --compare-versions "${VERSION_ID:-99}" ge 12 || die "this needs Debian 12 or newer.";;
  *) die "this needs Ubuntu or Debian. This server runs ${PRETTY_NAME:-something else}.";;
esac
[ -d /run/systemd/system ] || die "this server does not use systemd."
case "$(dpkg --print-architecture)" in amd64|arm64) ;; *) die "this processor type is not supported.";; esac
[[ -z "$ALLOWANCE" || "$ALLOWANCE" =~ ^[0-9]{1,7}$ ]] || die "--allowance is a number of GB, such as 1000."
[[ -z "$COUNTS" || "$COUNTS" = out || "$COUNTS" = both ]] || die "--counts is out or both."
[[ "$FRONT" =~ ^[a-z0-9.-]+\.[a-z]+$ ]] || die "--front is a website name, such as www.microsoft.com."
[ -z "$ZONE" ] || [ -f "/usr/share/zoneinfo/$ZONE" ] || [ ! -d /usr/share/zoneinfo ] || die "unknown time zone $ZONE. Use a name like Europe/Berlin."
AGAIN=; [ -f /etc/my-vpn.json ] && AGAIN=1
apt_get() { apt-get -o DPkg::Lock::Timeout=300 -qq "$@"; }
command -v ss >/dev/null && command -v ip >/dev/null || { apt_get update; apt_get -y install iproute2 >/dev/null; }   # the checks below need these
if [ -z "$AGAIN" ]; then
  [ ! -e /etc/wireguard/wg0.conf ] || die "this server already has a WireGuard VPN (/etc/wireguard/wg0.conf). Use a fresh server so nothing of yours is replaced."
  busy() { ss -H "$@" 2>/dev/null | grep -q .; }
  ! busy -lnt 'sport = :443' || die "port 443 is in use, probably by a website. The Telegram proxy needs it, so use a fresh server."
  ! busy -lnu 'sport = :51820' || die "UDP port 51820 is in use."
  ! ss -Hlnu 'sport = :53' | awk '{print $4}' | grep -qE '^(0\.0\.0\.0|\*|\[::\]):' || die "this server already runs a DNS server on port 53."
  ! ip -4 route | grep -q '^10\.66\.0\.' || die "the network 10.66.0.0/24 is already used on this server."
fi

say "Installing system packages"
apt_get update
apt_get -y install wireguard-tools iptables iproute2 procps qrencode conntrack curl ca-certificates python3 tzdata bind9-dnsutils unattended-upgrades >/dev/null
if [ -z "$AGAIN" ]; then
  modprobe wireguard 2>/dev/null || true
  ip link add myvpn-test type wireguard 2>/dev/null && ip link del myvpn-test || die "the server's kernel has no WireGuard. Some very cheap container servers cannot run a VPN: pick a normal virtual server (KVM)."
fi
[ -z "$ZONE" ] || [ -f "/usr/share/zoneinfo/$ZONE" ] || die "unknown time zone $ZONE. Use a name like Europe/Berlin."

if [ -z "$ADDRESS" ] && [ -z "$AGAIN" ]; then
  for u in https://checkip.amazonaws.com https://api.ipify.org https://ipv4.icanhazip.com; do ADDRESS=$(curl -4 -fsS -m 8 "$u" 2>/dev/null | tr -d '[:space:]') && [ -n "$ADDRESS" ] && break; done
  [ -n "$ADDRESS" ] || die "could not find this server's public IPv4 address. Add --address 203.0.113.5 with your own."
fi
[ -z "$ADDRESS" ] || python3 -I -c 'import ipaddress,sys; ipaddress.IPv4Address(sys.argv[1])' "$ADDRESS" 2>/dev/null || die "$ADDRESS is not an IPv4 address."

# small servers need some swap
if [ "$(awk '/MemTotal/{print $2}' /proc/meminfo)" -lt 1000000 ] && [ "$(wc -l < /proc/swaps)" -lt 2 ] && [ ! -e /swapfile ] && ! systemd-detect-virt -cq; then
  say "Adding 1 GB of swap, because this server is small"
  (umask 077; fallocate -l 1G /swapfile && mkswap /swapfile >/dev/null) && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

say "Setting up the VPN"
printf 'net.ipv4.ip_forward=1\nnet.ipv4.ip_nonlocal_bind=1\n' > /etc/sysctl.d/99-my-vpn.conf
sysctl -q -p /etc/sysctl.d/99-my-vpn.conf
install -d -m 755 /opt/my-vpn /opt/my-vpn/static
install -d -m 700 /var/lib/my-vpn /etc/wireguard
install -m 644 panel/panel.py panel/cli.py /opt/my-vpn/
install -m 644 panel/static/* /opt/my-vpn/static/
install -m 755 server/my-vpn server/my-vpn-firewall server/my-vpn-update /usr/local/sbin/
install -m 644 server/*.service server/*.timer /etc/systemd/system/
install -D -m 644 server/wg-quick-my-vpn.conf /etc/systemd/system/wg-quick@wg0.service.d/my-vpn.conf
python3 -I - "$ADDRESS" "$CITY" "$CITY_AR" "$ZONE" "$ALLOWANCE" "$COUNTS" "$(timedatectl show -p Timezone --value 2>/dev/null || echo UTC)" <<'PY'
import json, os, sys
p = '/etc/my-vpn.json'; c = json.load(open(p)) if os.path.exists(p) else {}
for k, v in zip(('address', 'city', 'city_ar', 'timezone', 'allowance_gb', 'counts'), sys.argv[1:7]):
    if v: c[k] = int(v) if k == 'allowance_gb' else v
c.setdefault('timezone', sys.argv[7] or 'UTC')
with open(p + '.new', 'w') as f: json.dump(c, f, indent=1, ensure_ascii=False)
os.replace(p + '.new', p)
PY
my-vpn setup "$DEVICE"
systemctl daemon-reload
systemctl enable -q my-vpn-firewall wg-quick@wg0
my-vpn-firewall up || die "the server refused a firewall rule, so the VPN was not started."   # not a restart: that would drop connected devices
systemctl start my-vpn-firewall
systemctl is-active -q wg-quick@wg0 || systemctl start wg-quick@wg0

say "Setting up ad blocking and the Telegram proxy"
for u in mtg adguard; do id $u >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin $u; done
install -d -o adguard -g adguard -m 700 /var/lib/adguardhome
my-vpn-update --install
if [ ! -f /etc/mtg.toml ]; then
  (umask 077; printf 'secret = "%s"\nbind-to = "0.0.0.0:443"\nprefer-ip = "only-ipv4"\nconcurrency = 512\npublic-ipv4 = "%s"\n' "$(mtg generate-secret --hex "$FRONT")" "$ADDRESS" > /etc/mtg.toml)
  chown root:mtg /etc/mtg.toml; chmod 640 /etc/mtg.toml
fi
systemctl enable -q mtg adguardhome my-vpn-panel
systemctl restart mtg adguardhome
my-vpn setup-blocking
systemctl restart my-vpn-panel

say "Turning on automatic updates"
AT=$(python3 -I - <<'PY'
import datetime, json, zoneinfo
z = zoneinfo.ZoneInfo(json.load(open('/etc/my-vpn.json'))['timezone'])
print(datetime.datetime.now(z).replace(hour=4, minute=0).astimezone().strftime('%H:%M'))
PY
)
cat > /etc/apt/apt.conf.d/52my-vpn <<A
// restart when an update needs it, at 04:00 in your own time zone
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-WithUsers "true";
Unattended-Upgrade::Automatic-Reboot-Time "$AT";
A
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
systemctl enable -q --now my-vpn-update.timer

say "Checking everything"
my-vpn check || die "something is not working yet. The lines above say what. Fix it, then run this again."
cat <<'DONE'

Your VPN is ready. Two things are left:

 1. If your provider has a firewall, open UDP port 51820 and TCP port 443 in it.
 2. Run this yourself, in your own terminal, to see your QR code, password and Telegram link:

      sudo my-vpn show

    It shows secrets, so do not paste what it prints into a chat.
DONE
