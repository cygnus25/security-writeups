# TryHackMe â€” Advent of Cyber (Day 4): Linux Fundamentals & Service Triage

> [!NOTE]
> **Key Takeaway**
>
> While inventorying the Wareville Data Centre, McSkidy discovers a forgotten Ubuntu 24.04.4 LTS test server (`ECTO1-WEB`) running unattended for over a year. Using core Linux triage commands (`pwd`, `ls`, `whoami`, `hostname`, `uptime -p`, `cat`, `lsb_release -a`, `free -h`, `df -h`, `systemctl status`), we audited the host's health, spotted an active `apache2` service, navigated to `/var/www/ecto1`, and piped `call-ecto1.sh` into `less` to uncover the hardcoded secret <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{m3rry_chr1stm4s_mcsk1dy}</code></details>.

---

## Scenario Overview

With Wareville deserted, McSkidy performs an asset inventory in the Wareville Data Centre to identify every running host and service. In the back corner sits an old, forgotten test machine (`ECTO1-WEB`). Logging in via SSH (`mcskidy` / `gh05t3d@ut`), we orient ourselves on the Linux filesystem, run a system health check, inspect running services, and audit the web server directory.

```mermaid
flowchart LR
    A["Orient on Host<br/>(pwd, ls, whoami, hostname)"] --> B["Check Uptime & Notes<br/>(uptime -p, cat notes.txt)"]
    B --> C["System Health Check<br/>(lsb_release -a, free -h, df -h)"]
    C --> D["Inspect Services<br/>(systemctl status apache2)"]
    D --> E["Audit Web Root<br/>(cd /var/www/ecto1, cat | less)"]
```

---

## Hands-On Walkthrough

### Step 1: Orient on the System
Check the current working directory, list files, and confirm the user and hostname:

```bash
pwd
# /home/mcskidy
ls
# notes.txt
whoami
# mcskidy
hostname
# ECTO1-WEB
uptime -p
# up 397 days, 16 hours, 51 minutes
```

Reading `notes.txt` with `cat` reveals McSkidy's old development log from November 2025 for a regex-based chatbot project named `ECTO1`:

```bash
cat notes.txt
```

### Step 2: System Health & Resource Check
Check the OS release, memory usage, and disk space (`-h` for human-readable units):

```bash
lsb_release -a
# Ubuntu 24.04.4 LTS (noble)

free -h
# Mem: 435Mi total, 282Mi used, 153Mi available

df -h
# /dev/root: 20G size, 17G used (88%), 2.5G avail
```

### Step 3: Inspect Running Services with `systemctl`
Check the overall system state and inspect `apache2`:

```bash
systemctl status
systemctl status apache2
```

`apache2.service` has been `active (running)` for over a year.

### Step 4: Audit `/var/www/ecto1` & Read the Script
Navigate to Apache's web root and inspect the `ecto1` directory:

```bash
cd /var/www/ecto1
ls
# call-ecto1.sh  index.html  quotes.txt
```

Pipe `call-ecto1.sh` into `less` (`|` sends stdout of `cat` to `less` for scrolling; press `q` to quit):

```bash
cat call-ecto1.sh | less
```

Scrolling through the dual CLI/CGI Bash script reveals the hardcoded secret: <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{m3rry_chr1stm4s_mcsk1dy}</code></details>.

---

## Command Reference

| Command | Purpose |
|---|---|
| `pwd` | Print working directory |
| `ls` / `ls -la` | List directory contents (`-l` details, `-a` hidden files) |
| `whoami` / `hostname` | Show current user and machine hostname |
| `uptime -p` | Show how long the system has been running (pretty format) |
| `cat <file>` | Print file contents to terminal |
| `lsb_release -a` | Show Linux distribution and version |
| `free -h` / `df -h` | Check RAM and disk usage in human-readable units |
| `systemctl status [svc]` | Check system or specific service status |
| `cd <dir>` | Change directory |
| `cmd1 \| less` | Pipe output of `cmd1` into `less` pager (`q` to exit) |

---

## Summary of Answers

| Question | Answer |
|---|---|
| Secret revealed in `call-ecto1.sh` | <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{m3rry_chr1stm4s_mcsk1dy}</code></details> |