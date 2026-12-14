# THM - Wareville Watch (SOC, SIEM & Alert Triage)

> [!NOTE]
> **Key Takeaway**
>
> In **Advent of Cyber Day 13 (Wareville Watch)**, we stepped into McSkidy's Security Operations Centre (SOC) during a town-wide blackout to trace how raw **events** become **logs**, how a **SIEM** ingests host and network logs and applies **detection rules** to raise **alerts**, and how an analyst uses **context and timeline analysis** to close expected activity (`HOUSE-GENERATOR`) while escalating a genuine lead (`GRID-TRAIN-01`) with an evidence-only **hand-off**.

---

## Overview & SOC Triage Flow

- **Platform / Context:** TryHackMe — Advent of Cyber (Day 13: Wareville Watch)
- **Domain:** Blue Team / SOC L1 Operations (Log Collection, SIEM Detection, Alert Triage, Escalation & Hand-off)
- **Key Discipline:** An **alert is a question, not a verdict.** Never confuse an unverified lead with a confirmed incident, and never speculate on attribution in a shift hand-off.

```mermaid
flowchart LR
    A["Host & Network Sources<br/>(Thousands of Events)"] --> B["SIEM Ingestion<br/>(Centralized Logs)"]
    B --> C["Detection Rules<br/>(Raise Alerts)"]
    C --> D{"Analyst Triage<br/>(Check Context & Timeline)"}
    D -->|"Expected / Scheduled"| E["Close Alert<br/>(Document Reason)"]
    D -->|"Suspicious Lead"| F["Escalate for Investigation<br/>(Evidence-Only Hand-off)"]
    F -->|"Proven by Deeper IR"| G["Confirmed Incident"]
```

---

## Step-by-Step Walkthrough

### 1. Watching a Network (Establishing Baseline "Normal")
Every network record has two core endpoints and a decision:
- **Source:** Where the connection started.
- **Destination:** Where the connection was going.
- **Action:** The enforcement decision made by an inline device (e.g., firewall `Allowed` vs. `Blocked`).

Initial baseline record from Wareville Watch:

```text
Time:         08:02
Source:       SCHOOL-LAPTOP-03
Destination:  school.wareville.local
Action:       Allowed
```

- **Interpretation:** Normal, permitted traffic from `SCHOOL-LAPTOP-03` to `school.wareville.local`. Understanding normal baseline traffic is what makes anomalous records stand out later.

---

### 2. Log Sources & SIEM Architecture
Devices generate logs continuously across the environment. Rather than inspecting machines individually, agents/forwarders ship logs centrally into a **SIEM (Security Information and Event Management)** platform (**log collection / ingestion**), normalize them into a common format, correlate them, and evaluate **detection rules** to raise **alerts**.

- **Host sources** (*what happened on a machine*): laptops (`SCHOOL-LAPTOP-03`), servers (`BANK-SERVER-01`), workstations, grid controllers (`GRID-TRAIN-01`).
- **Network sources** (*what travelled between machines*): firewalls, proxies, DNS servers (`TOWN-DNS-01`).

![THM - Wareville Watch (SIEM Log Collection & Detection)](../assets/thm-wareville-watch-siem-log-collection-detection.png)

---

### 3. The Funnel: Event → Alert → Incident
Each stage narrows the volume of data and requires justification to move forward:

1. **Event** (*Thousands/day*) — Something happened on a device; recorded with no judgement.
2. **Alert** (*Handful/day*) — A **detection rule** flagged selected event(s) for human review.
3. **Incident** (*Only what is proven*) — **Analyst judgement** + evidence confirms a real security problem requiring response.

![THM - Wareville Watch (Event Alert Incident Funnel)](../assets/thm-wareville-watch-event-alert-incident-funnel.png)

#### Case 1: Expected Activity (Benign True Positive)
```text
Time:         08:05
Source:       MCSKIDY-SOC
Destination:  HOUSE-GENERATOR
Alert:        Generator controller accessed
```

- **Supporting Context (Maintenance Schedule):** `Daily generator status check: 08:05`.
- **Analyst Decision:** **Expected activity — Close the alert** and document *why* it was closed so the next shift has an audit trail. Closing a verified benign alert is a successful triage outcome, not a miss.

---

### 4. Timeline Investigation (`GRID-TRAIN-01`)
When Wareville lost power, a second alert fired:

