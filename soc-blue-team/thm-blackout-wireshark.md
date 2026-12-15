# THM - Blackout (Wireshark & PCAP Analysis)

> [!NOTE]
> **Key Takeaway**
>
> Using **Wireshark** to inspect `training.pcapng` and `blackout.pcapng`, we filtered noisy network captures down to **HTTP** traffic, decoded **HTTP Basic Authentication** (`Authorization: Basic` Base64) directly in the packet details pane (`gridops:black0ut`), pivoted on a repeated attacker signature (`User-Agent: GET-Bandits/1.0`) to uncover follow-on C2 check-ins (`/checkin?id=1..6` to `203.0.113.66:8080`), and used **Follow > HTTP Stream** to recover the flag from the C2 JSON response.

---

## Lab Overview

- **Platform / Context:** TryHackMe — Advent of Cyber (Wareville Blackout Investigation)
- **Domain:** Blue Team / Network Traffic Analysis (PCAP Forensics)
- **Tool:** Wireshark (GUI — Display Filters, Packet Details Pane, Follow HTTP Stream)
- **Artefacts:** `training.pcapng`, `blackout.pcapng`

```mermaid
flowchart LR
    A["Raw PCAP<br/>(blackout.pcapng)"] --> B["Display Filter<br/>(http)"]
    B --> C["Spot Anomaly<br/>(POST /admin/blackout)"]
    C --> D["Inspect Packet Details<br/>(Basic Auth & User-Agent)"]
    D --> E["Pivot on Signature<br/>(http.user_agent contains 'GET-Bandits')"]
    E --> F["Follow HTTP Stream<br/>(C2 Check-ins & Flag)"]
```

---

## 1. Core Concepts: Packets, IPs, Protocols & PCAPs

| Concept | Meaning | Role in Investigation |
|---|---|---|
| **Packet** | A single small chunk ("envelope") of data sent across a network. | Large payloads (e.g., web pages) are split across many packets; every attacker command must travel as one or more packets. |
| **IP Address** | Numeric "from" (`Source`) and "to" (`Destination`) postal address on a network (e.g., `10.80.106.200`). | Identifies who sent a command and which target system received it. |
| **Protocol** | Shared language spoken by computers (`HTTP`, `DNS`, `TCP`). | Tells us what kind of traffic we are seeing (`HTTP` = web requests/responses, `DNS` = name-to-IP phone book, `TCP` = reliable transport). |
| **PCAP** | **Packet Capture** — a raw, unedited recording of every packet that crossed a network during a time window. | Acts as CCTV footage for the network; nothing is summarized or hidden. |

---

## 2. Wireshark Basics (`training.pcapng`)

### Three-Pane Layout
1. **Packet List (top):** One row per packet (`No.`, `Time`, `Source`, `Destination`, `Protocol`, `Length`, `Info`).
2. **Packet Details (bottom-left):** Expandable protocol layers for the currently selected packet.
3. **Packet Bytes (bottom-right):** Raw hex/ASCII bytes of the selected packet.

### Essential Techniques Practiced
- **Display Filter (`http`):** Typing `http` in the filter bar (turns green when valid) hides non-HTTP noise without deleting anything from the capture.
- **Follow HTTP Stream:** Right-click an HTTP packet → **Follow > HTTP Stream** to reassemble the full request + response conversation in plain text. In `training.pcapng`, the `<title>` tag contained `welcome`.
- **Inspecting Headers (`User-Agent`):** Identifies the client program. Normal browsers send `Mozilla/5.0 ...`; attackers often leave custom or scripted `User-Agent` strings behind.
- **Decoding HTTP Basic Auth (`Authorization`):**
  - Filter: `http.request.uri == "/login"`
  - Expand **Hypertext Transfer Protocol** → **Authorization**.
  - HTTP Basic Auth encodes `username:password` in **Base64** (encoding, *not* encryption). Wireshark automatically decodes it underneath as `Credentials: townhall:gingerbread`.

---

## 3. Investigating the Blackout (`blackout.pcapng`)

### Step 1: Identify the Attacker's Power-Cut Requests & User-Agent
Filtering `blackout.pcapng` for HTTP traffic (`http`) and focusing on the host interacting with the Power Grid (`10.80.74.54`) reveals traffic from `10.80.106.200`:

- **Frame 55 (`GET /admin`):** Expanding **Hypertext Transfer Protocol** reveals the custom header:
  ```http
  User-Agent: GET-Bandits/1.0
  ```
- **Frame 59:** Server responds `HTTP/1.1 401 UNAUTHORIZED`.

![THM - Blackout (User-Agent GET-Bandits)](../assets/thm-blackout-user-agent-get-bandits.png)

### Step 2: Extract Decoded Login Credentials & Blackout Endpoint
Using the filter `http && ip.addr == 10.80.106.200` (displaying 8 of 197 packets):

