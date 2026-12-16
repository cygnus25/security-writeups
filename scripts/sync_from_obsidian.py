#!/usr/bin/env python3
"""Sync TryHackMe / CTF write-ups from Yser's Obsidian vault into GitHub-ready Markdown."""

from __future__ import annotations

import argparse
import os
import re
import shutil
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = REPO_ROOT / "assets"

# Map Obsidian note filenames to (target_subdir, slug_filename)
WRITEUP_MAP: dict[str, tuple[str, str]] = {
    "TryHackMe - Enumeration & Brute Force.md": (
        "web",
        "thm-enumeration-brute-force.md",
    ),
    "THM - Hidden Deep Into My Heart (Gobuster & robots.txt).md": (
        "web",
        "thm-hidden-deep-into-my-heart.md",
    ),
    "THM - Wareville Gazette (Gobuster & Exposed Config).md": (
        "web",
        "thm-wareville-gazette.md",
    ),
    "THM - Wareville Incident Review Portal (Race Condition).md": (
        "web",
        "thm-wareville-incident-review-portal.md",
    ),
    "THM - SQL Injection.md": (
        "web",
        "thm-sql-injection.md",
    ),
    "THM - Wareville Watch (SOC, SIEM & Alert Triage).md": (
        "soc-blue-team",
        "thm-wareville-watch.md",
    ),
    "THM - Advent of Cyber Day 14 (Info Stealers & Browser Passwords).md": (
        "soc-blue-team",
        "thm-info-stealers.md",
    ),
    "THM - Blackout (Wireshark & PCAP Analysis).md": (
        "soc-blue-team",
        "thm-blackout-wireshark.md",
    ),
    "THM - Seven Minutes on the Seine (OSINT & API Leak).md": (
        "osint-ai",
        "thm-seven-minutes-on-the-seine.md",
    ),
    "THM - The Brochure (Byte Lotus OSINT).md": (
        "osint-ai",
        "thm-the-brochure.md",
    ),
    "THM - The Concierge Knows Too Much (VERA Prompt Injection).md": (
        "osint-ai",
        "thm-the-concierge-knows-too-much.md",
    ),
}

CALLOUT_MAP = {
    "abstract": "NOTE",
    "info": "NOTE",
    "note": "NOTE",
    "example": "NOTE",
    "tip": "TIP",
    "important": "IMPORTANT",
    "warning": "WARNING",
    "caution": "CAUTION",
    "danger": "CAUTION",
}


def slugify_filename(name: str) -> str:
    stem = Path(name).stem.lower()
    ext = Path(name).suffix.lower()
    slug = re.sub(r"[^a-z0-9]+", "-", stem).strip("-")
    return f"{slug}{ext}"


def strip_frontmatter(text: str) -> str:
    if text.startswith("---\n") or text.startswith("---\r\n"):
        match = re.match(r"^---\r?\n.*?\r?\n---\r?\n+", text, flags=re.DOTALL)
        if match:
            return text[match.end() :]
    return text


def convert_foldable_callouts(text: str) -> str:
    """Convert Obsidian foldable callouts (> [!faq]- Title) into HTML <details> blocks."""
    lines = text.splitlines()
    out: list[str] = []
    i = 0
    while i < len(lines):
        m = re.match(r"^>\s*\[!([a-zA-Z]+)\][+-]\s*(.*)$", lines[i])
        if m:
            title = m.group(2).strip() or m.group(1).title()
            body: list[str] = []
            i += 1
            while i < len(lines) and lines[i].startswith(">"):
                body.append(re.sub(r"^>\s?", "", lines[i]))
                i += 1
            out.append("<details>")
            out.append(f"<summary><strong>{title}</strong></summary>")
            out.append("")
            out.extend(body)
            out.append("")
            out.append("</details>")
        else:
            out.append(lines[i])
            i += 1
    return "\n".join(out)


def convert_standard_callouts(text: str) -> str:
    """Convert Obsidian > [!type] Title callouts to GitHub-native alert syntax."""
    lines = text.splitlines()
    out: list[str] = []
    for line in lines:
        m = re.match(r"^>\s*\[!([a-zA-Z]+)\]\s*(.*)$", line)
        if m:
            raw_type = m.group(1).lower()
            title = m.group(2).strip()
            gh_type = CALLOUT_MAP.get(raw_type, "NOTE")
            out.append(f"> [!{gh_type}]")
            if title:
                out.append(f"> **{title}**")
                out.append(">")
        else:
            out.append(line)
    return "\n".join(out)


