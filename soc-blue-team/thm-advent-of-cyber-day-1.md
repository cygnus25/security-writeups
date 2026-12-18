# TryHackMe â€” Advent of Cyber (Day 1): User Accounts & Event Viewer

> [!NOTE]
> **Key Takeaway**
>
> Investigated suspicious overnight activity on McSkidy's ElfOS workstation using **Local Users and Groups** and **Event Viewer** (`Event ID 4720` for account creation and `Event ID 4624` for successful logons). Cross-referencing accounts against the **Notice Board** and **Mail** cleared legitimate users (**Vihari** as IT Lead/Employee of the Month and **Buzz** as the new intern) and exposed `betti_user` (Betti Dangs), created by the built-in `Administrator` account and logging in remotely (`Logon Type 10`) at `03:12:47`. Disabling `betti_user` locked out the imposter and yielded <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{b3tt1_d4ngs_l0ck3d_0ut}</code></details>.

---

## Scenario Overview

A suspicious holiday offer has emptied Wareville, leaving McSkidy home alone in her SOC. Although the town should be quiet, her workstation shows signs of unauthorized activity. Running **ElfOS** (which mirrors Windows account management and Security Event IDs), our job is to audit local accounts, inspect account-creation and logon events, verify alibis, and disable the rogue account.

```mermaid
flowchart LR
    A["Audit Accounts<br/>(Local Users & Groups)"] --> B["Filter Creations<br/>(Event ID 4720)"]
    B --> C["Filter Logons<br/>(Event ID 4624)"]
    C --> D["Verify Alibis<br/>(Notice Board & Mail)"]
    D --> E["Disable Rogue Account<br/>(betti_user -> Flag)"]
```

---

## Key Concepts

- **Operating System (OS):** Software sitting between hardware and applications that tells hardware what to do, manages resources, and enforces user access.
- **Standard Users vs. Administrators:** Standard users (`Users` group) can run apps and manage their own files; administrators (`Administrators` group) hold the master key to install software, change system settings, and create or disable accounts.
- **Built-in Accounts:** `Administrator` (setup/recovery) and `Guest` (temporary visitors) exist by default and are normally unused or disabledâ€”sudden activity on `Administrator` is a strong red flag.
- **Event Viewer Security IDs:**
  - `4720` â€” A user account was created.
  - `4624` â€” An account was successfully logged on.

---

## Hands-On Walkthrough

### Step 1: Audit Account Creations (`Event ID 4720`)
Open **Event Viewer** on the desktop, select the **Security** log, and click **Filter Current Log...** to filter by Event ID `4720`.

![aoc-day1-filter-4720](../assets/aoc-day1-filter-4720.jpg)

Inspecting the filtered events reveals a new account `betti_user` created by the built-in `Administrator` account:

![aoc-day1-event-4720-betti](../assets/aoc-day1-event-4720-betti.png)

### Step 2: Audit Overnight Logons (`Event ID 4624`)
Filter the Security log by Event ID `4624` to check who logged in between Wareville emptying (`18:00` on `30/11/2026`) and McSkidy's login (`08:00` on `01/12/2026`).

At `01/12/2026 03:12:47`, `betti_user` logged on via **Logon Type 10 (Remote)**:

![aoc-day1-event-4624-betti](../assets/aoc-day1-event-4624-betti.jpg)

### Step 3: Verify Alibis (Notice Board & Mail)
Open the **Notice Board** and **Mail** on the desktop to check whether each active account has a legitimate reason to exist or log in:
- **Notice Board:** Welcomes the new intern **Buzz**, notes nightly `2am` backups, and reminds staff that the built-in `Administrator` account is for emergencies ONLY (signed by **Vihari**).

![aoc-day1-notice-board](../assets/aoc-day1-notice-board.jpg)

- **Mail (`mcskidy@tbfc.example`):** HR announces **Vihari** (IT Lead) as **Employee of the Month**, noting she will be logging in remotely over the holidays to monitor systems.

![aoc-day1-mail-hr-vihari](../assets/aoc-day1-mail-hr-vihari.jpg)

`betti_user` has **no alibi** on the Notice Board or in Mail.

### Step 4: Disable the Imposter Account
Open **Local Users and Groups** -> **Users**, double-click `betti_user` (*Betti Dangs*), check **Account is disabled**, and click **Apply** / **OK**.

![aoc-day1-disable-betti-user](../assets/aoc-day1-disable-betti-user.jpg)

A confirmation dialog appears with the flag: <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{b3tt1_d4ngs_l0ck3d_0ut}</code></details>.

![aoc-day1-flag](../assets/aoc-day1-flag.jpg)

---

## Summary of Answers

| Question | Answer |
|---|---|
| What tells hardware what to do? | `Operating System` |
| Group giving full control of a Windows machine | `Administrators` |
| Tool showing a record of events on Windows | `Event Viewer` |
| Event ID for a successful login | `4624` |
| Employee of the Month | `Vihari` |
| New intern | `Buzz` |
| Flag after disabling the imposter's account | <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{b3tt1_d4ngs_l0ck3d_0ut}</code></details> |