import { ASCII_DEITY, ASCII_COLUMN, ASCII_GRID, ASCII_DIVIDER } from "./ascii.js";

const WRITEUPS = [
  {
    id: "web/thm-hidden-deep-into-my-heart",
    path: "web/thm-hidden-deep-into-my-heart.md",
    category: "web",
    platform: "TryHackMe",
    title: "Hidden Deep Into My Heart (lafb2026e9)",
    summary: "Recursive Gobuster directory fuzzing + robots.txt credential comment leak leading to admin dashboard access.",
    tags: ["Gobuster", "robots.txt", "OWASP A05", "CWE-522"],
    date: "2026-12-14",
  },
  {
    id: "soc-blue-team/thm-wareville-watch",
    path: "soc-blue-team/thm-wareville-watch.md",
    category: "soc",
    platform: "TryHackMe",
    title: "Wareville Watch — SOC, SIEM & Alert Triage",
    summary: "Host vs. network log ingestion, Event → Alert → Incident funnel, timeline triage, and evidence-only shift hand-off.",
    tags: ["SOC L1", "SIEM", "NIST 800-61", "Alert Triage"],
    date: "2026-12-14",
  },
  {
    id: "web/thm-wareville-incident-review-portal",
    path: "web/thm-wareville-incident-review-portal.md",
    category: "web",
    platform: "TryHackMe",
    title: "Wareville Incident Review Portal — Race Condition",
    summary: "Exploiting a TOCTOU concurrency window via parallel Python POST requests and fixing it atomically.",
    tags: ["TOCTOU", "Race Condition", "CWE-367", "OWASP A04"],
    date: "2026-12-14",
  },
  {
    id: "web/thm-sql-injection",
    path: "web/thm-sql-injection.md",
    category: "web",
    platform: "TryHackMe",
    title: "SQL Injection (Levels 1–4)",
    summary: "Union-based extraction, blind auth bypass, boolean oracle enumeration, and Referer time-based SLEEP injection.",
    tags: ["SQLi", "MySQL", "Blind SQLi", "CWE-89"],
    date: "2026-12-11",
  },
  {
    id: "web/thm-wareville-gazette",
    path: "web/thm-wareville-gazette.md",
    category: "web",
    platform: "TryHackMe",
    title: "Wareville Gazette — Gobuster & Exposed Config",
    summary: "Single-pass directory and extension enumeration (-x env) exposing /config.env admin credentials.",
    tags: ["Gobuster", ".env Leak", "CWE-538", "T1552.001"],
    date: "2026-12-09",
  },
  {
    id: "osint-ai/thm-seven-minutes-on-the-seine",
    path: "osint-ai/thm-seven-minutes-on-the-seine.md",
    category: "osint-ai",
    platform: "TryHackMe",
    title: "Seven Minutes on the Seine — OSINT & API Leak",
    summary: "DevTools Fetch/XHR traffic analysis uncovering Excessive Data Exposure (CWE-200) alongside OSINT verification.",
    tags: ["API Leak", "OSINT", "CWE-200", "DevTools"],
    date: "2026-12-10",
  },
  {
    id: "osint-ai/thm-the-concierge-knows-too-much",
    path: "osint-ai/thm-the-concierge-knows-too-much.md",
    category: "osint-ai",
    platform: "TryHackMe",
    title: "The Concierge Knows Too Much — VERA Prompt Injection",
    summary: "VIP persona spoofing against an LLM concierge to bypass prompt guardrails and extract system instructions.",
    tags: ["Prompt Injection", "OWASP LLM01", "LLM07", "AI Security"],
    date: "2026-12-10",
  },
  {
    id: "osint-ai/thm-the-brochure",
    path: "osint-ai/thm-the-brochure.md",
    category: "osint-ai",
    platform: "TryHackMe",
    title: "The Brochure — Byte Lotus SOCMINT",
    summary: "PNG metadata/LSB forensics triage pivoting into Instagram graph enumeration and Base64 fragment reassembly.",
    tags: ["SOCMINT", "OSINT", "Forensics", "Base64"],
    date: "2026-12-10",
  },
];

