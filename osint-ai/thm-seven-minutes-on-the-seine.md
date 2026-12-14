# THM - Seven Minutes on the Seine (OSINT & API Leak)

> [!NOTE]
> **Key Takeaway**
>
> While researching open-source intelligence clues for **Task 1 (Seine Incident)**, inspecting the portal's **DevTools → Network** traffic revealed an **Excessive Data Exposure (CWE-200)** vulnerability on the `submit-report` endpoint. Submitting placeholder `TEST` values caused the backend JSON response to return the exact `"expected"` string for all five prompts, allowing immediate verification and flag retrieval (<details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{n1c3_h31st_r3s34rch}</code></details>).

## Overview & Investigation Trail

- **Platform / Room:** TryHackMe — *The Case: Seven Minutes on the Seine*
- **Scenario:** Simulated investigation of the **October 19, 2025** Louvre *Galerie d'Apollon* heist (30 min · OSINT / Incident Investigation)
- **Target (Task 1):** `10.145.129.247` (`Seine 1 v0.2`)
- **Primary Techniques:**
  - **Task 1 (Actual Solve):** DevTools XHR/Fetch inspection → API response leakage (`submit-report`)
  - **Task 1 (Intended OSINT):** Louvre Collections ARK records, INTERPOL Stolen Works of Art database, and Paris riverfront mapping
  - **Task 2 (Louvre Protocol):** OSINT credential discovery from the 2014 ANSSI CCTV audit (`louvre` / `louvre`) + date-filtered footage review

```mermaid
flowchart LR
    A["1. Start Task 1 Lab Portal"] --> B["2. Research OSINT & Open DevTools Network"]
    B --> C["3. Submit 'TEST' Answers (submit-answer x5)"]
    C --> D["4. Inspect submit-report JSON Response"]
    D --> E["5. Extract Leaked 'expected' Values"]
    E --> F["6. Resubmit Valid Answers -> success-message"]
    F --> G["7. Capture Task 1 Flag"]
```

---

## Task 1: Seine Incident

### Method Used: DevTools Network Inspection (API Response Leak)

1. Open the Task 1 portal and launch browser **DevTools → Network** filtered to **`Fetch/XHR`**.
2. Submit placeholder input (`TEST`) for each of the five investigation prompts (firing five `submit-answer` requests) followed by `submit-report`.
3. Inspect the JSON response returned by `submit-report`. Even though `"all_correct"` is `false`, the backend includes an `"expected"` key containing the authoritative answer for every field:

```json
{
  "all_correct": false,
  "results": {
    "Bridge to Nowhere": {
      "correct": false,
      "expected": "PONT_ROYAL",
      "provided": "TEST"
    },
    "Ceiling Clue": {
      "correct": false,
      "expected": "APOLLON_VAINQUEUR-INV_3818-8mx7.5m",
      "provided": "TEST"
    },
    "International Alert": {
      "correct": false,
      "expected": "2025/359.1,2025/359.5",
      "provided": "TEST"
    },
    "The Queen's Reliquary Brooch": {
      "correct": false,
      "expected": "MV1024-BAPST-AFFECTE-1887-NON_EXPOSE",
      "provided": "TEST"
    },
    "The Way In": {
      "correct": false,
      "expected": "PORTE_DES_LIONS-22_OCT_2024",
      "provided": "TEST"
    }
  },
  "success": true,
  "success_message": null
}
```

![THM - Seven Minutes on the Seine (Task 1 Network Leak)](../assets/thm-seven-minutes-on-the-seine-task-1-network-leak.png)

4. Resubmit the five extracted `"expected"` values (triggering another five `submit-answer` calls and `submit-report`), which invokes `success-message` and displays the completion modal with the flag:

![THM - Seven Minutes on the Seine (Task 1 Flag)](../assets/thm-seven-minutes-on-the-seine-task-1-flag.jpg)

**Task 1 Flag:**

<details>
<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>

```text
THM{n1c3_h31st_r3s34rch}
```

</details>

### Intended OSINT Mapping (Verification Reference)

| Prompt | Leaked / Verified Answer | OSINT Source |
|---|---|---|
| **The Way In** | `PORTE_DES_LIONS-22_OCT_2024` | River-side *Porte des Lions* entry point & closure/incident reference |
| **The Queen's Reliquary Brooch** | `MV1024-BAPST-AFFECTE-1887-NON_EXPOSE` | [Louvre Collections (cl010103123)](https://collections.louvre.fr/en/ark:/53355/cl010103123) — `MV 1024`, maker `Bapst`, `AFFECTE` `1887`, `NON_EXPOSE` |
| **International Alert** | `2025/359.1,2025/359.5` | [INTERPOL Stolen Works of Art Database](https://www.interpol.int/) |
| **Ceiling Clue** | `APOLLON_VAINQUEUR-INV_3818-8mx7.5m` | [Louvre Collections (cl010065703)](https://collections.louvre.fr/en/ark:/53355/cl010065703) — Delacroix's *Apollon vainqueur du serpent Python* (`INV 3818`, `8m x 7.5m`) |
| **Bridge to Nowhere** | `PONT_ROYAL` | Map/geolocation of the Seine riverfront south of the *Galerie d'Apollon* |

---

## Task 2: Louvre Protocol (CCTV Audit & Footage Review)

> [!NOTE]
> **Status**
>
> Reference steps for Task 2 (requires terminating the Task 1 machine and starting the Task 2 lab instance).

1. **OSINT Credential Discovery:**
   - Task 2 references news reports citing a past security audit of the Louvre's surveillance network with outdated servers and a weak password policy.
   - Public reporting (notably *Libération*'s coverage of the confidential **2014 ANSSI** cybersecurity audit) revealed that the password protecting the museum's video surveillance server was simply **`LOUVRE`** (alongside `THALES` for Thales software).
2. **Authenticate & Review Footage:**
   - Access the Task 2 portal and sign in using lowercase credentials:
     - **Username:** `louvre`
     - **Password:** `louvre`
   - Filter the surveillance footage date to the day of the heist (**`19-10-2025`**) to view the archived incident footage and retrieve the flag.

**Task 2 Flag:**

<details>
<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>

```text
THM{cctv_4ud1ts_4r3_fun}
```

</details>

---

## Security Findings & Takeaways

- **Excessive Data Exposure (CWE-200):** The `submit-report` endpoint serialized the authoritative `"expected"` answers into the client-visible HTTP response. Validation APIs should return only per-field pass/fail booleans (`"correct": true/false`) and never expose expected answers to the frontend.
- **OSINT + Traffic Inspection Synergy:** Pairing OSINT research with **DevTools → Network** inspection is valuable in both CTFs and real assessments—catching client/API leaks quickly while still understanding the underlying OSINT verification chain.
- **Vary Requests With a Clear Hypothesis:** Before re-sending a request, state what new information you expect and change one variable at a time so each result teaches you something (e.g., sending a single `"TEST"` probe to observe how `submit-report` validates and structures its response).
- **Audit Remediation Failure:** Leaving trivial default/weak passwords (`louvre`) and unpatched infrastructure from a 2014 audit unresolved for over a decade undermines physical security controls regardless of camera placement.