import { ASCII_ATHENA, ASCII_GRID } from "./ascii.js";

const ASCII_COLUMN_EDGE = Array.from({ length: 34 }, (_, i) =>
  i === 0 || i === 33 ? "|===|" : "| : |"
).join("\n");

const WRITEUPS = [
  {
    id: "web/thm-hidden-deep-into-my-heart",
    path: "web/thm-hidden-deep-into-my-heart.md",
    category: "web",
    title: "Hidden Deep Into My Heart (lafb2026e9)",
    summary: "Recursive Gobuster fuzzing and robots.txt credential leak to admin dashboard.",
    meta: "Gobuster, CWE-522, OWASP A05",
    date: "2026-12-14",
  },
  {
    id: "soc-blue-team/thm-wareville-watch",
    path: "soc-blue-team/thm-wareville-watch.md",
    category: "soc",
    title: "Wareville Watch: SOC, SIEM & Alert Triage",
    summary: "Host vs. network log ingestion, timeline triage, and evidence-only shift hand-off.",
    meta: "SIEM, NIST 800-61, L1 Triage",
    date: "2026-12-14",
  },
  {
    id: "web/thm-wareville-incident-review-portal",
    path: "web/thm-wareville-incident-review-portal.md",
    category: "web",
    title: "Wareville Incident Review Portal: Race Condition",
    summary: "TOCTOU concurrency window via parallel Python POST requests and atomic remediation.",
    meta: "TOCTOU, CWE-367, OWASP A04",
    date: "2026-12-14",
  },
  {
    id: "web/thm-sql-injection",
    path: "web/thm-sql-injection.md",
    category: "web",
    title: "SQL Injection (Levels 1-4)",
    summary: "Union-based extraction, blind auth bypass, boolean oracle, and Referer SLEEP timing.",
    meta: "SQLi, MySQL, CWE-89",
    date: "2026-12-11",
  },
  {
    id: "osint-ai/thm-seven-minutes-on-the-seine",
    path: "osint-ai/thm-seven-minutes-on-the-seine.md",
    category: "osint-ai",
    title: "Seven Minutes on the Seine: OSINT & API Leak",
    summary: "DevTools Fetch/XHR inspection exposing CWE-200 excessive data alongside OSINT verification.",
    meta: "API Leak, OSINT, CWE-200",
    date: "2026-12-10",
  },
  {
    id: "osint-ai/thm-the-concierge-knows-too-much",
    path: "osint-ai/thm-the-concierge-knows-too-much.md",
    category: "osint-ai",
    title: "The Concierge Knows Too Much: VERA Prompt Injection",
    summary: "VIP identity spoofing against an LLM concierge to extract system instructions.",
    meta: "LLM01, LLM07, Prompt Injection",
    date: "2026-12-10",
  },
  {
    id: "osint-ai/thm-the-brochure",
    path: "osint-ai/thm-the-brochure.md",
    category: "osint-ai",
    title: "The Brochure: Byte Lotus SOCMINT",
    summary: "PNG forensics triage pivoting into Instagram graph enumeration and Base64 reassembly.",
    meta: "SOCMINT, exiftool, Base64",
    date: "2026-12-10",
  },
  {
    id: "web/thm-wareville-gazette",
    path: "web/thm-wareville-gazette.md",
    category: "web",
    title: "Wareville Gazette: Gobuster & Exposed Config",
    summary: "Single-pass directory and extension scan (-x env) exposing /config.env admin credentials.",
    meta: "Gobuster, CWE-538, T1552.001",
    date: "2026-12-09",
  },
];

const COMPANION_LABS = [
  {
    name: "soc-alert-triage-workbench",
    desc: "Structured L1 alert investigation workflow, IOC enrichment checklist, and case prioritisation.",
  },
  {
    name: "phishing-analysis-workbench",
    desc: "Email header authentication checks (SPF, DKIM, DMARC), IOC extraction, and attachment triage.",
  },
  {
    name: "ad-attack-path-lab",
    desc: "Active Directory account lifecycle operations, permission auditing, and Windows AD security fundamentals.",
  },
  {
    name: "noc-fault-triage-lab",
    desc: "Baseline network traffic monitoring, log inspection, and disciplined escalation hand-offs.",
  },
];

let activeCategory = "all";
let searchQuery = "";
let statueMode = "ascii";

