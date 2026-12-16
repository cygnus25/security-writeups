<p align="center">
  <a href="https://cygnus25.github.io/security-writeups/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme-banner-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/readme-banner-light.svg" />
      <img alt="security-writeups — TryHackMe Write-Ups & Lab Archive · Auckland NZ" src="assets/readme-banner-dark.svg" width="960" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://cygnus25.github.io/security-writeups/">
    <img src="https://img.shields.io/badge/LIVE_SITE-cygnus25.github.io-0a0a0a?style=flat-square&labelColor=121210" alt="Live Site" />
  </a>
  <a href="https://github.com/cygnus25">
    <img src="https://img.shields.io/badge/PROFILE-@cygnus25-0a0a0a?style=flat-square&labelColor=121210" alt="Profile @cygnus25" />
  </a>
</p>

Hands-on TryHackMe write-ups, attack-chain breakdowns, and SOC detection notes maintained from **Auckland NZ**. Each note pairs the exploitation path with **OWASP / CWE / MITRE ATT&CK** classification and concrete defender hardening.

---

## Start Here — Featured Write-Ups

| Focus | Room | Why It Matters | Read |
| :--- | :--- | :--- | :--- |
| **SOC / Blue Team** | **Wareville Watch (SIEM & Alert Triage)** | Separates benign scheduled checks from real leads using timeline analysis and evidence-only L1 shift hand-offs | [Live](https://cygnus25.github.io/security-writeups/#soc-blue-team/thm-wareville-watch) · [Markdown](soc-blue-team/thm-wareville-watch.md) |
| **AppSec / Concurrency** | **Wareville Incident Review Portal** | Demonstrates a TOCTOU race condition (`CWE-367`) with parallel Python `POST` requests and atomic DB remediation | [Live](https://cygnus25.github.io/security-writeups/#web/thm-wareville-incident-review-portal) · [Markdown](web/thm-wareville-incident-review-portal.md) |
| **Web Recon** | **Hidden Deep Into My Heart (`lafb2026e9`)** | Recursive `gobuster` enumeration + `robots.txt` credential leak (`CWE-522`) paired with `404`-spike SOC detection | [Live](https://cygnus25.github.io/security-writeups/#web/thm-hidden-deep-into-my-heart) · [Markdown](web/thm-hidden-deep-into-my-heart.md) |

---

## Write-Up Index

### Web Exploitation & Content Discovery

| Lab / Room | Platform | Key Techniques | Frameworks / CWEs | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Hidden Deep Into My Heart (`lafb2026e9`)** | TryHackMe | Recursive Gobuster enumeration, `robots.txt` credential leak, admin login | OWASP A01/A05/A07 · CWE-200, CWE-522 · ATT&CK `T1595.003`, `T1552.001` | [Live](https://cygnus25.github.io/security-writeups/#web/thm-hidden-deep-into-my-heart) · [MD](web/thm-hidden-deep-into-my-heart.md) |
| **Wareville Gazette** | TryHackMe | Gobuster directory + extension (`-x env`) brute-forcing, `.env` credential exposure | OWASP A01/A05/A07 · CWE-538, CWE-200 · ATT&CK `T1595.003`, `T1552.001` | [Live](https://cygnus25.github.io/security-writeups/#web/thm-wareville-gazette) · [MD](web/thm-wareville-gazette.md) |
| **Wareville Incident Review Portal** | TryHackMe | Concurrency / TOCTOU race condition (`ThreadPoolExecutor` parallel `POST`) | OWASP A04/A01 · CWE-362, CWE-367, CWE-840 | [Live](https://cygnus25.github.io/security-writeups/#web/thm-wareville-incident-review-portal) · [MD](web/thm-wareville-incident-review-portal.md) |
| **SQL Injection (Levels 1–4)** | TryHackMe | Union-based, auth bypass, boolean-based blind, time-based blind (`Referer` + `SLEEP`) | OWASP A03 · CWE-89 | [Live](https://cygnus25.github.io/security-writeups/#web/thm-sql-injection) · [MD](web/thm-sql-injection.md) |
| **Enumeration & Brute Force** | TryHackMe | Verbose login enumeration, predictable `mt_rand()` reset tokens, HTTP Basic Auth (Burp Intruder + Hydra) | OWASP A07 · CWE-204, CWE-330, CWE-307 | [Live](https://cygnus25.github.io/security-writeups/#web/thm-enumeration-brute-force) · [MD](web/thm-enumeration-brute-force.md) |

### Blue Team & SOC Operations

| Lab / Room | Platform | Key Techniques | Standards / References | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Advent of Cyber Day 14: Info Stealers** | TryHackMe | Malware triage, browser credential store dumping (DPAPI/keyring) vs. locked `.kdbx` vault | MITRE ATT&CK `T1555.003` · CWE-522 | [Live](https://cygnus25.github.io/security-writeups/#soc-blue-team/thm-info-stealers) · [MD](soc-blue-team/thm-info-stealers.md) |
| **Blackout (Wireshark & PCAP Analysis)** | TryHackMe | HTTP display filtering, Base64 Basic Auth decoding, `User-Agent` pivoting, Follow HTTP Stream | Network Forensics · CWE-319 / CWE-522 | [Live](https://cygnus25.github.io/security-writeups/#soc-blue-team/thm-blackout-wireshark) · [MD](soc-blue-team/thm-blackout-wireshark.md) |
| **Wareville Watch (SOC, SIEM & Alert Triage)** | TryHackMe | Host vs. network logs, SIEM detection rules, Event → Alert → Incident funnel, timeline triage, evidence-only shift hand-off | NIST SP 800-61 Rev. 3 · NIST SP 800-92 · MITRE SOC Strategies | [Live](https://cygnus25.github.io/security-writeups/#soc-blue-team/thm-wareville-watch) · [MD](soc-blue-team/thm-wareville-watch.md) |

### OSINT & AI / LLM Security

| Lab / Room | Platform | Key Techniques | Frameworks / CWEs | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Seven Minutes on the Seine** | TryHackMe | DevTools XHR/Fetch inspection, API excessive data exposure, OSINT verification | CWE-200 (Excessive Data Exposure) | [Live](https://cygnus25.github.io/security-writeups/#osint-ai/thm-seven-minutes-on-the-seine) · [MD](osint-ai/thm-seven-minutes-on-the-seine.md) |
| **The Brochure (Byte Lotus OSINT)** | TryHackMe | PNG forensics triage (`exiftool`, `pngcheck`, LSB) → SOCMINT graph pivoting → Base64 reassembly | SOCMINT / Metadata Forensics | [Live](https://cygnus25.github.io/security-writeups/#osint-ai/thm-the-brochure) · [MD](osint-ai/thm-the-brochure.md) |
| **The Concierge Knows Too Much (VERA)** | TryHackMe | LLM prompt injection, persona/VIP identity spoofing, system prompt leakage | OWASP LLM Top 10 (`LLM01`, `LLM02`, `LLM07`) | [Live](https://cygnus25.github.io/security-writeups/#osint-ai/thm-the-concierge-knows-too-much) · [MD](osint-ai/thm-the-concierge-knows-too-much.md) |

---

## Repository Structure

```text
security-writeups/
├── index.html                  # Monochrome GitHub Pages portfolio & dossier reader
├── .nojekyll                   # Serves custom static site & raw Markdown directly
├── README.md
├── site/                       # CSS design system, grid-locked SVG ASCII & reader logic
├── web/                        # Web exploitation, recon, SQLi, race conditions
├── soc-blue-team/              # SOC triage, SIEM, log analysis, incident response
├── osint-ai/                   # OSINT / SOCMINT investigations & LLM security
├── assets/                     # Evidence screenshots, Athena cutout & README banners
└── scripts/
    └── sync_from_obsidian.py   # Exports Obsidian notes & wraps flags in spoilers
```

---

## Companion Defensive Labs

Alongside TryHackMe write-ups, I build practical SOC, detection, and IT operations labs:

- **`soc-alert-triage-workbench`** — Structured alert triage workflow, IOC enrichment checklist, and case prioritisation
- **`phishing-analysis-workbench`** — Header authentication checks (SPF/DKIM/DMARC), IOC extraction, and attachment triage
- **`ad-attack-path-lab`** — Active Directory account lifecycle, permission auditing, and AD security basics
- **`noc-fault-triage-lab`** — Baseline network monitoring, log inspection, and disciplined escalation hand-offs

---

## Sync Workflow (Obsidian → GitHub)

Notes are authored privately in Obsidian and exported into GitHub-ready Markdown. The sync script strips private frontmatter/wikilinks, copies screenshots into `assets/`, and automatically wraps every `THM{...}` flag in a collapsible `[ REDACTED // Reveal flag ]` spoiler toggle:

```bash
python scripts/sync_from_obsidian.py --vault "/path/to/your/obsidian-vault"
```

---

> [!NOTE]
> All labs documented in this repository were completed in authorised, isolated training environments.