const COMPANION_LABS = [
  {
    kicker: "BLUE TEAM // TRIAGE",
    title: "SOC Alert Triage Workbench",
    desc: "Structured L1 alert investigation workflow, IOC enrichment checklist, and case prioritisation.",
  },
  {
    kicker: "BLUE TEAM // EMAIL",
    title: "Phishing Email Analysis Workbench",
    desc: "Header authentication analysis (SPF/DKIM/DMARC), IOC extraction, and attachment triage.",
  },
  {
    kicker: "IDENTITY // WINDOWS",
    title: "Active Directory Help Desk & Attack Path Labs",
    desc: "Account lifecycle operations, permission auditing, and Windows AD security fundamentals.",
  },
  {
    kicker: "OPERATIONS // MONITORING",
    title: "NOC Fault Triage & Log Anomaly Labs",
    desc: "Baseline traffic monitoring, log inspection, and disciplined incident escalation.",
  },
];

let activeCategory = "all";
let searchQuery = "";
let lastFocusedElement = null;

function mountAsciiArt() {
  const deityEl = document.getElementById("ascii-deity");
  const gridEl = document.getElementById("ascii-grid");
  const colLeftEl = document.getElementById("ascii-col-left");
  const colRightEl = document.getElementById("ascii-col-right");
  const dividerEl = document.getElementById("ascii-divider");

  if (deityEl) deityEl.textContent = ASCII_DEITY.trim();
  if (gridEl) gridEl.textContent = ASCII_GRID;
  if (colLeftEl) colLeftEl.textContent = ASCII_COLUMN.trim();
  if (colRightEl) colRightEl.textContent = ASCII_COLUMN.trim();
  if (dividerEl) dividerEl.textContent = ASCII_DIVIDER.trim();
}