function mountAscii() {
  const athena = document.getElementById("ascii-athena");
  const grid = document.getElementById("ascii-grid");
  const nearL = document.getElementById("ascii-near-left");
  const nearR = document.getElementById("ascii-near-right");

  if (athena) athena.textContent = ASCII_ATHENA;
  if (grid) grid.textContent = ASCII_GRID;
  if (nearL) nearL.textContent = ASCII_COLUMN_EDGE;
  if (nearR) nearR.textContent = ASCII_COLUMN_EDGE;
}

function initScrollAndParallax() {
  const header = document.getElementById("corner-header");
  const cover = document.getElementById("cover");
  const reducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    new URLSearchParams(window.location.search).get("reducedMotion") === "1";
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const planes = Array.from(document.querySelectorAll("[data-depth]"));
  let scrollY = window.scrollY;
  let px = 0;
  let py = 0;
  let rafId = null;

  const updateHeader = () => {
    if (!header) return;
    const show = scrollY > 72;
    header.classList.toggle("visible", show);
    if (show) {
      header.removeAttribute("inert");
    } else {
      header.setAttribute("inert", "");
    }
  };

  const render = () => {
    rafId = null;
    updateHeader();
    if (reducedMotion || !cover) return;

    const coverH = cover.offsetHeight || window.innerHeight;
    if (scrollY > coverH * 1.15) return;

    for (const plane of planes) {
      const depth = parseFloat(plane.dataset.depth || "0");
      // Opposing pointer parallax on foreground (z-near) vs midground/scene
      const dir = depth > 0.75 ? -1 : 1;
      const ty = scrollY * depth * 0.34 + py * depth * 20 * dir;
      const tx = px * depth * 26 * dir;
      plane.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    }
  };

  const schedule = () => {
    if (!rafId) rafId = window.requestAnimationFrame(render);
  };

  window.addEventListener(
    "scroll",
    () => {
      scrollY = window.scrollY;
      schedule();
    },
    { passive: true }
  );

  if (!coarsePointer && !reducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        px = e.clientX / window.innerWidth - 0.5;
        py = e.clientY / window.innerHeight - 0.5;
        schedule();
      },
      { passive: true }
    );
  }

  updateHeader();
}

function initToggles() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }

  const syncThemeUI = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const headerBtn = document.getElementById("theme-toggle");
    const coverBtn = document.getElementById("cover-theme-toggle");
    if (headerBtn) headerBtn.textContent = isLight ? "noir" : "paper";
    if (coverBtn) coverBtn.textContent = isLight ? "theme: paper" : "theme: noir";
  };

  const toggleTheme = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
    syncThemeUI();
  };

  const syncMediumUI = () => {
    const asciiEl = document.getElementById("ascii-athena");
    const marbleEl = document.getElementById("marble-athena");
    const headerBtn = document.getElementById("medium-toggle");
    const coverBtn = document.getElementById("cover-medium-toggle");
    const isMarble = statueMode === "marble";
    if (asciiEl) asciiEl.hidden = isMarble;
    if (marbleEl) marbleEl.hidden = !isMarble;
    if (headerBtn) headerBtn.textContent = isMarble ? "ascii" : "marble";
    if (coverBtn) coverBtn.textContent = isMarble ? "view: marble" : "view: ascii";
  };

  const toggleMedium = () => {
    statueMode = statueMode === "ascii" ? "marble" : "ascii";
    syncMediumUI();
  };

  syncThemeUI();
  syncMediumUI();

  document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);
  document.getElementById("cover-theme-toggle")?.addEventListener("click", toggleTheme);
  document.getElementById("medium-toggle")?.addEventListener("click", toggleMedium);
  document.getElementById("cover-medium-toggle")?.addEventListener("click", toggleMedium);
}

function renderWriteups() {
  const listEl = document.getElementById("writeup-list");
  if (!listEl) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = WRITEUPS.filter((item) => {
    if (activeCategory !== "all" && item.category !== activeCategory) return false;
    if (!q) return true;
    return `${item.title} ${item.summary} ${item.meta} ${item.category}`.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="ledger-empty" role="status">No matching write-ups. Clear the filter or search term.</li>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (item) => `
      <li class="ledger-row">
        <button type="button" class="ledger-trigger" data-open-id="${item.id}">
          <span class="ledger-date">${item.date}</span>
          <span class="ledger-cat">${item.category}</span>
          <span>
            <span class="ledger-title">${item.title}</span>
            <span class="ledger-desc">${item.summary}</span>
          </span>
          <span class="ledger-meta">${item.meta}</span>
        </button>
      </li>
    `
    )
    .join("");

  listEl.querySelectorAll("[data-open-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-id");
      if (id) openReader(id);
    });
  });
}

