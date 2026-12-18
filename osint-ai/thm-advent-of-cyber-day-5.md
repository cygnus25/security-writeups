# TryHackMe â€” Advent of Cyber (Day 5): OSINT & Document Metadata

> [!NOTE]
> **Key Takeaway**
>
> To understand how the bandits crafted hyper-personalized phishing emails for every Wareville resident without breaking into anything, McSkidy walks through an **OSINT (Open Source Intelligence)** investigation of *The Wareville Gazette*. By combining four public sourcesâ€”the **Our Team** staff page (email format), `robots.txt` (`Disallow:` pointing to an unlinked page), `exiftool` metadata inside `WarevilleGazetteAnnualReport2025.pdf` (`Author: jfrostwood`), and a public bioâ€”we build a complete target profile for **Jamie Frostwood** without touching a single exploit.

---

## Scenario Overview

Every phishing email that emptied Wareville felt personalâ€”referencing each resident's job, boat, or bakery by name. Rather than breaching systems, attackers gathered this context passively using **OSINT**: publicly accessible information that leaves no trace on the target's logs.

![aoc-day5-osint-profile](../assets/aoc-day5-osint-profile.png)

---

## Hands-On Walkthrough

### Step 1: Recon the Public Staff Page
Open `http://MACHINE_IP` in Firefox to view **The Wareville Gazette**. Navigating to **Our Team** reveals employee names, roles, and the corporate email format (`firstname.lastname@gazette.thm`).

![aoc-day5-wareville-gazette](../assets/aoc-day5-wareville-gazette.jpg)

### Step 2: Check `robots.txt` for Unlinked Pages
Visit `http://MACHINE_IP/robots.txt`. While `robots.txt` asks search engines not to index listed paths, it is completely public and does not restrict access. Reading the `Disallow:` entry reveals an unlinked page on the site hosting an annual report PDF.

### Step 3: Extract PDF Metadata with `exiftool`
Download `WarevilleGazetteAnnualReport2025.pdf` to `~/Downloads` and inspect its hidden document metadata:

```bash
exiftool ~/Downloads/WarevilleGazetteAnnualReport2025.pdf
```

Checking the `Author` field reveals the system username **`jfrostwood`**.

### Step 4: Pivot on the Username
Because users commonly reuse handles across platforms (automatable with tools like **Sherlock** or **WhatsMyName**), searching `jfrostwood` on the unlinked Gazette page ties the username to **Jamie Frostwood** (Features Editor), along with their role and personal bio.

---

## Defensive Takeaway

Unlike software vulnerabilities, OSINT exposure cannot be patched with an update. Defense requires:
- Auditing what staff details and bios are published publicly.
- Stripping metadata (`Author`, `Creator`, GPS/EXIF) from documents and images before uploading.
- Treating anything published online as permanently public.

---

## Summary of Answers

| Question | Answer |
|---|---|
| File that tells search engines which pages to skip | `robots.txt` |
| Username stored in the report's metadata | `jfrostwood` |
| Member of Gazette staff the username belongs to | `Jamie Frostwood` |