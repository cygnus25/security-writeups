# TryHackMe â€” Advent of Cyber (Day 6): LLMs, Next-Token Prediction & AI Triage

> [!NOTE]
> **Key Takeaway**
>
> To understand how attackers generated hundreds of hyper-personalized phishing emails in a single morning, McSkidy examines **Large Language Models (LLMs)** using **ELF** and **AIDE**. This room covers **next-token prediction**, **transformer attention**, **hallucinations**, and two practical SOC workflows: **email phishing analysis** (`https://tbfc-holiday-2026.thm/confirm`, `townhall@warevile.thm` typosquatting `wareville.thm`) and **multi-stage prompting** for security research on Wareville Harbour.

---

## Scenario Overview

No human could manually write hundreds of unique, personalized phishing emails tailored to every resident's name, role, and manager in one morning. That scale points directly to a **Large Language Model (LLM)**. Using two built-in assistantsâ€”**ELF** (*Everyday Language Friend*) and **AIDE** (*AI Investigation and Detection Engine*, connected to Wareville's internal docs)â€”we inspect both how LLMs generate text and how defenders use them for triage and research.

```mermaid
flowchart LR
    A["Context / Prompt<br/>(Employee Name & Role)"] --> B["Transformer Attention<br/>(Relates all words)"]
    B --> C["Next-Token Prediction<br/>(One token at a time)"]
    C --> D["Generated Output<br/>(Fluent, but check for hallucinations)"]
```

---

## 1. How LLMs Work (ELF)

- **Next-Token Prediction:** Rather than "thinking" or looking up verified facts, an LLM reads the prompt and everything generated so far, then predicts the single most probable next **token** (roughly a word, or sub-word chunk), repeating **one token at a time** until complete.
- **Transformer Architecture & Attention:** Unlike older left-to-right models, transformers process the entire input simultaneously using **attention**, tracking how every word relates to every other word (keeping names, roles, and pronouns coherent across paragraphs).
- **Hallucination:** Because LLMs predict probable text rather than verifying truth, they can output fluent, confident fabrications (fake phone numbers, non-existent policies, or invented stats).

---

## 2. LLM for Email Analysis & Security Research (AIDE)

### Email Analysis
Providing **AIDE** with a clear role/instruction prompt (`"I will send you an email. Analyse whether it is phishing and explain why."`) followed by the Wareville lure highlights:
- **Suspicious URL:** `https://tbfc-holiday-2026.thm/confirm`
- **Deceptive Sender:** `townhall@warevile.thm` (**typosquatting**â€”missing an `l` from `wareville.thm`)

![aoc-day6-aide-phishing](../assets/aoc-day6-aide-phishing.png)

### Multi-Stage Prompting for Security Research
Instead of asking one giant question, **multi-stage prompting** builds context step-by-step:
1. *"What is Wareville Harbour?"* -> Understand operations.
2. *"What services are most critical to protect there?"* -> Identify priority assets.
3. *"How can attackers exploit each of these services?"* -> Derive actionable hardening steps (including securing the lighthouse sensor).

![aoc-day6-harbour-llm](../assets/aoc-day6-harbour-llm.jpg)

Because AIDE is integrated with Wareville's internal documentation (similar to plugins/connectors in modern AI assistants), it grounds its answers in local operational docs rather than generic training data alone.

---

## Summary of Answers

| Question | Answer |
|---|---|
| What an LLM predicts at each step | `next-token` |
| Term for fluent but factually wrong LLM output | `hallucination` |
| Phrase ELF ends its explanation with | `one token at a time` |
| Suspicious URL highlighted in the email | `https://tbfc-holiday-2026.thm/confirm` |
| Sender spoofing technique (`warevile.thm`) | `typosquatting` |
| Lighthouse sensor flag | Completed in room |