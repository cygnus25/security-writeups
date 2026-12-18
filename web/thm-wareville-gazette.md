# THM - Wareville Gazette (Gobuster & Exposed Config)

> [!NOTE]
> **Key Takeaway**
>
> Directory and file-extension enumeration with **Gobuster** (`-x env`) uncovered an unlinked `/admin` panel (`301`) and an unauthenticated `/config.env` file (`200`) in a single recon pass. Reading `CMS_USERNAME` and `CMS_PASSWORD` from the leaked `.env` file and authenticating to `/admin` demonstrated full credential-exposure impact.

## Overview & Attack Chain

- **Platform / Context:** TryHackMe — Advent of Cyber (Task 3: Wareville's Gazette)
- **Target:** `http://10.145.133.134`
- **Primary Technique:** Web content discovery (directory + extension brute-forcing) leading to unauthenticated `.env` secret exposure and valid admin access.

```mermaid
flowchart LR
    A["1. Inspect Homepage (No Admin Links)"] --> B["2. Gobuster Directory Scan"]
    B --> C["3. Discover /admin (301)"]
    B --> D["4. Gobuster Extension Scan (-x env)"]
    D --> E["5. Discover /config.env (200)"]
    E --> F["6. Extract CMS_USERNAME & CMS_PASSWORD"]
    C & F --> G["7. Authenticate to Admin Panel & Access Drafts"]
```

![THM - Wareville Gazette Attack Chain](../assets/thm-wareville-gazette-attack-chain.jpg)

![aoc-day8-dict-vs-bruteforce](../assets/aoc-day8-dict-vs-bruteforce.jpg)

---

## Step-by-Step Walkthrough

### 1. Initial Inspection
Opening `http://10.145.133.134` shows Wareville's Gazette homepage (news articles, search bar) with **no visible link** to a login page or admin panel. Because staff must publish articles somehow, hidden/unlinked routes likely exist.

### 2. Directory Enumeration with Gobuster
Run Gobuster in `dir` mode with a common wordlist to brute-force unlinked paths:

```bash
gobuster dir -u http://10.145.133.134 -w /usr/share/wordlists/dirb/common.txt
```

- `dir`: Directory and file enumeration mode.
- `-u`: Target base URL (`http://10.145.133.134`).
- `-w`: Wordlist path (`/usr/share/wordlists/dirb/common.txt`, ~4,615 entries).

Sample output:

```text
===============================================================
Gobuster v3.6
===============================================================
[+] Url:                     http://10.145.133.134
[+] Method:                  GET
[+] Threads:                 10
[+] Wordlist:                /usr/share/wordlists/dirb/common.txt
[+] Negative Status codes:   404
[+] User Agent:              gobuster/3.6
[+] Timeout:                 10s
===============================================================
/.hta                 (Status: 403) [Size: 278]
/.htpasswd            (Status: 403) [Size: 278]
/.htaccess            (Status: 403) [Size: 278]
/admin                (Status: 301) [Size: 314] [--> http://10.145.133.134/admin/]
/index.html           (Status: 200) [Size: 5548]
/server-status        (Status: 403) [Size: 278]
```

Visiting `/admin` redirects (`301`) to the Gazette's admin login portal.

### 3. Single-Pass Extension Enumeration (`-x env`)
A standard directory scan only tests bare wordlist words, missing files with extensions. Adding `-x env` tests each wordlist entry both as-is and with `.env` appended (e.g., `config.env`, `backup.env`):

```bash
gobuster dir -u http://10.145.133.134 -w /usr/share/wordlists/dirb/common.txt -x env
```

> [!TIP]
> **Combine Directory + Extension Scans**
>
> Always include `-x` with high-value extensions in your initial scan (e.g., `-x env,bak,old,conf,txt,sql`) so configuration and backup files are discovered in a single pass instead of requiring a second full run.

New finding surfaced with `-x env`:

```text
/admin                (Status: 301) [Size: 314] [--> http://10.145.133.134/admin/]
/config.env           (Status: 200) [Size: 76]
```

### 4. Reading the Exposed Configuration File
Navigating directly to `http://10.145.133.134/config.env` returns plaintext configuration without authentication, containing lines like:

```ini
CMS_USERNAME=admin
CMS_PASSWORD=<recovered_password>
```

### 5. Credential Validation
Submitting the recovered `admin` username and password from `/config.env` to `/admin/` returns a successful authentication response and grants access to the Gazette's admin dashboard (and draft articles).

> [!IMPORTANT]
> **Why Validation Matters**
>
> Confirming that leaked credentials actually authenticate against `/admin` turns an informational "exposed file" finding into a verified **account takeover / unauthorized administrative access** finding with concrete business impact.

---

## HTTP Status Codes Reference

| Status Code | Lab Meaning | Recon Action |
|---|---|---|
| `200 OK` | Resource exists and is directly readable | Inspect content immediately (e.g., `/config.env`) |
| `301` / `302` | Redirects to another URL (often adds trailing `/` on folders) | Follow redirect (`Location` header) to inspect target |
| `401 Unauthorized` | Requires authentication | Note protected endpoint for credential testing |
| `403 Forbidden` | Exists on server, access denied | Note path (e.g., `.htaccess`, `/server-status`); test bypasses if in scope |
| `404 Not Found` | Path does not exist | Filtered out by default in Gobuster |
| `500`+ | Server error | Investigate for potential misconfiguration or injection clues |

---

## Gobuster Practical Reference (Beyond the Lab)

### Useful Flags
| Flag | Purpose | Example |
|---|---|---|
| `-x` | Comma-separated file extensions | `-x env,bak,old,php,txt,json` |
| `-t` | Concurrent threads (default `10`) | `-t 50` |
| `-s` / `-b` | Whitelist (`-s`) or blacklist (`-b`) status codes | `-b 404,403` |
| `-k` | Skip TLS certificate verification (self-signed HTTPS) | `-k` |
| `-r` | Follow redirects | `-r` |
| `--exclude-length` | Filter noisy soft-404 responses by byte size | `--exclude-length 1234` |
| `-o` | Save results to file | `-o gobuster_80.txt` |
| `-H` | Custom HTTP header (cookies, auth, host) | `-H "Cookie: session=..."` |

### High-Value Extensions & Files to Check
- **Secrets / Configs:** `.env`, `.env.local`, `.env.prod`, `config.env`, `config.php`, `config.yml`, `settings.py`, `web.config`, `docker-compose.yml`
- **Backups / Archives:** `.bak`, `.old`, `.orig`, `.swp`, `.zip`, `.tar.gz`, `.sql`
- **VCS / Metadata:** `/.git/HEAD`, `/.svn/entries`, `/robots.txt`, `/sitemap.xml`, `/.well-known/`

### Common Kali / SecLists Wordlists
- `/usr/share/wordlists/dirb/common.txt` — fast first pass (~4.6k lines)
- `/usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt` — deeper directory scan (~220k lines)
- `/usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt` — practical modern directory list
- `/usr/share/seclists/Discovery/Web-Content/raft-medium-files.txt` — file-focused list

### `ffuf` Equivalent
Since Web Exploitation standardizes on `ffuf`, the equivalent single-pass scan is:

```bash
ffuf -u http://10.145.133.134/FUZZ -w /usr/share/wordlists/dirb/common.txt -e .env,.bak,.txt -mc 200,204,301,302,307,401,403
```

---

## Risk Classification (OWASP / CWE / MITRE ATT&CK)

- **OWASP Top 10 (2021):**
  - **A05:2021 – Security Misconfiguration:** Sensitive `.env` configuration left inside the public webroot without access controls.
  - **A01:2021 – Broken Access Control:** Relying on an unlinked `/admin` URL ("security through obscurity") instead of network/access restrictions.
  - **A07:2021 – Identification and Authentication Failures:** Plaintext administrative credentials exposed via web response.
- **CWEs:** `CWE-538` (Insertion of Sensitive Information into Externally-Accessible File or Directory), `CWE-200` (Exposure of Sensitive Information), `CWE-522` (Insufficiently Protected Credentials).
- **MITRE ATT&CK:**
  - `T1595.003` — Active Scanning: Wordlist Scanning
  - `T1552.001` — Unsecured Credentials: Credentials In Files
  - `T1078` — Valid Accounts

---

## Remediation & Blue-Team Detection

### Prevention (Hardening)
1. **Never store secrets in webroot:** Keep `.env` and config files outside the document root, or inject secrets via environment variables / a secrets manager (Vault, AWS Secrets Manager, Azure Key Vault).
2. **Explicitly deny dotfiles & config extensions at the web server / reverse proxy:**
   - **Nginx:**
     ```nginx
     location ~ /\.(?!well-known) {
         deny all;
     }
     location ~* \.(env|bak|old|sql|log)$ {
         deny all;
     }
     ```
   - **Apache (`.htaccess` / vhost):**
     ```apache
     <FilesMatch "^\.|\.(env|bak|old|sql|log)$">
         Require all denied
     </FilesMatch>
     ```
3. **Abandon security through obscurity:** Assume every endpoint (`/admin`, `/api`, `/staging`) will be discovered. Protect admin portals with strong auth, **MFA**, rate limiting, and where possible VPN / IP allowlisting.
4. **Clean build & deployment artifacts:** Remove temporary, backup, and sample config files from production deployments.

### Detection (SOC / Defender View)
- **Access Log Anomalies:** Sudden spike in sequential `404` / `403` responses from a single source IP over seconds.
- **Default Tool Signatures:** Default User-Agent strings such as `gobuster/3.6` (note: attackers can spoof `-a`, so behavioral rate/404-ratio detection is stronger than User-Agent matching alone).
- **High-Severity Alert:** Any external `HTTP 200` on `*.env`, `/.git/*`, `*.bak`, or `*.sql` should trigger an immediate incident response alert and **mandatory credential rotation**, since secrets must be assumed compromised.