function initParallax() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const layers = Array.from(document.querySelectorAll("[data-depth]"));
  if (!layers.length) return;

  let scrollY = window.scrollY;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = null;

  const render = () => {
    rafId = null;
    for (const layer of layers) {
      const depth = parseFloat(layer.dataset.depth || "0");
      const translateY = scrollY * depth * 0.28 + pointerY * depth * 18;
      const translateX = pointerX * depth * 22;
      layer.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`;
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

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
      schedule();
    },
    { passive: true }
  );
}

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }

  const syncLabel = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (btn) btn.textContent = isLight ? "[ NOIR ]" : "[ PAPER ]";
  };

  syncLabel();

  btn?.addEventListener("click", () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
    syncLabel();
  });
}

function renderDossierList() {
  const listEl = document.getElementById("dossier-list");
  const countEl = document.getElementById("dossier-count");
  if (!listEl) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = WRITEUPS.filter((item) => {
    const matchesCat = activeCategory === "all" || item.category === activeCategory;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = `${item.title} ${item.summary} ${item.tags.join(" ")} ${item.platform}`.toLowerCase();
    return haystack.includes(q);
  });

  if (countEl) {
    countEl.textContent = `${String(filtered.length).padStart(2, "0")} / ${String(WRITEUPS.length).padStart(2, "0")} ENTRIES`;
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `<li class="empty-state" role="status">NO MATCHING DOSSIERS FOUND // CLEAR FILTER OR SEARCH QUERY</li>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      const tagsHtml = item.tags.map((t) => `<span class="tag">${t}</span>`).join("");
      return `
        <li class="dossier-item">
          <button type="button" class="dossier-btn" data-open-id="${item.id}">
            <span class="dossier-num">${num}</span>
            <span>
              <span class="dossier-name">${item.title}</span>
              <span class="dossier-summary">${item.summary}</span>
            </span>
            <span class="dossier-tags">${tagsHtml}</span>
            <span class="dossier-arrow" aria-hidden="true">READ →</span>
          </button>
        </li>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-open-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-id");
      if (id) openDossier(id);
    });
  });
}

function renderCompanionLabs() {
  const grid = document.getElementById("labs-grid");
  if (!grid) return;
  grid.innerHTML = COMPANION_LABS.map(
    (lab) => `
      <article class="lab-card">
        <p class="lab-card-kicker">${lab.kicker}</p>
        <h3>${lab.title}</h3>
        <p>${lab.desc}</p>
      </article>
    `
  ).join("");
}

function transformAlerts(html) {
  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*<br\s*\/?>/gi,
    (_, kind) => `<blockquote><p><strong>[${kind.toUpperCase()}]</strong><br>`
  );
}

async function openDossier(id, pushHash = true) {
  const item = WRITEUPS.find((w) => w.id === id);
  if (!item) return;

  const overlay = document.getElementById("reader-overlay");
  const contentEl = document.getElementById("reader-content");
  const pathEl = document.getElementById("reader-path");
  const rawLink = document.getElementById("reader-raw-link");
  const closeBtn = document.getElementById("reader-close");

  if (!overlay || !contentEl) return;

  lastFocusedElement = document.activeElement;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  overlay.scrollTop = 0;

  if (pathEl) pathEl.textContent = `./${item.path}`;
  if (rawLink) rawLink.setAttribute("href", `./${item.path}`);

  contentEl.innerHTML = `<p style="font-family:var(--font-mono);color:var(--fg-muted)">LOADING DOSSIER // ${item.path}...</p>`;

  if (pushHash && window.location.hash !== `#${item.id}`) {
    history.pushState(null, "", `#${item.id}`);
  }

  try {
    const res = await fetch(`./${item.path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let md = await res.text();
    // Fix relative asset paths for root index.html rendering
    md = md.replace(/\(\.\.\/assets\//g, "(./assets/");
    // Rewrite internal cross-writeup markdown links to hash links
    md = md.replace(/\]\(\.\.\/(web|soc-blue-team|osint-ai)\/([^)]+)\.md\)/g, "](#$1/$2)");
    md = md.replace(/\]\(\.\/([^)]+)\.md\)/g, `](#${item.path.split("/")[0]}/$1)`);

    if (window.marked) {
      let html = window.marked.parse(md);
      html = transformAlerts(html);
      contentEl.innerHTML = html;

      // Render Mermaid blocks cleanly in monochrome
      const mermaidBlocks = contentEl.querySelectorAll("pre code.language-mermaid");
      if (mermaidBlocks.length && window.mermaid) {
        mermaidBlocks.forEach((codeEl) => {
          const container = document.createElement("div");
          container.className = "mermaid";
          container.textContent = codeEl.textContent || "";
          codeEl.parentElement?.replaceWith(container);
        });
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        window.mermaid.initialize({
          startOnLoad: false,
          theme: isLight ? "neutral" : "dark",
          themeVariables: isLight
            ? { primaryColor: "#ecece8", primaryTextColor: "#0b0b0b", lineColor: "#404040" }
            : { primaryColor: "#161616", primaryTextColor: "#f2f2f2", lineColor: "#888888", primaryBorderColor: "#525252" },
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
    contentEl.innerHTML = `
      <div class="empty-state">
        <p>FAILED TO LOAD ${item.path} (${err.message}).</p>
        <p><a href="./${item.path}">Open raw Markdown file directly</a></p>
      </div>
    `;
  }

  closeBtn?.focus();
}

function closeDossier(updateHash = true) {
  const overlay = document.getElementById("reader-overlay");
  if (!overlay || !overlay.classList.contains("open")) return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (updateHash && window.location.hash) {
    history.pushState(null, "", window.location.pathname + window.location.search);
  }
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function initControls() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll("[data-filter]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderDossierList();
    });
  });

  const searchInput = document.getElementById("dossier-search");
  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderDossierList();
  });

  document.getElementById("reader-close")?.addEventListener("click", () => closeDossier());

  document.getElementById("reader-overlay")?.addEventListener("click", (e) => {
    if (e.target.id === "reader-overlay") closeDossier();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDossier();
    } else if (e.key === "/" && document.activeElement !== searchInput) {
      const overlayOpen = document.getElementById("reader-overlay")?.classList.contains("open");
      if (!overlayOpen && searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    }
  });

  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace(/^#/, "");
    if (WRITEUPS.some((w) => w.id === hashId)) {
      openDossier(hashId, false);
    } else if (!hashId) {
      closeDossier(false);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  mountAsciiArt();
  initTheme();
  initParallax();
  renderDossierList();
  renderCompanionLabs();
  initControls();

  const initialHash = window.location.hash.replace(/^#/, "");
  if (WRITEUPS.some((w) => w.id === initialHash)) {
    openDossier(initialHash, false);
  }
});