function renderLabs() {
  const listEl = document.getElementById("labs-list");
  if (!listEl) return;
  listEl.innerHTML = COMPANION_LABS.map(
    (lab) => `
      <li class="ledger-row ledger-static">
        <span class="ledger-title">${lab.name}</span>
        <span class="ledger-desc">${lab.desc}</span>
      </li>
    `
  ).join("");
}

function transformAlerts(html) {
  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*<br\s*\/?>/gi,
    (_, kind) => `<blockquote><p><strong>${kind.toUpperCase()}</strong><br>`
  );
}

async function openReader(id, pushHash = true) {
  const item = WRITEUPS.find((w) => w.id === id);
  const dialog = document.getElementById("reader-dialog");
  const contentEl = document.getElementById("reader-content");
  const pathEl = document.getElementById("reader-path");
  const rawLink = document.getElementById("reader-raw-link");
  if (!item || !dialog || !contentEl) return;

  if (pathEl) pathEl.textContent = item.path;
  if (rawLink) rawLink.setAttribute("href", `./${item.path}`);
  contentEl.innerHTML = `<p class="ledger-empty">Loading ${item.path}...</p>`;

  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;

  if (pushHash && window.location.hash !== `#${item.id}`) {
    history.pushState(null, "", `#${item.id}`);
  }

  try {
    const res = await fetch(`./${item.path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let md = await res.text();
    md = md.replace(/\(\.\.\/assets\//g, "(./assets/");
    md = md.replace(/\]\(\.\.\/(web|soc-blue-team|osint-ai)\/([^)]+)\.md\)/g, "](#$1/$2)");
    md = md.replace(/\]\(\.\/([^)]+)\.md\)/g, `](#${item.path.split("/")[0]}/$1)`);

    if (window.marked) {
      contentEl.innerHTML = transformAlerts(window.marked.parse(md));
      const mermaidBlocks = contentEl.querySelectorAll("pre code.language-mermaid");
      if (mermaidBlocks.length && window.mermaid) {
        mermaidBlocks.forEach((codeEl) => {
          const box = document.createElement("div");
          box.className = "mermaid";
          box.textContent = codeEl.textContent || "";
          codeEl.parentElement?.replaceWith(box);
        });
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        window.mermaid.initialize({
          startOnLoad: false,
          theme: isLight ? "neutral" : "dark",
          themeVariables: isLight
            ? { primaryColor: "#e6e5de", primaryTextColor: "#121210", lineColor: "#52514c" }
            : { primaryColor: "#191919", primaryTextColor: "#eeede8", lineColor: "#989791", primaryBorderColor: "#464642" },
        });
        await window.mermaid.run({ nodes: contentEl.querySelectorAll(".mermaid") });
      }
    } else {
      const pre = document.createElement("pre");
      pre.textContent = md;
      contentEl.innerHTML = "";
      contentEl.appendChild(pre);
    }
  } catch (err) {
    contentEl.innerHTML = `<p class="ledger-empty">Could not load ${item.path} (${err.message}). <a href="./${item.path}">Open raw file</a>.</p>`;
  }
}

function initFiltersAndDialog() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll("[data-filter]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderWriteups();
    });
  });

  const searchInput = document.getElementById("writeup-search");
  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderWriteups();
  });

  const dialog = document.getElementById("reader-dialog");
  document.getElementById("reader-close")?.addEventListener("click", () => dialog?.close());

  dialog?.addEventListener("close", () => {
    if (window.location.hash) {
      history.pushState(null, "", window.location.pathname + window.location.search);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && !dialog?.open && document.activeElement !== searchInput && searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace(/^#/, "");
    if (WRITEUPS.some((w) => w.id === hashId)) {
      openReader(hashId, false);
    } else if (!hashId && dialog?.open) {
      dialog.close();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  mountAscii();
  initToggles();
  initScrollAndParallax();
  renderWriteups();
  renderLabs();
  initFiltersAndDialog();

  const initialHash = window.location.hash.replace(/^#/, "");
  if (WRITEUPS.some((w) => w.id === initialHash)) {
    openReader(initialHash, false);
  }
});