```text
Alert:  Grid controller heartbeat lost
Asset:  GRID-TRAIN-01
Raised: 08:15
```

**Approved destinations for `GRID-TRAIN-01`:**
- `updates.wareville.local`
- `soc.wareville.local`

**Chronological Timeline:**

| Time | Source | Destination | Result | Triage Assessment |
|---|---|---|---|---|
| `08:11` | `GRID-TRAIN-01` | `updates.wareville.local` | Allowed | **Routine** — destination is on the approved list |
| `08:12` | `TBFC-LAPTOP-07` | `GRID-TRAIN-01` | Test account sign-in | **Context / Lead** — tells us where to look, but does not prove malicious action or who used the laptop |
| `08:13` | `GRID-TRAIN-01` | `10.10.24.19` | Allowed (3 connections) | **Pinned Evidence** — bare IP not on approved list, no DNS/record tying it to approved hosts |
| `08:14` | `GRID-TRAIN-01` | `soc.wareville.local` | Controller stopped sending heartbeat | **Pinned Evidence** — immediate availability loss 1 minute after unapproved connections |

![THM - Wareville Watch (Grid Timeline & Decision)](../assets/thm-wareville-watch-grid-timeline-decision.png)

- **Why not Close?** Throwing away unapproved outbound connections immediately followed by a lost heartbeat drops a strong lead.
- **Why not Declare Confirmed Attack?** The timeline proves *what* happened, not *who* did it, *how* they reached the controller, *what* data crossed `10.10.24.19`, or whether it caused the town-wide blackout.
- **Measured Call:** **Escalate for investigation.**

---

### 5. Writing a Clean Shift Hand-off (Lead vs. Confirmed Incident)
A disciplined SOC hand-off strictly separates **observed facts** from **unproven conclusions**. Naming an unproven attacker or claiming this caused the blackout risks sending the next analyst down a false trail.

![THM - Wareville Watch (Lead vs Confirmed Incident)](../assets/thm-wareville-watch-lead-vs-confirmed-incident.png)

**McSkidy's 3-Part Hand-off Note:**
1. **Affected asset:** `GRID-TRAIN-01`
2. **Useful observation:** Contacted an unapproved destination (`10.10.24.19`) three times (`08:13`) immediately before its heartbeat stopped (`08:14`).
3. **Next action:** Escalate for further investigation (network traffic, system logs, and `TBFC-LAPTOP-07` context).

---

## Room Questions & Answers

<details>
<summary><strong>Answer Summary (Click to Expand)</strong></summary>

| Task / Question | Answer |
|---|---|
| Which device started the normal connection? | `SCHOOL-LAPTOP-03` |
| Where was the connection going? | `school.wareville.local` |
| What is the platform that collects logs from across the network and applies detection rules to them? | `SIEM` |
| Logs that come from a device itself, such as a laptop or server, are which kind of log source? | `host` |
| What does a SIEM apply to the collected logs to decide what needs a person's attention? | `detection rules` |
| What do we call a stored record of one or more events? | `log` |
| Before any detection rule matches it, what do we call the single generator controller access at 08:05? | `event` |
| Which context showed that the generator alert was expected? | `maintenance schedule` |
| Does an alert alone confirm that an incident has happened? | `No` |
| Which destination was not approved for GRID-TRAIN-01? | `10.10.24.19` |
| What happened immediately after the repeated connections? | `The controller heartbeat stopped` |
| What should McSkidy do with the alert? | `Escalate for investigation` |
| At this point, is the grid activity a confirmed incident, or still a lead to investigate? | `Lead to investigate` |
| Should the hand-off name who caused the activity? | `No` |
| Flag revealed on the case-closed screen | *(Completed in Wareville Watch)* |

</details>

---

## Sources & Further Reading

