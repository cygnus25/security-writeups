# TryHackMe â€” Advent of Cyber (Day 2): Password Security & MFA

> [!NOTE]
> **Key Takeaway**
>
> Following the Day 1 breach, McSkidy traced compromised elf accounts on **SleighTrack** (`snowflake123`, `santa`, `wareville1`) to weak, predictable, and reused passwords. This room breaks down why human pattern-seeking creates crackable passwords, how **Brute Force**, **Dictionary Attacks**, and **Credential Stuffing** exploit them, how to build strong passphrases (**Length -> Unpredictability -> Complexity**), and why **Password Managers** (guarded by one **master password**) plus **Multi-Factor Authentication (MFA)** stop credential theft.

---

## Scenario Overview

Unauthorized access on **SleighTrack** (Wareville's mission-critical gift-tracking system) allowed an attacker to alter shipment routes across three regions. Every compromised elf account relied on a trivial, reused password. Before rolling out elf-wide security training, we review what makes passwords fail, how attackers exploit them, and the defensive stack that prevents account takeover.

---

## 1. Why Passwords Fail & How Attackers Exploit Them

Human instinct favors familiarity and shortcuts, producing five common password errors: **keyboard patterns**, **personal data**, **dictionary words**, **password reuse**, and **poor storage**.

![aoc-day2-common-errors](../assets/aoc-day2-common-errors.jpg)

| Weak Password | Why It Fails |
|---|---|
| `123456` | Simple numeric pattern; #1 most common password globally |
| `password` | Literal dictionary word; on every attacker's list |
| `sarah1990` | First name + birth year; easily gathered from social media |
| `qwerty` | Keyboard walk pattern; instantly crackable |
| `iloveyou` | Common phrase; consistently in the top 20 leaked passwords |
| `Fluffy99` | Pet name + number; personal info with short length |

### Attacker Playbook

| Attack Type | How It Works | What It Exploits |
|---|---|---|
| **Brute Force** | Systematically tries every character combination | Short passwords with limited character variety |
| **Dictionary Attack** | Tests pre-built lists of common words, phrases, and leaked passwords | Dictionary words, common substitutions, predictable patterns |
| **Credential Stuffing** | Reuses stolen username/password pairs across multiple services | Password reuse across accounts |

---

## 2. Building a Strong Password (3-Step Progression)

A strong password rests on three pillars: **long**, **hard to predict**, and **unique to one account**.

```mermaid
flowchart LR
    A["Weak Base<br/>dragon"] --> B["1. Add Length<br/>dragoncastlefirekingdom"]
    B --> C["2. Make Unpredictable<br/>marbletrumpetcactusrailway"]
    C --> D["3. Add Complexity<br/>m4rbl3-Trump3t-c4ctu5-r4i1W4y@#!"]
```

1. **Length (Most Important):** Every extra character multiplies the search space exponentially.
2. **Unpredictability:** Avoid themed words (`dragoncastlefirekingdom`); use unrelated words chosen randomly (e.g., diceware/generator), because human-picked words still follow predictable associations.
3. **Complexity:** Use numbers, mixed case, and symbols (`m4rbl3-Trump3t-c4ctu5-r4i1W4y@#!`) as a finishing touchâ€”never rely on predictable leetspeak alone (`P@ssw0rd!`), as cracking tools test those automatically.

---

## 3. Password Managers & Multi-Factor Authentication (MFA)

### Password Managers
Reusing the same password across services means a single breach compromises every account. A **password manager** (e.g., cloud-synced like **1Password** or local/offline like **KeePass**) generates and stores a unique, random password per site inside an encrypted vaultâ€”leaving you with only one **master password** to remember.

![aoc-day2-password-manager](../assets/aoc-day2-password-manager.jpg)

### Multi-Factor Authentication (MFA)
Even a strong, unique password can be phished because it is only *something you know*. **MFA** requires two or more independent factor categories:
- **Something you know:** Password or PIN
- **Something you have:** Phone, authenticator app, or hardware security key
- **Something you are:** Fingerprint or facial biometrics

![aoc-day2-mfa](../assets/aoc-day2-mfa.jpg)

---

## Summary of Answers

| Question | Answer |
|---|---|
| Attacker technique that reuses leaked passwords across services | `Credential Stuffing` |
| Name of the error for passwords like `qwerty`, `tyuiop` | `Keyboard walk pattern` |
| Most important best practice in a password | `Length` |
| Password you can't forget when using a password manager | `Master password` |