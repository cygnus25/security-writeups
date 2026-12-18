# TryHackMe â€” Advent of Cyber (Day 3): Phishing & Social Engineering

> [!NOTE]
> **Key Takeaway**
>
> Wareville wasn't emptied by a firewall exploitâ€”it was emptied by a **social engineering** campaign: a personalized phishing email promising a fully paid December off. This room covers the three psychological levers attackers pull (**Authority**, **Tempting Offer**, **Urgency**), why AI-written phishing erases old grammar/scale tells, the five concrete red flags to inspect on every email, and the core defense sequence: **verify the source -> verify the destination -> verify the request via a second channel**.

---

## Scenario Overview

On December 1st, McSkidy wakes up to an empty town and a SOC wall full of alerts. Every resident except McSkidy fell for a personalized email offering a fully paid December off, courtesy of their employer. No software vulnerability was exploited; the attacker targeted **human judgment** through **phishing**.

![aoc-day3-phishing-lifecycle](../assets/aoc-day3-phishing-lifecycle.png)

---

## 1. Phishing Is Persuasion, Not Hacking

**Phishing** is a form of **social engineering**â€”manipulating people rather than breaking into machines. Even heavily defended organizations (such as the $120M+ fake-invoice fraud against Google and Facebook) can be bypassed when an attacker persuades a human to act.

### The Three Psychological Levers
1. **Authority:** Claiming to come from the reader's employer or someone in charge (`TBFC HR`).
2. **Tempting Offer:** Dangling an unexpected reward ("entire December off, fully paid!") to lower the reader's guard.
3. **Urgency:** Pressuring the reader to act immediately before the offer disappears, preventing a pause to verify.

> [!NOTE]
> **Why Scale & Grammar No Longer Give Phishing Away**
>
> AI allows attackers to generate thousands of unique, personalized, grammatically flawless emails at scale. Good spelling and personalization are no longer proof that an email is safeâ€”the reader is the last line of defense.

---

## 2. Five Red Flags & How to Check Them

| # | Red Flag | What to Check |
|---|---|---|
| 1 | **Real sender vs. display name** | Expand the sender name (`TBFC HR`) to inspect the actual email address behind it |
| 2 | **Lookalike domains** | Watch for homoglyphs (`wareviIle.thm` with capital `I` vs. lowercase `l`), added words (`wareville-hr.thm`), or typos (`warevile.thm`) |
| 3 | **Masked links** | **Hover** on desktop (or **long-press** on mobile) to preview the true destination URL before clicking |
| 4 | **Urgency & pressure** | Treat artificial deadlines as a signal to slow down, not speed up |
| 5 | **Generic greetings** | Phrases like `Dear Customer` often indicate mass targeting (though AI can personalize this too) |

### The Verification Order (McSkidy's Habit)
1. **Verify the source:** Check the true sender address and domain.
2. **Verify the destination:** Hover/long-press every link or button before clicking.
3. **Verify the request:** For unexpected or urgent requestsâ€”especially if an account may have been compromisedâ€”confirm through a **second channel** (a known-good phone number or separate contact method, never one inside the suspicious email).

---

## 3. Hands-On: Triaging the Wareville Inbox

In the interactive **Wareville Inbox** exercise, we applied all five checks to each incoming emailâ€”expanding sender addresses, hovering links, and weighing urgency/offers while remembering that:
- Genuine emails can still sound urgent or alarming.
- Compromised real accounts can send phishing from a legitimate address, making second-channel verification essential.

---

## Summary of Answers

| Question | Answer |
|---|---|
| General category of attack for phishing | `Social engineering` |
| Persuasion lever created by time pressure | `Urgency` |
| Phishing targets `______` rather than machines | `People` |
| Desktop action to preview a link without clicking | `Hover` |
| Deceptive domain like `@wareviIle.thm` | `Lookalike domain` |
| Separate, known-good route to confirm a request | `Second channel` |
| Wareville inbox pass-threshold flag | Completed in room |