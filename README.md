# My VPN

Your own VPN on your own server: WireGuard, ad blocking, a Telegram proxy and a dashboard in English and Arabic. One command sets it up on any Ubuntu or Debian server, from any provider.

[العربية](README.ar.md) | [Website](https://vpn.mohammedk.me)

![The dashboard, with sample data](site/dashboard.jpg)

## Set it up with Claude or ChatGPT

Copy this, paste it into Claude, Claude Code or ChatGPT, and answer its questions.

```text
Help me set up my own private VPN with this open source package:
https://github.com/mohammedkmo/my-vpn

It puts WireGuard, ad blocking, a Telegram proxy and a small dashboard on one server that I own. If you can open links, read its README first. If you cannot, the steps below are enough.

Go one step at a time, in the language I write in, in plain words. Wait for my answer before the next step.

1. Server. Ask if I already have one. Any provider works: DigitalOcean, Hetzner, AWS, Vultr or a server I already have. It needs Ubuntu 22.04 or newer (or Debian 12 or newer), a public IPv4 address, 512 MB of memory or more, and nothing else using port 443. If I have none, help me pick a provider and a city, and tell me the monthly price. I create the account and pay myself.

2. Firewall. If the provider has one, tell me where to open UDP 51820 and TCP 443 for everyone. Leave SSH (TCP 22) as it is. Nothing else needs to be open.

3. Details. Ask which city the server is in, my time zone (such as Asia/Baghdad), and a name for my first device. Then find out how much data a month my server plan includes, and whether the provider counts only outgoing data or both directions. Look it up if you can. If not, tell me where to find it.

4. Connect to the server over SSH. If you can run commands on my computer, show me each one and run it after I agree. If you cannot, give me one command at a time to paste, and tell me what I should see.

5. Install. Run this on the server with my details filled in. Leave out "sudo" if I am logged in as root:

curl -fsSL https://github.com/mohammedkmo/my-vpn/archive/refs/heads/main.tar.gz | tar -xz
cd my-vpn-main
sudo ./install.sh --city "Frankfurt" --timezone "Asia/Baghdad" --device "Phone" --allowance 1000 --counts out

"--allowance" is the monthly data in GB (1 TB is 1000). "--counts" is out or both. If my plan has no limit, or we cannot find it, leave both out.

It takes about two minutes and ends with a list of checks. Every line should say ok.

6. My codes. Tell me to run this myself, in my own terminal: sudo my-vpn show
It prints my QR code, dashboard password and Telegram link. I scan the code with the WireGuard app, turn the VPN on, then open http://10.66.0.1

7. Check. Run: sudo my-vpn check
The last line shows when a device last connected.

Rules for you:
- Never run "my-vpn show", "add", "telegram" or "password" yourself, and never ask me to paste what they print. The same goes for passwords, private keys and QR codes.
- Ask before anything that costs money, deletes something, or changes SSH settings.
- If something fails, read the message and fix the cause. Do not wipe the server or remove other software to get past it.
```

## Set it up yourself

You need a server with Ubuntu 22.04 or newer, or Debian 12 or newer, a public IPv4 address, 512 MB of memory or more, and nothing else on port 443. DigitalOcean, Hetzner, AWS, Vultr or a server you already have all work. Very cheap "container" servers (OpenVZ, LXC) often cannot run a VPN.

1. If your provider has a firewall, open **UDP 51820** and **TCP 443**.
2. On the server:

   ```bash
   curl -fsSL https://github.com/mohammedkmo/my-vpn/archive/refs/heads/main.tar.gz | tar -xz
   cd my-vpn-main
   sudo ./install.sh --city "Frankfurt" --timezone "Europe/Berlin"
   ```

3. See your QR code, dashboard password and Telegram link:

   ```bash
   sudo my-vpn show
   ```

4. Scan the code with the [WireGuard app](https://www.wireguard.com/install/), turn it on, and open <http://10.66.0.1>.

Every option is optional: `--city`, `--city-ar`, `--timezone`, `--allowance` (GB a month in your server plan), `--counts` (`out` if your provider counts only outgoing data, otherwise `both`), `--device`, `--front` (the website the Telegram proxy looks like) and `--address`.

## What you get

- **A VPN** for up to 253 devices. Each can send everything through the server, or use only the ad blocking.
- **Ad blocking** for ads, trackers, malware and phishing sites, with private DNS. Allow or block any site yourself.
- **A Telegram proxy** that works without the VPN and looks like an ordinary website visit.
- **A dashboard** with live speed, data used, blocked ads, who is on the Telegram proxy, and buttons for everything. Only your VPN devices can open it.
- **Automatic updates** for the system and the programs. If an update needs a restart, it happens at 04:00 in your time zone.

## Commands

| Command | What it does |
| --- | --- |
| `sudo my-vpn show` | QR code, dashboard login and Telegram link |
| `sudo my-vpn add NAME` | Add a device |
| `sudo my-vpn telegram` | Telegram link and QR code |
| `sudo my-vpn password` | New dashboard password |
| `sudo my-vpn check` | See if everything works. Prints no secrets |
| `sudo my-vpn update` | Update the proxy and the ad blocker now |

To update My VPN itself, run the download and `sudo ./install.sh` again. Your devices, keys and passwords stay. To remove everything, run `sudo ./uninstall.sh --yes` in the same folder.

## Good to know

- A VPN on your own server hides your traffic from the network you are on and gives you the server's address. It does not make you anonymous: the server is in your name, and your provider can see that it exists.
- Anyone with your QR code or Telegram link can use your server. Share them only with people you trust.
- The dashboard uses plain `http` because it can only be reached through the VPN, which already encrypts it. Browsers may still write "Not secure".
- Looked-up site names stay on your server for 7 days, and the addresses of Telegram proxy users for 30 days, so the dashboard can show them.
- VPN devices cannot reach your provider's private network through the server, only the internet and each other.
- IPv6 traffic goes into the VPN and stops there, so it cannot leak around it.
- Some countries and providers restrict VPNs and proxies. Check the rules that apply to you.

## How it is built

`install.sh` sets up WireGuard, [mtg](https://github.com/9seconds/mtg) and [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome), plus a dashboard written in plain Python and JavaScript with no other packages. The two programs come from their official GitHub releases, at least 5 days after release, and are checked against GitHub's SHA-256. The firewall rules live in their own chains, so your other rules stay as they are.

To see the dashboard with sample data on your own computer:

```bash
DEMO_OPEN=1 python3 tests/demo.py
```

Then open <http://localhost:8899>. `python3 tests/demo.py` in one terminal and `python3 tests/api.py` in another run the API checks.

## Licence

MIT, see [LICENSE](LICENSE). The fonts are DM Sans and Noto Kufi Arabic, under the [SIL Open Font License](licenses/). The website uses [Lucide](https://lucide.dev) icons (ISC). The Claude and ChatGPT names and logos belong to Anthropic and OpenAI. mtg (MIT) and AdGuard Home (GPL-3.0) are downloaded from their makers and are not part of this repository. This project is not connected to WireGuard, Telegram, AdGuard, Anthropic or OpenAI. WireGuard is a registered trademark of Jason A. Donenfeld.
