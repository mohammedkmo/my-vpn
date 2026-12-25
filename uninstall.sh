#!/bin/bash
# Removes My VPN, with all its devices, keys, settings and history. System packages and swap stay.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run it as root: sudo ./uninstall.sh --yes" >&2; exit 1; }
[ -f /etc/my-vpn.json ] || { echo "My VPN is not installed here." >&2; exit 1; }
[ "${1:-}" = --yes ] || { echo "This deletes the VPN, every device, key and setting. Nothing can bring them back."; echo "To go ahead: sudo ./uninstall.sh --yes"; exit 1; }
systemctl disable -q --now my-vpn-update.timer my-vpn-panel mtg adguardhome wg-quick@wg0 my-vpn-firewall || true
/usr/local/sbin/my-vpn-firewall down || true
rm -f /etc/systemd/system/{my-vpn-panel,my-vpn-firewall,my-vpn-update,mtg,adguardhome}.service /etc/systemd/system/my-vpn-update.timer
rm -rf /etc/systemd/system/wg-quick@wg0.service.d/my-vpn.conf; rmdir /etc/systemd/system/wg-quick@wg0.service.d 2>/dev/null || true
rm -f /etc/my-vpn.json /etc/mtg.toml /etc/wireguard/wg0.conf /etc/sysctl.d/99-my-vpn.conf /etc/apt/apt.conf.d/52my-vpn
rm -f /usr/local/bin/mtg /usr/local/bin/mtg.old /usr/local/sbin/{my-vpn,my-vpn-firewall,my-vpn-update}
rm -rf /opt/my-vpn /opt/adguardhome /var/lib/my-vpn /var/lib/adguardhome
for u in mtg adguard; do userdel $u 2>/dev/null || true; done
systemctl daemon-reload
sysctl -q -w net.ipv4.ip_nonlocal_bind=0
echo "Removed. Traffic forwarding stays on until the next restart, in case something else uses it."
