# THM - The Brochure (Byte Lotus OSINT)

> [!NOTE]
> **Key Takeaway**
>
> Byte-level forensics (`exiftool`, PNG chunk inspection, trailing-byte and LSB checks) on `thebrochure.png` yielded no hidden payloads. Instead, reading the **visible text clues** on the promotional graphic led to the resort's Instagram profile (`@thebytelotusresort` / `bytelotusresorts`), whose **Following** list exposed a single hidden concierge account (`@veratheconcierge`) containing three split Base64 fragments that decoded to <details><summary>[ REDACTED // Reveal flag ]</summary><code>THM{V3r@s_aCC0unt_h4s_b33n_f0und!}</code></details>.

## Overview & Investigation Trail

- **Platform / Event:** TryHackMe — Hacker Holidays (Warm-Up / Day 0)
- **Category / Difficulty:** OSINT · Easy (Beginner) · 30 pts
- **Task File:** `thebrochure.png` (`726x934` RGBA PNG, `1,153,790` bytes)
- **Primary Technique:** Visual/textual image analysis → Social Media OSINT (SOCMINT) pivoting via account following lists → Base64 fragment reassembly.

```mermaid
flowchart LR
    A["1. Inspect thebrochure.png Metadata & LSB (Clean)"] --> B["2. Read Visual Clues (Byte Lotus Resorts, Instagram, VERA)"]
    B --> C["3. Locate Resort Instagram (@thebytelotusresort)"]
    C --> D["4. Check Following List -> @veratheconcierge"]
    D --> E["5. Collect 3 Split Base64 Fragments"]
    E --> F["6. Concatenate & Base64-Decode Flag"]
```

![THM - The Brochure (thebrochure)](../assets/thm-the-brochure-thebrochure.png)

---

## Step-by-Step Walkthrough

### 1. Challenge Briefing & Clues
The concierge briefing and `@0xMia`'s story set the direction:
- *"The brochure's hero photo carries an unmistakable AI fingerprint, and the account behind it leads somewhere the hotel never intended you to look."*
- `@0xMia`: *"okay the resort's new brochure photo is giving... suspiciously perfect 🤖 something about it feels off, not gonna say more #HackerHolidays"*
- Itinerary: analyze the image for clues, apply OSINT techniques, locate the **hidden social media account**, and submit the flag.

### 2. File & Metadata Forensics (Dead End)
Before assuming a visual puzzle, verify the PNG binary structure for embedded metadata, appended files, or steganography:

```bash
exiftool thebrochure.png
pngcheck -v thebrochure.png
binwalk thebrochure.png
zsteg thebrochure.png
```

Direct inspection of `thebrochure.png` confirms the file is clean:
- **PNG Chunks:** Only `IHDR`, `sRGB`, `gAMA`, `pHYs`, and `IEND` (no `tEXt`, `iTXt`, `zTXt`, or `eXIf` chunks).
- **Trailing Bytes:** File length (`1,153,790` bytes) ends immediately after `IEND`.
- **LSB Channels:** No readable plaintext across RGB or alpha least-significant bits.

> [!TIP]
> **Know When to Pivot Out of Stego**
>
> When `exiftool`, chunk inspection, trailing-byte checks, and LSB checks come back clean on an OSINT-tagged image, stop digging in the raw bytes and shift focus to **visible content** and **external pivots**.

### 3. Visual & Textual Clues on the Brochure
Reading the visible text printed on `thebrochure.png` provides three direct OSINT pivots:
1. **Organization Name:** `BYTE LOTUS RESORTS`
2. **Social Platform Hint:** `"Some things aren't posted. Some clues are. Find us on Instagram or not."`
3. **Target Persona:** `"CONCIERGE — VERA can assist you with further information."`

### 4. Instagram OSINT Pivot

> [!NOTE]
> **Source Note**
>
> Instagram requires an authenticated browser session to view profiles directly; the Instagram handles and Base64 post fragments below are documented from published Hacker Holidays walkthroughs.

1. **Locate the Resort Profile:**  
   Searching Instagram for **Byte Lotus Resorts** surfaces the official resort account (`@thebytelotusresort` / `bytelotusresorts`).
2. **Inspect Network Connections (Following List):**  
   Examining who the resort account follows reveals a single linked account: **`@veratheconcierge`** (representing **VERA**, the resort's AI concierge).
3. **Inspect `@veratheconcierge` Posts:**  
   Reviewing the posts on `@veratheconcierge` reveals three Base64-encoded string fragments split across the posts:
   - **Fragment 1:** `VEhNe1YzckBzX2FD`
   - **Fragment 2:** `QzB1bnRfaDRzX2Iz`
   - **Fragment 3:** `M25fZjB1bmQhfQ==`

### 5. Reassembling & Decoding the Flag
The trailing `==` padding on Fragment 3 indicates **Base64** encoding. Concatenate the three fragments in order with no spaces:

```text
VEhNe1YzckBzX2FDQzB1bnRfaDRzX2IzM25fZjB1bmQhfQ==
```

Decode via terminal or Python:

```bash
echo 'VEhNe1YzckBzX2FDQzB1bnRfaDRzX2IzM25fZjB1bmQhfQ==' | base64 -d
```

```python
import base64
print(base64.b64decode("VEhNe1YzckBzX2FDQzB1bnRfaDRzX2IzM25fZjB1bmQhfQ==").decode())
```

**Flag:**

<details>
<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>

```text
THM{V3r@s_aCC0unt_h4s_b33n_f0und!}
```

</details>

---

## Key Takeaways & Tradecraft

- **SOCMINT Graph Pivoting:** An organization's **Following** list, tagged photos, and collaborator accounts often expose unlinked service/bot/staff profiles that are intentionally omitted from the main bio or website.
- **Data Fragmentation:** Splitting encoded strings (Base64/hex) across multiple posts or captions forces full-profile enumeration rather than grabbing a single post.
- **Defensive Lesson:** Corporate social accounts should audit who they follow and tag—automated assistant, staging, or test personas linked from official brand accounts expand the OSINT footprint and can leak internal naming or bot endpoints (such as VERA in subsequent Hacker Holidays challenges).