- **NIST SP 800-61 Rev. 3:** [Incident Response Recommendations and Considerations for Cybersecurity Risk Management](https://csrc.nist.gov/pubs/sp/800/61/r3/final) — Authoritative lifecycle for detection, analysis, triage, escalation, and documentation.
- **NIST SP 800-92:** [Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final) — Core reference on host vs. network log sources, centralized log collection, normalization, and retention.
- **MITRE — 11 Strategies of a World-Class Cybersecurity Operations Center:** [MITRE SOC Book (PDF/Guide)](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center) — Industry benchmark for SOC triage workflows, escalation discipline, and shift hand-offs.

---

## What's Next (Recommended Rooms)

Free TryHackMe rooms to take each part of McSkidy's shift further:

- [ ] [SOC Fundamentals](https://tryhackme.com/room/socfundamentals) — How a Security Operations Centre runs, from its people and processes to its tools.
- [ ] [Introduction to SIEM](https://tryhackme.com/room/introtosiem) — How a SIEM collects logs and raises alerts, in more depth than Wareville Watch.
- [ ] [Intro to Logs](https://tryhackme.com/room/introtologs) — What logs record and how host and network sources differ.
- [ ] [SOC L1 Alert Triage](https://tryhackme.com/room/socl1alerttriage) — How a first-line analyst works an alert from first look to decision.

---

## Glossary & Jargon Explained

| Term | Plain-English Meaning |
|---|---|
| **SOC (Security Operations Centre)** | The central team and command hub that monitors an organization's devices, networks, and applications around the clock to detect, investigate, and respond to security threats. |
| **SIEM (Security Information and Event Management)** | A central platform that collects logs from across the entire environment, formats them consistently, correlates related records, and runs detection rules to alert analysts. |
| **Event** | A single observable action that occurred on a device or network (e.g., a user login, a file open, or a network connection), recorded without any judgement of good vs. bad. |
| **Log** | A stored, timestamped record of one or more events written by an operating system, application, or network device. |
| **Alert** | A notification raised when a SIEM detection rule matches one or more events. An alert is a **question** for an analyst to investigate, not proof of an attack. |
| **Incident** | A **confirmed** security problem backed by evidence that requires formal containment, eradication, and recovery. |
| **Host Log Source** | Logs generated directly by an endpoint device itself (laptops, desktops, servers, controllers) showing what happened *on* the machine (logins, processes, file access). |
| **Network Log Source** | Logs generated by infrastructure sitting *between* devices (firewalls, proxies, DNS servers, routers) showing traffic moving *across* the network. |
| **Log Collection / Ingestion** | The process of agents or forwarders shipping logs from distributed devices into a central SIEM and normalizing them into a common searchable schema. |
| **Correlation** | Linking multiple separate log entries together (by IP, username, asset, or timestamp) to spot patterns that wouldn't look suspicious in isolation. |
| **Detection Rule** | Logic configured inside a SIEM that watches incoming logs for specific conditions or patterns (e.g., repeated failed logins, access to a critical controller, or traffic to an unapproved IP) and triggers an alert when matched. |
| **Source & Destination** | In a network log, the **source** is the device initiating the connection and the **destination** is the target device, IP address, or domain it is trying to reach. |
| **Firewall** | A network security device or software that inspects traffic against a set of rules and decides whether to **Allow** or **Block** each connection. |
| **DNS (Domain Name System)** | The "phonebook" of a network that translates human-readable domain names (like `school.wareville.local`) into numeric IP addresses (like `10.10.24.19`). |
| **Heartbeat** | A small, periodic "I'm still alive" signal sent by a monitored device or service to a monitoring system. A missing heartbeat signals the device went offline, crashed, or lost network connectivity. |
| **Test Account** | A non-personal account used by administrators for testing, rehearsals, or scheduled maintenance rather than everyday work. Seeing one outside a maintenance window is a useful investigative clue. |
| **Allowlist (Approved List)** | An explicit list of known-good domains, IP addresses, or applications that a system is permitted to communicate with. Anything outside the list warrants scrutiny. |
| **Alert Triage** | The initial assessment process where an L1 SOC analyst reviews an alert alongside context (schedules, timelines, baselines) to decide whether to close it, investigate further, or escalate it. |
| **Expected Activity (Benign True Positive)** | An alert where the detection rule fired accurately on a real event, but context (such as a maintenance schedule) confirms the activity was authorized and harmless. |
| **Lead vs. Verdict** | A **lead** is verified evidence pointing to something suspicious that needs deeper investigation; a **verdict** is a proven conclusion about who caused it, how, and why. |
| **Escalation** | Passing an unresolved or high-risk alert up to a senior analyst (L2/L3) or Incident Response team when deeper investigation or broader authority is needed. |
| **Hand-off (Shift Handover)** | A concise, factual summary written when passing a case to another analyst or shift—stating the affected asset, verified observations, and recommended next steps without unsupported speculation. |