def convert_embeds_and_copy_assets(
    text: str, vault_root: Path, attachments_dir: Path
) -> tuple[str, list[str]]:
    copied: list[str] = []
    missing: list[str] = []

    def replace_embed(match: re.Match[str]) -> str:
        raw_target = match.group(1).split("|")[0].strip()
        src = attachments_dir / raw_target
        if not src.exists():
            # Fallback search in vault
            matches = list(vault_root.rglob(raw_target))
            src = matches[0] if matches else src
        if src.exists():
            dest_name = slugify_filename(raw_target)
            ASSETS_DIR.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, ASSETS_DIR / dest_name)
            copied.append(dest_name)
            alt = Path(raw_target).stem
            return f"![{alt}](../assets/{dest_name})"
        missing.append(raw_target)
        return f"*(Missing image: {raw_target})*"

    converted = re.sub(r"!\[\[([^\]]+)\]\]", replace_embed, text)
    if missing:
        print(f"  [WARN] Missing attachments: {missing}")
    return converted, copied


def convert_wikilinks(text: str, current_subdir: str) -> str:
    # Build lookup by note stem (without .md)
    note_lookup = {
        Path(obs_name).stem: (subdir, slug)
        for obs_name, (subdir, slug) in WRITEUP_MAP.items()
    }

    def replace_link(match: re.Match[str]) -> str:
        inner = match.group(1)
        if "|" in inner:
            target, label = inner.split("|", 1)
        else:
            target, label = inner, inner
        target_stem = Path(target.strip()).name
        label = label.strip()
        if target_stem in note_lookup:
            dest_subdir, dest_slug = note_lookup[target_stem]
            rel_path = f"../{dest_subdir}/{dest_slug}" if dest_subdir != current_subdir else f"./{dest_slug}"
            return f"[{label}]({rel_path})"
        return label

    return re.sub(r"\[\[([^\]]+)\]\]", replace_link, text)


def wrap_flag_spoilers(text: str) -> str:
    """Wrap THM{...} flags in collapsible <details> spoilers and redact embedded dumps."""
    # 1. Standalone fenced code blocks containing only a THM{...} flag
    text = re.sub(
        r"```text\r?\n(THM\{[^}\r\n]+\})\r?\n```",
        r"<details>\n<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>\n\n```text\n\1\n```\n\n</details>",
        text,
    )
    # 2. Redact THM{...} inside multi-line code blocks; wrap inline backtick flags in spoilers
    lines = text.splitlines()
    out: list[str] = []
    in_fence = False
    in_spoiler_details = False
    for line in lines:
        stripped = line.strip()
        if stripped == "<summary><strong>[ REDACTED // Click to reveal flag ]</strong></summary>":
            in_spoiler_details = True
            out.append(line)
            continue
        if in_spoiler_details and stripped == "</details>":
            in_spoiler_details = False
            out.append(line)
            continue
        if stripped.startswith("```"):
            in_fence = not in_fence
            out.append(line)
            continue
        if in_fence and not in_spoiler_details and "THM{" in line:
            line = re.sub(r"THM\{[^}\r\n]+\}", "THM{REDACTED}", line)
        elif not in_fence and not in_spoiler_details and "`THM{" in line:
            line = re.sub(
                r"(?:\*\*)?`(THM\{[^}`]+\})`(?:\*\*)?",
                r"<details><summary>[ REDACTED // Reveal flag ]</summary><code>\1</code></details>",
                line,
            )
        out.append(line)
    return "\n".join(out)


def clean_footer(text: str) -> str:
    # Remove vault-internal Related: footer line and trailing separator if present
    text = re.sub(r"\n+---\n+Related:.*$", "", text, flags=re.DOTALL)
    text = re.sub(r"\n+Related:.*$", "", text, flags=re.DOTALL)
    return text.rstrip() + "\n"


def sync(vault_root: Path) -> None:
    cyber_dir = vault_root / "02_Areas" / "Cyber"
    attachments_dir = vault_root / "05_Attachments"
    total_notes = 0
    total_assets = 0

    for obs_filename, (subdir, slug) in WRITEUP_MAP.items():
        src_path = cyber_dir / obs_filename
        if not src_path.exists():
            print(f"[SKIP] Not found: {src_path}")
            continue

        raw = src_path.read_text(encoding="utf-8")
        content = strip_frontmatter(raw)
        content = clean_footer(content)
        content, copied = convert_embeds_and_copy_assets(content, vault_root, attachments_dir)
        content = convert_foldable_callouts(content)
        content = convert_standard_callouts(content)
        content = convert_wikilinks(content, subdir)
        content = wrap_flag_spoilers(content)

        dest_dir = REPO_ROOT / subdir
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_path = dest_dir / slug
        dest_path.write_text(content, encoding="utf-8")

        total_notes += 1
        total_assets += len(copied)
        print(f"[OK] {subdir}/{slug} ({len(copied)} assets)")

    print(f"\nSynced {total_notes} write-ups and {total_assets} assets.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync Obsidian cyber write-ups into GitHub Markdown.")
    parser.add_argument(
        "--vault",
        default=os.environ.get("OBSIDIAN_VAULT_PATH"),
        help="Path to Obsidian vault root (or set OBSIDIAN_VAULT_PATH).",
    )
    args = parser.parse_args()
    if not args.vault:
        parser.error("Provide --vault <path> or set the OBSIDIAN_VAULT_PATH environment variable.")
    sync(Path(args.vault))


if __name__ == "__main__":
    main()
