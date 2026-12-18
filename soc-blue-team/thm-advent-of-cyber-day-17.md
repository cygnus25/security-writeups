# TryHackMe — Advent of Cyber (Day 17): Digital Forensics & Magic Bytes

> [!NOTE]
> **Key Takeaway**
>
> Recovered a corrupted evidence file (`grid_dump`) left behind by the GET Bandits by identifying its `JFIF` / `Exif` markers with `xxd`, restoring its wiped `FF D8 FF` JPEG magic bytes in `hexedit`, extracting EXIF timestamp and GPS metadata (`2026:12:15 03:47:22`, London) via `exiftool`, and uncovering an encrypted hidden Zip archive (`orders.txt`) with `strings`, `binwalk`, and `unzip -P bl4ck0ut` to reveal the C2 server (`10.10.13.37`) and power-restoration instruction (`disable grid lockout`).

---

## Scenario Overview

The GET Bandits have cut the power across Wareville, leaving McSkidy's SOC hall running on a dying backup generator. On a machine at the power grid, McSkidy recovers a single extensionless, damaged file named `grid_dump` that refuses to open.

Our objective is to:
1. Identify the true file type and repair its corrupted header (magic bytes).
2. Inspect the repaired image and extract hidden EXIF metadata (timestamp and GPS coordinates).
3. Uncover and extract any concealed text or embedded files hidden inside the image.

```mermaid
flowchart LR
    A["Corrupted File<br/>(grid_dump)"] --> B["Identify & Inspect<br/>(file + xxd)"]
    B --> C["Restore Magic Bytes<br/>(hexedit: FF D8 FF)"]
    C --> D["Inspect Image & EXIF<br/>(exiftool + Maps)"]
    D --> E["Find Hidden Text & Archive<br/>(strings + binwalk)"]
    E --> F["Extract Payload<br/>(unzip -P bl4ck0ut)"]
```

---

## Task 1 — Identifying & Repairing the Corrupted File

### Step 1: Check File Type with `file`
Navigate to `~/Desktop` and ask the system what `grid_dump` is:

```bash
cd Desktop
ls
file grid_dump
```

![aoc-day17-file-grid-dump](../assets/aoc-day17-file-grid-dump.png)

The system reports `grid_dump: data`, meaning it cannot match a known file signature at the start of the file.

### Step 2: Inspect Raw Bytes with `xxd`
View the first two lines of the hex dump to see what survived:

```bash
xxd grid_dump | head -2
```

![aoc-day17-xxd-header](../assets/aoc-day17-xxd-header.png)

The first three bytes have been zeroed out (`0000 00`), wiping the magic byte signature. However, the readable ASCII column on the right clearly shows `JFIF` at offset `0x06` and `Exif` at offset `0x16`.

Matching against common file signatures:
- **JPEG image:** Magic bytes `FF D8 FF`, readable markers `JFIF` / `Exif`.

### Step 3: Restore Magic Bytes in `hexedit`
Open the file in `hexedit`:

```bash
hexedit grid_dump
```

Starting at byte offset `0x00`, overwrite the first three bytes `00 00 00` with `FF D8 FF`, then press `Ctrl + X` and `Y` to save and exit.

![aoc-day17-hexedit-repair](../assets/aoc-day17-hexedit-repair.jpg)

### Step 4: Verify the Repair & View the Image
Re-run `file` on `grid_dump`:

```bash
file grid_dump
```

![aoc-day17-file-repaired](../assets/aoc-day17-file-repaired.png)

`file` now recognises it as `JPEG image data, JFIF standard 1.01, ... Exif Standard: [TIFF image data, big-endian, ..., GPS-Data], baseline, precision 8, 1200x924, components 3`.

Opening the repaired image reveals an isometric illustration of a power plant stamped with red text: **`OPERATION-BLACKOUT`**.

![aoc-day17-operation-blackout](../assets/aoc-day17-operation-blackout.jpg)

---

## Task 2 — Extracting EXIF Metadata & Geolocation

### Step 1: Read Timestamp & GPS Coordinates with `exiftool`
Query the original capture time and GPS position, then convert the GPS coordinates to decimal degrees (`-c "%.6f"`) for mapping:

```bash
exiftool -DateTimeOriginal -GPSPosition grid_dump
exiftool -c "%.6f" -GPSPosition grid_dump
```

![aoc-day17-exiftool-gps](../assets/aoc-day17-exiftool-gps.png)

- **Date/Time Original:** `2026:12:15 03:47:22`
- **GPS Position (DMS):** `51 deg 30' 26.64" N, 0 deg 7' 40.08" W`
- **GPS Position (Decimal):** `51.507400 N, 0.127800 W`

### Step 2: Map the Coordinates
Because the longitude is **West**, negate the second value: `51.507400, -0.127800`. Pasting this into Google Maps drops a pin near Trafalgar Square in **London**, United Kingdom.

![aoc-day17-google-maps-london](../assets/aoc-day17-google-maps-london.jpg)

---

## Task 3 — Uncovering Hidden Data & Extracting Embedded Files

### Step 1: Scan for Readable Strings
Run `strings` on `grid_dump` to check for appended notes or embedded filenames:

```bash
strings grid_dump
```

![aoc-day17-strings-vault-key](../assets/aoc-day17-strings-vault-key.png)

At the end of the output, two clues stand out:
- A repeated filename entry: `orders.txtUT`
- A plaintext note: `GETBandits note: vault key is bl4ck0ut`

### Step 2: Detect Embedded Files with `binwalk`
Scan `grid_dump` for embedded file signatures:

```bash
binwalk grid_dump
```

![aoc-day17-binwalk-zip](../assets/aoc-day17-binwalk-zip.jpg)

`binwalk` confirms a **Zip archive** appended at byte offset `600587` (`0x92A0B`), containing an encrypted file named `orders.txt` (`compressed size: 86, uncompressed size: 75`).

### Step 3: Extract the Encrypted Zip Archive
Pass the recovered password (`bl4ck0ut`) to `unzip` using `-P` and read the extracted file:

```bash
unzip -P bl4ck0ut grid_dump
cat orders.txt
```

![aoc-day17-unzip-orders](../assets/aoc-day17-unzip-orders.jpg)

`unzip` ignores the preceding JPEG bytes (printing the expected `600587 extra bytes at beginning` warning) and extracts `orders.txt`:

```text
GET Bandits C2 server: 10.10.13.37 | disable grid lockout to restore power
```

---

## Summary of Answers

| Question | Answer |
|---|---|
| `file` output before repair | `data` |
| True file type | `JPEG` |
| Restored magic byte signature (hex) | `FF D8 FF` |
| Bandits' operation name | `OPERATION-BLACKOUT` |
| Original date and time taken | `2026:12:15 03:47:22` |
| City from GPS coordinates | `London` |
| Hidden password found in file | `bl4ck0ut` |
| Embedded file type (`binwalk`) | `Zip archive` |
| GET Bandits' C2 server IP | `10.10.13.37` |
| Action required to restore power | `disable grid lockout` |