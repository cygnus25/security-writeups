# THM - Wareville SSH Brute Force (Auth Log Forensics)

> [!NOTE]
> **Key Takeaway**
>
> Investigating `/var/log/auth.log.1` on the compromised Wareville host (`cort-srv`) revealed a high-velocity SSH brute-force attack from `192.168.130.54` targeting `it-admin`, `it-backup`, and `it-support`, where distinguishing `Failed password for <user>` from `Failed password for invalid user <user>` confirmed `it-support` as the only existing account and `grep "Accepted password"` pinpointed the initial compromise at `2026-07-28 10:27:29` UTC.

---

## Lab Overview

- **Platform / Context:** TryHackMe — Advent of Cyber (Wareville Compromised Server Investigation)
- **Domain:** Blue Team / Host-Based Log Forensics (SSH Authentication Logs)
- **Target:** `10.144.190.173` (`cort-srv`, user `analyst`, UID `1002`)
- **Primary Artefact:** `/var/log/auth.log.1`
- **Core Concepts:** SSH password vs. key authentication, Hydra brute-force mechanics, `sshd` log triage

```mermaid
flowchart LR
    A["Attacker<br/>192.168.130.54"] -->|"Hydra SSH Brute-Force"| B["cort-srv (sshd)<br/>/var/log/auth.log.1"]
    B --> C{"Account Exists?"}
    C -->|"invalid user"| D["it-admin & it-backup<br/>(Rejected)"]
    C -->|"Valid Account"| E["it-support<br/>(Cracked 10:27:29 UTC)"]
    E --> F["Second Login<br/>(10:34:00 UTC)"]
```

---

## Step-by-Step Walkthrough

### 1. Connecting to the Compromised Host
First, we connected to the compromised Wareville server over SSH using the analyst credentials (`analyst` / `Analyst123!`):

```bash
ssh analyst@10.144.190.173
id
```

Running `id` on `cort-srv` returned UID **`1002`** for the `analyst` account.

---

### 2. Understanding the Attack Vector (Hydra SSH Brute-Force)
The GET Bandits did not exploit a software vulnerability in OpenSSH; instead, they used automated password guessing (commonly performed with **`hydra`**):

```bash
hydra -l it-backup -P wordlist.txt ssh://<target_ip>
```

Because password authentication only requires guessing a valid username/password pair, weak or common passwords can be cracked in seconds when exposed to automated retries.

---

### 3. Investigating `/var/log/auth.log.1`
On Ubuntu/Debian systems, SSH authentication events are recorded in `/var/log/auth.log` and rotated to `/var/log/auth.log.1`.

#### A. Checking for Successful Password Logins
Filtering for `Accepted password` immediately reveals whether the brute-force succeeded:

```bash
grep "Accepted password" /var/log/auth.log.1
```

Output:
```text
2026-07-28T10:27:29.630578+00:00 cort-srv sshd[2036]: Accepted password for it-support from 192.168.130.54 port 50260 ssh2
2026-07-28T10:34:00.742491+00:00 cort-srv sshd[2355]: Accepted password for it-support from 192.168.130.54 port 50600 ssh2
```

![THM - Wareville SSH Brute Force (Accepted Password)](../assets/thm-wareville-ssh-brute-force-accepted-password.png)

- **First compromise timestamp:** `2026-07-28 10:27:29` (UTC)
- **Compromised account:** `it-support`
- **Attacker source IP:** `192.168.130.54`
- **Follow-on access:** The attacker logged in again ~6.5 minutes later at `10:34:00` UTC from the same IP.

#### B. Inspecting Failed Login Attempts & Targeted Users
Reviewing the failed attempts in `/var/log/auth.log.1` confirms a high-frequency burst of attempts from `192.168.130.54` within milliseconds of each other:

![THM - Wareville SSH Brute Force (Failed Logins it-support and it-backup)](../assets/thm-wareville-ssh-brute-force-failed-logins-it-support-and-it-backup.jpg)

![THM - Wareville SSH Brute Force (Failed Logins it-admin)](../assets/thm-wareville-ssh-brute-force-failed-logins-it-admin.png)

Key `sshd` log distinction:
- **`Failed password for it-support ...`** (no `invalid user` tag) → **`it-support` exists on the system**, and `sshd` checked the supplied password against its real hash.
- **`Failed password for invalid user it-backup ...`** and **`Failed password for invalid user it-admin ...`** → **`it-backup` and `it-admin` do not exist** on `cort-srv`.

Targeted usernames (alphabetical): **`it-admin`**, **`it-backup`**, **`it-support`**.

---

## Room Questions & Answers

| Question | Answer |
|---|---|
| What UID number do you see after running the `id` command on the compromised host? | `1002` |
| Which tool do attackers regularly use for brute-force attacks? | `hydra` |
| Was the server actually under a brute-force attack? (`Yea/Nay`) | `Yea` |
| Which IP address was used for the brute-force attack? | `192.168.130.54` |
| Which users were targeted by the brute-force attack? (Alphabetical) | `it-admin, it-backup, it-support` |
| Which of the user accounts actually exists on the system? | `it-support` |
| When was the active user's password first cracked during the brute-force attack? | `2026-07-28 10:27:29` |

---

## Remediation & Lessons Learned

- **Disable Password Authentication:** Enforce SSH key-based authentication (`PasswordAuthentication no` in `/etc/ssh/sshd_config`) so brute-force tools cannot guess credentials.
- **Rate-Limit & Auto-Ban:** Deploy **Fail2ban** (or firewall rate-limiting) to automatically block source IPs after a small threshold of failed SSH attempts.
- **Strong Passwords & Least Privilege:** Where passwords must exist, enforce long, unique passphrases and restrict SSH access with `AllowUsers` / `AllowGroups`.
- **SIEM Detection Rule:** Alert on **high-frequency `Failed password` bursts** from a single IP, and escalate immediately when a burst is followed by **`Accepted password`** from the same source.