| Frame | Time | Source → Destination | Info |
|---|---|---|---|
| `41` | `3.039339` | `10.80.106.200` → `10.80.74.54` | `GET / HTTP/1.1` |
| `45` | `3.048319` | `10.80.74.54` → `10.80.106.200` | `HTTP/1.1 200 OK (text/html)` |
| `55` | `4.060806` | `10.80.106.200` → `10.80.74.54` | `GET /admin HTTP/1.1` |
| `59` | `4.063548` | `10.80.74.54` → `10.80.106.200` | `HTTP/1.1 401 UNAUTHORIZED` |
| `67` | `5.075834` | `10.80.106.200` → `10.80.74.54` | `GET /admin HTTP/1.1` |
| `71` | `5.080187` | `10.80.74.54` → `10.80.106.200` | `HTTP/1.1 200 OK (text/html)` |
| `79` | `6.094497` | `10.80.106.200` → `10.80.74.54` | `POST /admin/blackout` |
| `83` | `6.098085` | `10.80.74.54` → `10.80.106.200` | `HTTP/1.1 200 OK (text/html)` |

- Selecting **Frame 67** and expanding **Authorization** shows:
  - `Authorization: Basic Z3JpZG9wczpibGFjazB1dA==`
  - **Decoded Credentials:** `gridops:black0ut`
- **Frame 79** shows the exact request used to cut the power: `POST /admin/blackout`.

![THM - Blackout (Decoded Basic Auth Credentials)](../assets/thm-blackout-decoded-basic-auth-credentials.jpg)

### Step 3: Pivot on the Repeated Signature (`User-Agent`)
Pivoting across the entire capture using the attacker's signature:

```text
http.user_agent contains "GET-Bandits"
```

This reveals a second set of packets from internal host `10.10.44.77` beaconing to external IP `203.0.113.66` (`Frames 91, 104, 116, 128, 140, 152`) with `GET /checkin?id=1` through `GET /checkin?id=6`:

![THM - Blackout (User-Agent Filter & C2 Checkins)](../assets/thm-blackout-user-agent-filter-c2-checkins.jpg)

### Step 4: Follow HTTP Stream to Recover the Flag
Right-clicking **Frame 152** (`GET /checkin?id=6`) → **Follow > HTTP Stream** (`tcp.stream eq 12`) reveals the full C2 check-in exchange:

```http
GET /checkin?id=6 HTTP/1.1
Host: 203.0.113.66:8080
User-Agent: GET-Bandits/1.0
Accept: */*

HTTP/1.0 200 OK
Server: BaseHTTP/0.6 Python/3.12.3
Date: Mon, 17 Aug 2026 05:20:13 GMT
Content-Type: application/json
Content-Length: 58

{"flag":"THM{REDACTED}","status":"ack"}
```

![THM - Blackout (Follow HTTP Stream Flag)](../assets/thm-blackout-follow-http-stream-flag.png)

---

## 4. Room Questions & Answers

| Task / Question | Answer |
|---|---|
| Single "envelope" of data sent across a network | `packet` |
| Information acting like "from" and "to" address on that envelope | `IP address` |
| Name for a saved recording of network traffic (4 letters) | `PCAP` |
| Display filter showing only web traffic | `http` |
| Packet list column showing which computer a packet was sent to | `Destination` |
| Single word in `<title>` using Follow HTTP Stream (`training.pcapng`) | `welcome` |
| Accepted staff login credentials (`training.pcapng`) | `townhall:gingerbread` |
| Attacker's `User-Agent` (`blackout.pcapng`) | `GET-Bandits/1.0` |
| Page requested by the attacker to cut the power | `/admin/blackout` |
| Credentials used on Wareville Power Grid admin page | `gridops:black0ut` |
| Flag recovered from following the stream | <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{gr1d_g03s_d4rk_1n_w4r3v1ll3}</code></details> |

---

## Remediation & Lessons Learned

- **Eliminate Cleartext HTTP & Basic Auth:** HTTP Basic Authentication sends credentials merely Base64-encoded, not encrypted. Enforce **HTTPS (TLS)** for all admin interfaces and migrate away from static Basic Auth to stronger authentication + MFA.
- **Rotate Compromised Credentials & Restrict Admin Endpoints:** Immediately rotate `gridops` credentials, restrict `/admin` and `/admin/blackout` to management/VPN subnets, and require explicit confirmation/audit logging for destructive grid actions.
- **Investigate Beaconing Host (`10.10.44.77`):** Isolate or inspect `10.10.44.77` for persistence/malware communicating with `203.0.113.66:8080`, and block `203.0.113.66` at the perimeter firewall.
- **Hunt by Repeated Signatures:** Even when an attacker changes source IPs (`10.80.106.200` vs. `10.10.44.77`), distinctive artifacts like a custom `User-Agent` (`GET-Bandits/1.0`) let defenders pivot across the entire capture in seconds.

---

## Recommended Next Rooms

- [ ] [Traffic Analysis Essentials](https://tryhackme.com/room/trafficanalysisessentials)
- [ ] [TShark](https://tryhackme.com/room/tshark)