# Cybersecurity Write-Ups & Lab Portfolio

**Live Site:** [cygnus25.github.io/security-writeups](https://cygnus25.github.io/security-writeups/)

Hands-on security write-ups, attack-chain breakdowns, and blue-team detection notes by **Ysera (Yser)** — Bachelor of Computer & Information Sciences (Networks & Cybersecurity) student at AUT, Auckland, NZ.

Each write-up documents both **how an issue is exploited** and **how a SOC analyst or engineer detects and remediates it** (mapped to OWASP, CWE, and MITRE ATT&CK where applicable).

---

## Write-Up Index

### Web Exploitation & Content Discovery

| Lab / Room | Platform | Key Techniques | Frameworks / CWEs | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Hidden Deep Into My Heart (`lafb2026e9`)** | TryHackMe | Recursive Gobuster enumeration, `robots.txt` credential leak, admin login | OWASP A01/A05/A07 · CWE-200, CWE-522 · ATT&CK `T1595.003`, `T1552.001` | [Read](web/thm-hidden-deep-into-my-heart.md) |
| **Wareville Gazette** | TryHackMe | Gobuster directory + extension (`-x env`) brute-forcing, `.env` credential exposure | OWASP A01/A05/A07 · CWE-538, CWE-200 · ATT&CK `T1595.003`, `T1552.001` | [Read](web/thm-wareville-gazette.md) |
| **Wareville Incident Review Portal** | TryHackMe | Concurrency / TOCTOU race condition (`ThreadPoolExecutor` parallel `POST`) | OWASP A04/A01 · CWE-362, CWE-367, CWE-840 | [Read](web/thm-wareville-incident-review-portal.md) |
| **SQL Injection (Levels 1–4)** | TryHackMe | Union-based, auth bypass, boolean-based blind, time-based blind (`Referer` + `SLEEP`) | OWASP A03 · CWE-89 | [Read](web/thm-sql-injection.md) |

### Blue Team & SOC Operations

| Lab / Room | Platform | Key Techniques | Standards / References | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Wareville Watch (SOC, SIEM & Alert Triage)** | TryHackMe | Host vs. network logs, SIEM detection rules, Event → Alert → Incident funnel, timeline triage, evidence-only shift hand-off | NIST SP 800-61 Rev. 3 · NIST SP 800-92 · MITRE SOC Strategies | [Read](soc-blue-team/thm-wareville-watch.md) |

### OSINT & AI / LLM Security

| Lab / Room | Platform | Key Techniques | Frameworks / CWEs | Write-Up |
| :--- | :--- | :--- | :--- | :--- |
| **Seven Minutes on the Seine** | TryHackMe | DevTools XHR/Fetch inspection, API excessive data exposure, OSINT verification | CWE-200 (Excessive Data Exposure) | [Read](osint-ai/thm-seven-minutes-on-the-seine.md) |
| **The Brochure (Byte Lotus OSINT)** | TryHackMe | PNG forensics triage (`exiftool`, `pngcheck`, LSB) → SOCMINT graph pivoting → Base64 reassembly | SOCMINT / Metadata Forensics | [Read](osint-ai/thm-the-brochure.md) |
| **The Concierge Knows Too Much (VERA)** | TryHackMe | LLM prompt injection, persona/VIP identity spoofing, system prompt leakage | OWASP LLM Top 10 (`LLM01`, `LLM02`, `LLM07`) | [Read](osint-ai/thm-the-concierge-knows-too-much.md) |

---

## Repository Structure

```text
security-writeups/
├── README.md
├── web/                  # Web exploitation, recon, SQLi, race conditions
├── soc-blue-team/        # SOC triage, SIEM, log analysis, incident response
├── osint-ai/             # OSINT / SOCMINT investigations & LLM security
├── assets/               # Evidence screenshots & attack-chain diagrams
└── scripts/
    └── sync_from_obsidian.py   # Syncs new Obsidian lab notes into GitHub Markdown
```

---

## Companion Blue-Team & IT Operations Labs

Alongside CTF and TryHackMe write-ups, I build practical SOC, detection, and IT operations labs:

- **SOC Alert Triage Workbench** — Structured alert triage workflow and case prioritisation
- **Phishing Email Analysis Workbench** — Header, IOC, and attachment triage workflow
- **Active Directory Help Desk & Attack Path Labs** — Account lifecycle, permissions, and AD security basics
- **NOC Fault Triage & Log Anomaly Labs** — Baseline monitoring, log inspection, and escalation discipline

---

## Workflow: Adding New Write-Ups

Notes are authored in Obsidian and synced to GitHub-ready Markdown (converting callouts, stripping internal links, and copying embedded screenshots into `assets/`):

```bash
python scripts/sync_from_obsidian.py --vault "/path/to/your/obsidian-vault"
```

---

> [!NOTE]
> All labs documented in this repository were completed in authorised, isolated training environments (TryHackMe / local labs).
