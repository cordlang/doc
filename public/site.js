/* Lightweight docs helpers: theme, search filter, copy buttons */

function applyTheme(mode) {
  const next = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("cord-docs-theme", next);
  } catch (_) {}
}

(function initTheme() {
  try {
    const s = localStorage.getItem("cord-docs-theme");
    if (s === "dark" || s === "light") applyTheme(s);
  } catch (_) {}
})();

function filterSearch(root, query) {
  const q = (query || "").trim().toLowerCase();
  root.querySelectorAll("a").forEach((el) => {
    const hay = (
      el.getAttribute("data-search") ||
      el.getAttribute("title") ||
      el.textContent ||
      ""
    ).toLowerCase();
    el.hidden = Boolean(q) && !hay.includes(q);
  });
}

document.addEventListener("input", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.id !== "doc-search") return;
  const panel = t.closest(".search-panel");
  if (panel) filterSearch(panel, t.value);
});

document.addEventListener("click", async (e) => {
  const themeBtn = e.target.closest?.(".theme-toggle");
  if (themeBtn) {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(cur === "dark" ? "light" : "dark");
    return;
  }

  const btn = e.target.closest?.(".copy-btn");
  if (!btn) return;
  const text = btn.getAttribute("data-copy") || "";
  if (!text) return;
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
});
