# WiFiniMikay V1.1

**Cloud & Offline Piso WiFi System** for MikroTik RouterOS and NodeMCU (ESP8266).

- **Dashboard**: https://wifinimikay.org
- **Version**: `V1.1`

## 1. Wiring Diagram

![WiFiniMikay Hardware Wiring Diagram](assets/wiring-diagram.jpg)

## 2. How to Flash

![WiFiniMikay NodeMCU Flashing Guide](assets/flashing-guide.jpg)

## 3. MikroTik Setup Guide

![WiFiniMikay MikroTik Setup Guide](assets/mikrotik-guide.jpg)

1. **API-SSL**: **IP → Services** → enable `api-ssl` on port `8729`.
2. **API User**: **System → Users** → add `vendo-api` (group `full`).
3. **Walled Garden**: **IP → Hotspot → Walled Garden** → allow `wifinimikay.org`.
4. **NodeMCU Bypass**: **IP → DHCP Server → Leases** → Make Static, then **IP → Hotspot → IP Bindings** → `bypassed`.
5. **Portal**: Upload `hotspot/login.html` to your MikroTik `hotspot/` folder (set `WFM_KEY` and your NodeMCU IP).

## 4. Quick Setup

1. **Flash NodeMCU**: Download `WiFiniMikayFlasher.exe` (`V1.6.9`), select your COM port, and click **Flash Now**. Copy the **NodeMCU MAC** shown.
2. **Connect WiFi**: Connect to **`WiFiniMikay-Setup`** (password: `12345678`), open `http://192.168.4.1/config` (`admin` / `admin`), select your Hotspot SSID, paste your **API Key**, and click **Save & Reboot**.

![NodeMCU Admin Login](docs/nodemcu-login.png)
![NodeMCU Configuration Guide](docs/nodemcu-config-guide.jpg)
3. **MikroTik**:
   - **IP → Hotspot → IP Bindings**: Bypass your NodeMCU MAC.
   - **IP → Hotspot → Walled Garden**: Allow `wifinimikay.org`.
   - **Hotspot Portal**: Upload `portal/login.html` to your MikroTik `hotspot/` folder.
4. **Bind License**: In **Dashboard → Licenses**, click **Assign NodeMCU** and enter your NodeMCU MAC.

## 5. Auto-Cleanup Script (MikroTik Scheduler)

In WinBox **System → Scheduler → +** (Interval: `01:00:00`), paste in **On Event**:

```routeros
/ip hotspot user remove [find where comment~"WiFiniMikay" && uptime>=limit-uptime && limit-uptime>0s]
/ip hotspot user remove [find where comment~"WiFiniMikay" && uptime=0s && disabled=no]
```

## 6. How to Bind Your NodeMCU License

You **do not** type the license key into the NodeMCU — it is bound by **MAC address**:

1. After flashing with `WiFiniMikayFlasher.exe`, copy the **NodeMCU MAC** (e.g. `08:F9:E0:66:EB:9D`).
2. Log in to **https://wifinimikay.org** → **Licenses**.
3. Click **Assign NodeMCU** on an `available` license and paste your **NodeMCU MAC**.
4. Your NodeMCU will automatically show **Online** with its **Local IP** within 30 seconds.
5. Copy that **Local IP** and update `VENDO_IP` in `portal/login.html` (e.g. `const VENDO_IP = "http://10.0.0.50";`).


---

## MikroTik Hotspot Full Setup Guide

### 1. Upload Captive Portal Files
Before uploading, open `hotspot/login.html` and update:
- `WFM_KEY` with your API key from `https://wifinimikay.org/dashboard?page=licenses`
- `http://10.0.0.254` with your NodeMCU's local IP address (e.g., `http://10.0.0.50`)

Then upload all files from the `hotspot/` folder (`login.html`, `status.html`, `logout.html`, `alogin.html`, `redirect.html`, `rlogin.html`) to your MikroTik router's `hotspot/` (or `flash/hotspot/`) directory via Winbox → **Files**.

### 2. Server Profile Login Settings
In Winbox → **IP → Hotspot → Server Profiles** → open your active profile → **Login** tab:
- Check **HTTP PAP**
- Uncheck **Cookie**, **MAC Cookie**, and **HTTP CHAP** (so **Pause / Disconnect** stays paused and doesn't auto-reconnect).

![MikroTik Hotspot Login Settings](docs/mikrotik-login-settings.png)

### 3. Enable Telnet, Firewall & Walled Garden
Run the following in **Winbox → New Terminal**:

```routeros
# Enable Telnet for NodeMCU local LAN crediting
/ip service set telnet disabled=no port=23 address=""
/ip firewall filter add chain=input protocol=tcp dst-port=23 src-address=10.0.0.0/24 action=accept place-before=0 comment="Allow NodeMCU Telnet"

# Walled Garden for WiFiniMikay Cloud & NodeMCU
/ip hotspot walled-garden add dst-host=wifinimikay.org action=allow comment="WiFiniMikay Cloud"
/ip hotspot walled-garden add dst-host=*.wifinimikay.org action=allow comment="WiFiniMikay Cloud Wildcard"
/ip hotspot walled-garden ip add dst-address=10.0.0.254 action=accept comment="WiFiniMikay NodeMCU"
```

### 4. Auto-Delete Expired Hotspot Users (Scheduler Script)
Run this in **Winbox → New Terminal** to automatically remove `WiFiniMikay-Offline` users once their time ends (`uptime >= limit-uptime`):

```routeros
/system scheduler add name=wfm-cleanup interval=1m on-event=":foreach u in=[/ip hotspot user find comment=\"WiFiniMikay-Offline\"] do={ :local lim [/ip hotspot user get \$u limit-uptime]; :local up [/ip hotspot user get \$u uptime]; :if (\$lim != \"\" && \$up >= \$lim) do={ /ip hotspot user remove \$u } }"
```

### 5. Multi-Vendo Setup (Optional)
If you have 2 or more NodeMCU vendos on the same MikroTik Hotspot:
1. Edit the `VENDOS` array in `hotspot_multivendo/login.html` with each vendo's name and static IP, then upload `hotspot_multivendo/` to your MikroTik `hotspot/` folder.
2. Give each NodeMCU a static IP in **IP → DHCP Server → Leases → Make Static**, bypass them in **IP → Hotspot → IP Bindings** (`type=bypassed`), and allow them in Walled Garden:

```routeros
/ip hotspot walled-garden ip add dst-address=10.0.0.254 action=accept comment="Vendo 1"
/ip hotspot walled-garden ip add dst-address=10.0.0.253 action=accept comment="Vendo 2"
```
