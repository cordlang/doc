/* Lightweight docs helpers: theme, search filter, copy buttons, cord highlight */

/** site.css is linked in <head> before Vite CSS — move it last so focus/chrome win. */
function ensureSiteCssLast() {
  const link = document.querySelector('link[href="/site.css"], link[href="site.css"]');
  if (link && link.parentNode) {
    link.parentNode.appendChild(link);
  }
}
ensureSiteCssLast();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", ensureSiteCssLast);
} else {
  ensureSiteCssLast();
}
requestAnimationFrame(ensureSiteCssLast);
setTimeout(ensureSiteCssLast, 50);
setTimeout(ensureSiteCssLast, 300);

const THEME_VARS = {
  light: {
    "--color-bg": "#f3f1ec",
    "--color-surface": "#fffcf7",
    "--color-surface-2": "#ebe7e0",
    "--color-surfaceMuted": "#ebe7e0",
    "--color-text": "#0c0f12",
    "--color-muted": "#3a434f",
    "--color-border": "#c4bdb0",
    "--color-primary": "#0c0f12",
    "--color-accent": "#3DFFB5",
    "--color-on-primary": "#3DFFB5",
    "--color-codebg": "#0c0f12",
    "--color-codefg": "#d7e0dc",
    "--signal-ink": "#0a6b52",
    "--focus-ring": "#0a6b52",
    "--selection-bg": "#3DFFB5",
    "--selection-fg": "#0c0f12",
    "--paper": "#f3f1ec",
    "--ink": "#0c0f12",
  },
  dark: {
    "--color-bg": "#0c0f12",
    "--color-surface": "#14181e",
    "--color-surface-2": "#1a2028",
    "--color-surfaceMuted": "#1a2028",
    "--color-text": "#eef2f0",
    "--color-muted": "#a8b0b8",
    "--color-border": "#2a323c",
    "--color-primary": "#3DFFB5",
    "--color-accent": "#3DFFB5",
    "--color-on-primary": "#0c0f12",
    "--color-codebg": "#080a0c",
    "--color-codefg": "#d7e0dc",
    "--signal-ink": "#3DFFB5",
    "--focus-ring": "#3DFFB5",
    "--selection-bg": "#3DFFB5",
    "--selection-fg": "#0c0f12",
    "--paper": "#0c0f12",
    "--ink": "#0c0f12",
  },
};

