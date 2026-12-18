# TryHackMe â€” Advent of Cyber (Day 9): Next Door Neighbour (IDOR)

> [!NOTE]
> **Key Takeaway**
>
> Logging into *The Wareville Gazette* subscriber portal as McSkidy (`mcskidy:h0meAl0ne2026`) reveals an **Insecure Direct Object Reference (IDOR)** in `/account.php?user_id=54`. The server checks **authentication** ("are you logged in?") but skips **authorisation** ("do you own `user_id`?"). Enumerating down to `user_id=1` (the Gazette's head of security) exposes their private account notes and the flag <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{n3v3r_ch3ck3d_th3_t1ck3t}</code></details>.

---

## Scenario Overview

Worried about what the **GET Bandits** may have accessed in *The Wareville Gazette*'s subscriber portal, McSkidy logs in with her own subscriber credentials (`mcskidy:h0meAl0ne2026`) to test whether the portal properly enforces object-level access control.

---

## Hands-On Walkthrough

### Step 1: Spot the Direct Object Reference
After signing in, McSkidy's account page loads at:

```text
http://MACHINE_IP/account.php?user_id=54
```

The `user_id` query parameter tells the server which subscriber slot to fetch and render.

![aoc-day9-idor-url-bar](../assets/aoc-day9-idor-url-bar.png)

### Step 2: Enumerate `user_id` Down to `1`
Changing `user_id=54` to another integer immediately loads another subscriber's name, subscription, email, delivery address, and private account notesâ€”no special tools or payloads required.

Because accounts are assigned sequentially from `1`, enumerating down to `user_id=1` accesses the Gazette's head of security account and reveals the flag in the private notes: <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{n3v3r_ch3ck3d_th3_t1ck3t}</code></details>.

---

## Why It Happened & Why Obfuscation Fails

![aoc-day9-auth-vs-authz](../assets/aoc-day9-auth-vs-authz.jpg)

- **Authentication vs. Authorisation:** Authentication verifies *who you are* (login). Authorisation verifies *whether you are allowed to access this specific resource*. Skipping the second check creates an IDORâ€”even on your own request (`user_id=54`).
- **Base64 encoding (`user_id=NTQ=`) is not a fix:** Base64 is reversible encoding, not encryption (`base64 -d` or CyberChef decodes `NTQ=` back to `54` in seconds).
- **Random UUIDs alone are not a full fix:** They prevent sequential guessing, but if an identifier leaks via a shared link or email, the server still hands over the record.
- **Real Fix:** Enforce **server-side ownership/authorisation checks** on every request (verifying the logged-in session owns or is permitted to view the requested `user_id`).

---

## Summary of Answers

| Question | Answer |
|---|---|
| Parameter in the address bar deciding which account displays | `user_id` |
| Flag in the head of security's account notes (`user_id=1`) | <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{n3v3r_ch3ck3d_th3_t1ck3t}</code></details> |