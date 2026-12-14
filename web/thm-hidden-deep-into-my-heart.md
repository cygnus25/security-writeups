# THM - Hidden Deep Into My Heart (Gobuster & robots.txt)

> [!NOTE]
> **Key Takeaway**
>
> Two-stage directory enumeration with **Gobuster** combined with inspecting `/robots.txt` exposed a disallowed vault path (`/cupids_secret_vault/`), a commented password (`cupid_arrow_2026!!!`), and a nested `/administrator` login portal. Authenticating with `admin` and the leaked password granted full access to the Admin Dashboard and the flag.

## Overview & Attack Chain

- **Platform / Context:** TryHackMe — Love at First Breach 2026 ([Hidden Deep Into My Heart / `lafb2026e9`](https://tryhackme.com/room/lafb2026e9))
- **Target:** `http://10.146.148.136:5000`
- **Primary Technique:** Recursive web content discovery + information disclosure via `robots.txt` leading to unauthorised administrative access.

```mermaid
flowchart LR
    A["1. Initial Gobuster Scan (:5000)"] --> B["2. Discover /robots.txt & /console"]
    B --> C["3. Inspect /robots.txt"]
    C --> D["4. Find /cupids_secret_vault/* & Password Comment"]
    D --> E["5. Visit /cupids_secret_vault/ (Hint: More to Discover)"]
    E --> F["6. Second Gobuster Scan on /cupids_secret_vault/"]
    F --> G["7. Discover /administrator (200)"]
    D & G --> H["8. Login as admin + Leaked Password & Capture Flag"]
```

---

## Step-by-Step Walkthrough

### 1. Initial Directory Enumeration
Running `gobuster` against the web server on port `5000` surfaced two endpoints:

```bash
gobuster dir -u http://10.146.148.136:5000/ -w /usr/share/wordlists/dirb/common.txt -t 50
```

- `/console` — Checked first; returned nothing useful.
- `/robots.txt` — Inspected next for disallowed routes or leftover developer notes.

### 2. Inspecting `/robots.txt`
Navigating to `http://10.146.148.136:5000/robots.txt` exposed both a hidden directory and a commented credential:

```text
User-agent: *
Disallow: /cupids_secret_vault/*

# cupid_arrow_2026!!!
```

![THM - Hidden Deep Into My Heart - robots-txt](../assets/thm-hidden-deep-into-my-heart-robots-txt.png)

Two high-value clues from one file:
1. Hidden path: `/cupids_secret_vault/`
2. Probable password left as a comment: `cupid_arrow_2026!!!`

### 3. Exploring `/cupids_secret_vault/`
Opening `http://10.146.148.136:5000/cupids_secret_vault/` displayed a static page titled **Cupid's Secret Vault**:

> *"You've found the secret vault, but there's more to discover..."*

![THM - Hidden Deep Into My Heart - secret-vault](../assets/thm-hidden-deep-into-my-heart-secret-vault.jpg)

Checking the page source showed no hidden links, scripts, or HTML comments — a clear signal to enumerate deeper beneath this path.

### 4. Nested Directory Enumeration with Gobuster
Running a second `gobuster` scan scoped directly to `/cupids_secret_vault/` uncovered an administrative endpoint:

```bash
gobuster dir -u http://10.146.148.136:5000/cupids_secret_vault/ -w /usr/share/wordlists/dirb/common.txt -t 50
```

Output:

```text
/administrator        (Status: 200) [Size: 2381]
```

![THM - Hidden Deep Into My Heart - gobuster-admin](../assets/thm-hidden-deep-into-my-heart-gobuster-admin.png)

> [!TIP]
> **Always Fuzz Discovered Subdirectories**
>
> When a discovered route looks like a dead end or placeholder, treat it as a new base URL for `gobuster` or `ffuf` rather than stopping at the root scan.

### 5. Authenticating to `/administrator` & Capturing the Flag
Visiting `http://10.146.148.136:5000/cupids_secret_vault/administrator` presented a login portal. Testing the default username alongside the password recovered from `robots.txt`:

- **Username:** `admin`
- **Password:** `cupid_arrow_2026!!!`

Authentication succeeded, loading the **Admin Dashboard** (*"Welcome, Cupid!"*) and revealing the flag:

<details>
<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>

```text
THM{l0v3_is_in_th3_r0b0ts_txt}
```

</details>

![THM - Hidden Deep Into My Heart - admin-flag](../assets/thm-hidden-deep-into-my-heart-admin-flag.jpg)

---

## Risk Classification (OWASP / CWE / MITRE ATT&CK)

- **OWASP Top 10 (2021):**
  - **A05:2021 – Security Misconfiguration:** Sensitive path and plaintext credential comment exposed in a publicly readable `robots.txt` file.
  - **A01:2021 – Broken Access Control:** Relying on an unlinked, non-indexed directory ("security through obscurity") to hide an administrative interface.
  - **A07:2021 – Identification and Authentication Failures:** Default `admin` account paired with a leaked password and no MFA.
- **CWEs:** `CWE-200` (Exposure of Sensitive Information to an Unauthorised Actor), `CWE-522` (Insufficiently Protected Credentials), `CWE-656` (Reliance on Security Through Obscurity).
- **MITRE ATT&CK:**
  - `T1595.003` — Active Scanning: Wordlist Scanning
  - `T1552.001` — Unsecured Credentials: Credentials In Files
  - `T1078` — Valid Accounts

---

## Remediation & Blue-Team Detection

### Prevention (Hardening)
1. **Treat `robots.txt` as public documentation:** Never list sensitive admin paths in `robots.txt` expecting secrecy, and never leave passwords, tokens, or internal comments in static web files.
2. **Restrict administrative portals:** Enforce strong authentication + **MFA**, avoid default usernames like `admin`, and restrict admin routes by VPN or IP allowlist where possible.
3. **Audit deployment artefacts:** Add automated secret scanning (e.g., `gitleaks` / `trufflehog`) in CI/CD so credentials never ship to production.

### Detection (SOC / Defender View)
- **Directory Brute-Force Signature:** High volume of rapid `404` responses from a single IP against both `/` and `/cupids_secret_vault/`, followed immediately by a `200` hit on `/administrator`.
- **Tool User-Agent:** Default `gobuster/3.6` User-Agent in web access logs (useful as a quick indicator, though behavioural 404-rate alerting is more resilient against spoofed headers).
- **Suspicious Recon-to-Login Sequence:** A single IP requesting `/robots.txt` followed shortly by a successful admin login should raise an alert for credential compromise.