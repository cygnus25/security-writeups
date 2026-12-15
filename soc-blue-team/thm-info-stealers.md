# TryHackMe — Advent of Cyber (Day 14): Info Stealers & Browser Password Security

## Scenario Overview
During "Blackout" week in Wareville, the GET Bandits (Echo and Techo) cut the town's power. While investigating a recovered machine, McSkidy discovers a quiet piece of malware that had been running in the background and lifting saved passwords out of residents' web browsers—allowing the Bandits to log into accounts across town.

This room covers what malware and info stealers are, why browser-saved passwords are easy targets, and the practical habits that stop credential theft.

---

## Key Concepts

### 1. Malware & Common Myths
**Malware** (*malicious software*) is any program written to harm you, your computer, or your data—often silently. Four common myths make it easier for malware to succeed:
- *"I'd know if my computer was infected."* — Stealthy malware keeps the system running normally so you don't notice.
- *"It only happens on dodgy websites."* — Malicious payloads can arrive through normal-looking downloads, email attachments, or ads on legitimate sites.
- *"Antivirus means I'm completely safe."* — Antivirus is a safety net, not a force field; new malware appears constantly.
- *"Only big companies are targeted."* — Everyday users are frequent targets because their logins and financial accounts are valuable and often less protected.

### 2. Main Types of Malware
| Type | Description | Analogy |
| :--- | :--- | :--- |
| **Virus** | Hides inside a file/program and spreads when run | A cold spreading when people share things |
| **Worm** | Spreads automatically across a network | A weed spreading on its own |
| **Trojan** | Pretends to be something safe so you open it | A gift box with something nasty inside |
| **Ransomware** | Locks files and demands payment to unlock them | A burglar changing your locks and charging for the key |
| **Spyware / Info Stealer** | Quietly watches and steals your data | A pickpocket going through your pockets unnoticed |
| **Adware** | Floods you with ads and tracks activity | Junk mail that never stops |

### 3. How an Info Stealer Works
Info stealers typically trick users into running them via cracked/"free" paid software, fake download sites, malicious top-of-search ads, or email attachments. Once executed:
1. You download the disguised software.
2. It runs on your PC under your user context.
3. It raids your web browser for saved passwords.
4. It sends the stolen logins to the attacker over the internet.
5. The attacker logs into your accounts as you.

### 4. Browser Storage vs. Password Managers
- **Browser Password Store:** Browsers encrypt saved passwords (`Login Data`), but the decryption key is stored on the **same computer** so the browser can autofill forms. Any program running as you can read both the file and the key and decrypt everything into plain text.
- **Password Manager Vault:** A dedicated password manager encrypts its vault behind a **master password** that exists only in your head and is typed when needed. Even if an info stealer copies the vault file, it cannot unlock it.

> [!IMPORTANT]
> **Real-World Browser Storage & OS Keyring Access**
>
> Outside the lab's stand-in script, browsers encrypt saved passwords on disk, yet an info stealer running under your user session can still decrypt them because the OS grants your session access to the key:
> - **Chromium-based browsers (Chrome, Edge, Brave):** Store credentials in an SQLite database (`Login Data` in the profile directory, e.g., `~/.config/google-chrome/Default/Login Data` on Linux or `%LocalAppData%\Google\Chrome\User Data\Default\Login Data` on Windows). On Windows, the AES key in `Local State` is protected by **DPAPI** (`CryptProtectData`), so any process running as your user can call `CryptUnprotectData` to unwrap it. On macOS it uses the **Keychain**; on Linux it uses the **OS Keyring** (GNOME Keyring / KWallet via Secret Service / D-Bus), which is unlocked automatically on desktop login.
> - **Firefox:** Stores credentials in `logins.json` with the key in `key4.db` inside the profile folder (`~/.mozilla/firefox/<profile>/` or `%AppData%\Mozilla\Firefox\Profiles\<profile>\`). Unless a **Primary Password** is configured, `key4.db` requires no user-supplied secret to decrypt `logins.json`.

### 5. Three Habits That Stop It
1. **Use a Password Manager** (and clear previously saved passwords from your browser).
2. **Enable Multi-Factor Authentication (MFA / two-step verification)** so a stolen password alone isn't enough to log in.
3. **Be careful what you download**—stick to official vendor sites and app stores, and avoid cracked software or suspicious ad/email links.

---

## Hands-On Walkthrough

### Step 1: Inspect the Quarantined Tool
Open a terminal on the lab machine and navigate to the quarantined directory:
```bash
cd ~/recovered-tool
ls
```
This reveals two files: `peek-passwords.py` and `peek-passwords.sh`.

### Step 2: Simulate the Browser Password Dump
Run the stand-in info stealer against the simulated browser store:
```bash
./peek-passwords.sh
```
The script immediately extracts 4 saved logins in plain text:
```text
[*] Found 4 saved login(s) in this browser:

  [+] https://mail.wareville.thm/
      username: holly.evergreen
      password: Winter2024!

  [+] https://bank.wareville.thm/
      username: e.scrooge
      password: M0neyB4gs$

  [+] https://shop.wareville.thm/
      username: b.baubles
      password: THM{REDACTED}

  [+] https://forum.wareville.thm/
      username: echo
      password: h0hoho2024
```
Among `b.baubles`'s credentials for `https://shop.wareville.thm/`, we find the flag: <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{y0ur_br0ws3r_sp1lls_secr3ts}</code></details>.

### Step 3: Test the Stealer Against a Password Manager Vault
Next, target resident Van Freezy's password manager vault (`.kdbx`):
```bash
./peek-passwords.sh --target vault
```
Output:
```text
[*] Trying to steal from the password-manager vault: /home/ubuntu/vault/vanfreezy.kdbx
[!] The vault is LOCKED.
[!] It needs a master password that is NOT stored on this machine.
[!] Nothing was stolen.
```
Because the master password is not stored on the machine, the vault stays locked and **nothing** is stolen.

---

## Room Questions & Answers

| Question | Answer |
| :--- | :--- |
| What two words is "malware" short for? | `Malicious Software` |
| Which type of malware pretends to be something safe so that you'll open it? | `Trojan` |
| Which type of malware quietly watches and steals your data? (One word) | `Spyware` |
| According to this task, what should you use instead of your browser to store your passwords? (Two words) | `Password Manager` |
| What is the name of the security habit, often called "two-step verification," that requires a second thing besides your password to log in? | `Multi-Factor Authentication` |
| The info stealer can read your scrambled browser passwords because the key that unlocks them is kept on the same `[ ? ]` as the passwords. | `Computer` |
| Is a cracked copy of expensive software a safe way to save money? (Yea/Nay) | `Nay` |
| What is the flag hidden among the stolen logins? | <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{y0ur_br0ws3r_sp1lls_secr3ts}</code></details> |
| When you pointed the tool at the password manager vault, what did it manage to steal? (One word) | `Nothing` |