function syncThemeSwitch(mode) {
  document.querySelectorAll(".theme-set-light, .theme-set-dark").forEach((btn) => {
    const on =
      (mode === "light" && btn.classList.contains("theme-set-light")) ||
      (mode === "dark" && btn.classList.contains("theme-set-dark"));
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.classList.toggle("is-active", on);
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", mode === "dark" ? "#0c0f12" : "#f3f1ec");
}

function applyTheme(mode) {
  const next = mode === "dark" ? "dark" : "light";
  const root = document.documentElement;
  root.setAttribute("data-theme", next);
  root.style.colorScheme = next;
  const vars = THEME_VARS[next];
  Object.keys(vars).forEach((k) => {
    root.style.setProperty(k, vars[k]);
  });
  try {
    localStorage.setItem("cord-docs-theme", next);
  } catch (_) {}
  syncThemeSwitch(next);
}

function resolveInitialTheme() {
  try {
    const s = localStorage.getItem("cord-docs-theme");
    if (s === "dark" || s === "light") return s;
  } catch (_) {}
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

(function initTheme() {
  applyTheme(resolveInitialTheme());
  // Re-sync when React mounts the switcher buttons
  const obs = new MutationObserver(() => {
    const mode = document.documentElement.getAttribute("data-theme") || "light";
    syncThemeSwitch(mode);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();

function filterSearch(root, query) {
  const q = (query || "").trim().toLowerCase();
  const links = root.querySelectorAll(".search-panel__results a, a");
  let visible = 0;
  links.forEach((el) => {
    // Skip if somehow not a result link inside results container when mixed
    if (el.closest(".search-panel__results") === null && root.querySelector(".search-panel__results")) {
      return;
    }
    const hay = (
      el.getAttribute("data-search") ||
      el.getAttribute("title") ||
      el.textContent ||
      ""
    ).toLowerCase();
    const show = !q || hay.includes(q);
    el.classList.toggle("is-search-hidden", !show);
    el.hidden = !show;
    if (show) visible++;
  });
  const empty = root.querySelector(".search-empty, #doc-search-empty");
  if (empty) {
    const showEmpty = Boolean(q) && visible === 0;
    empty.classList.toggle("is-visible", showEmpty);
    empty.hidden = !showEmpty;
  }
}

function syncDocSearch() {
  const input = document.getElementById("doc-search");
  const panel = input?.closest(".search-panel");
  if (!input || !panel) return;
  filterSearch(panel, input.value);
}

document.addEventListener("input", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.id !== "doc-search") return;
  const panel = t.closest(".search-panel");
  if (panel) filterSearch(panel, t.value);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const panel = document.querySelector(".search-panel");
    if (panel) {
      const btn = document.querySelector(".header-tool");
      btn?.click();
    }
  }
});

// When the search panel mounts (React), focus input and reset filter
const searchMountObs = new MutationObserver(() => {
  const input = document.getElementById("doc-search");
  if (!input || input.dataset.ready === "1") return;
  input.dataset.ready = "1";
  input.focus();
  syncDocSearch();
  input.addEventListener("input", () => syncDocSearch());
});
searchMountObs.observe(document.documentElement, { childList: true, subtree: true });

document.addEventListener("click", (e) => {
  const themeBtn = e.target.closest?.(".theme-toggle, .theme-set-light, .theme-set-dark");
  if (themeBtn) {
    e.preventDefault();
    e.stopPropagation();
    if (themeBtn.classList.contains("theme-set-light")) {
      applyTheme("light");
    } else if (themeBtn.classList.contains("theme-set-dark")) {
      applyTheme("dark");
    } else {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    }
    return;
  }

  const btn = e.target.closest?.(".copy-btn");
  if (!btn) return;
  const text = btn.getAttribute("data-copy") || "";
  if (!text) return;
  e.preventDefault();
  (async () => {
    try {
      await navigator.clipboard.writeText(text);
      btn.setAttribute("data-copied", "true");
      const prev = btn.textContent;
      btn.textContent = "Copiado";
      setTimeout(() => {
        btn.textContent = prev || "Copiar";
        btn.removeAttribute("data-copied");
      }, 1400);
    } catch (_) {
      btn.textContent = "Error";
    }
  })();
});

/* ── Cord / shell syntax highlight for CodeSample lines ── */
const CORD_KW =
  /^(def|state|props|computed|if|else|for|in|theme|route|use|layout|slot|fetch|foreign|link|btn|col|row|grid|section|stack|page|motion|icon|chart|span|input|form|aside|main|header|footer|nav|card|h[1-6]|p|img|when|match|key)$/;

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function highlightCordLine(raw) {
  const line = raw ?? "";
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#") && !trimmed.startsWith("#{")) {
    return `<span class="tok-comment">${escapeHtml(line)}</span>`;
  }

  let out = "";
  let i = 0;
  while (i < line.length) {
    const ch = line[i];

    if (ch === "#" && line[i + 1] === "{") {
      let j = i + 2;
      let depth = 1;
      while (j < line.length && depth > 0) {
        if (line[j] === "{") depth++;
        else if (line[j] === "}") depth--;
        j++;
      }
      out += `<span class="tok-interp">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1;
      while (j < line.length && line[j] !== q) {
        if (line[j] === "\\") j++;
        j++;
      }
      if (j < line.length) j++;
      out += `<span class="tok-str">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (ch === "@" && /[A-Za-z]/.test(line[i + 1] || "")) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_-]/.test(line[j])) j++;
      out += `<span class="tok-event">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_-]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const next = line[j];
      if (CORD_KW.test(word)) {
        out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
      } else if (next === "=") {
        out += `<span class="tok-attr">${escapeHtml(word)}</span>`;
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      out += `<span class="tok-num">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    out += escapeHtml(ch);
    i++;
  }
  return out;
}

function highlightCodeSamples(root = document) {
  root.querySelectorAll(".code-chrome__body p").forEach((p) => {
    if (p.dataset.tok === "1") return;
    if (p.querySelector("span.tok-kw, span.tok-str")) {
      p.dataset.tok = "1";
      return;
    }
    p.innerHTML = highlightCordLine(p.textContent || "");
    p.dataset.tok = "1";
  });
}

function initCordHighlight() {
  highlightCodeSamples();
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        if (n.matches?.(".code-chrome__body, .code-chrome") || n.querySelector?.(".code-chrome__body")) {
          highlightCodeSamples(n);
        }
      });
    }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCordHighlight);
} else {
  initCordHighlight();
}
