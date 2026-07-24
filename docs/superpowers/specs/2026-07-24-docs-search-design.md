# Docs site search — design spec

**Status:** draft for review  
**Date:** 2026-07-24  
**Repo:** `doc/` (Cordlang documentation site)  
**Choice:** Approach A — static search index + `site.js` (panel global + in-page highlight)

## Problem

The header search only filters a hardcoded list of page links by title/`data-search`. It does not scan page bodies, surface section-level hits, or highlight matches in content.

## Goals

1. **Global panel** — typing queries an index of all doc pages; results show page + section + snippet with query emphasis.
2. **In-page highlight** — after navigating to a hit (or when a query is active on the current page), matching text in `main` is marked; clearing search / Escape removes marks.
3. **Fast / offline-friendly** — no runtime crawl of other SPA routes.

## Non-goals

- Full-text ranking / fuzzy / typo tolerance beyond substring match.
- Searching generated `dist/` JS bundles or `node_modules`.
- Server-side search API.
- Indexing interactive demo widget internals beyond visible copy already in source text.

## Architecture

```
src/pages/*.cord  ──►  scripts/build_search_index.*  ──►  public/search-index.json
                                                              │
SiteHeader (panel UI) ◄── site.js (query, render hits, navigate, highlight)
```

### Index schema (`public/search-index.json`)

```json
{
  "generatedAt": "ISO-8601",
  "entries": [
    {
      "path": "/guia",
      "pageTitle": "Guía práctica",
      "sectionId": "state",
      "heading": "Componente con state y props",
      "text": "plain text excerpt used for matching and snippets…"
    }
  ]
}
```

Rules:

- One entry per content section: prefer elements with `id=` that wrap an `h2` (current Guia pattern); otherwise synthesize from consecutive `h2` + following prose until next `h2`.
- `path` matches Cord routes in `src/app.cord`.
- `text` is lowercased for matching at query time (store original case for snippets, or store once and casefold in JS).
- Skip pure chrome (nav labels duplicated elsewhere) when extracting from page sources.
- **CodeSample bodies:** include a short line of the sample title / first lines so code keywords remain findable, but cap length (~400 chars per section) to avoid noisy results.

### Index build

- Script: `doc/scripts/build_search_index.mjs` (Node, no Cord CLI dependency for parsing).
- Input: walk `src/pages/*.cord` (+ optional `HomePage`).
- Heuristic Cord scrape: strip comments (`#` lines), collect `h1`/`h2` strings, `id=…`, and `p "…"` / text attrs; map page file → route via a small table mirrored from `app.cord` (or parse `route` lines from `app.cord`).
- Output: write `public/search-index.json`.
- Wire: document in `doc/README.md`; run before `cordlang run react` / in CI dogfood job after checkout (cheap).

### Panel UI (`SiteHeader.cord` + `site.js`)

- Keep open/close + input `#doc-search`.
- Replace static-only filter with:
  1. Lazy-fetch `/search-index.json` once (cache in memory).
  2. Debounced input (~150ms).
  3. Empty query → short page list (current curated links OK as fallback).
  4. Non-empty → render hit list into a dedicated container `#doc-search-results` (Cord can emit empty shell; JS fills it to avoid re-implementing list virtualization in Cord state).

Each hit row:

- Page title (muted) + section heading (primary)
- Snippet with `<mark>` around the first match
- `href` = `${path}#${sectionId}` when `sectionId` present, else `path`
- On click: store `sessionStorage['doc-search-q'] = query`, navigate (normal link / router)

### In-page highlight

On `DOMContentLoaded`, hashchange, and after SPA route paint (MutationObserver on `main` or existing site.js observers):

1. Read query from `sessionStorage['doc-search-q']` or `URLSearchParams` `?q=` (optional; sessionStorage is enough for SPA).
2. If query length ≥ 2, walk `main.page-enter` / `.docs-main` text nodes (skip `pre`/`.code-chrome__body` if too noisy — **default: highlight prose + headings; skip code chrome**).
3. Wrap matches in `<mark class="doc-search-hit">`.
4. If `location.hash` targets a section, `scrollIntoView` that section; prefer first mark inside it.
5. Escape / clear input: clear `sessionStorage`, remove marks, restore panel empty state.

### Accessibility

- Results list: `role="listbox"` / options or simple links with clear focus order.
- `aria-live="polite"` count (“N resultados”).
- Marks must keep readable contrast (use existing accent / selection tokens).

## File touch list

| File | Change |
|------|--------|
| `scripts/build_search_index.mjs` | New — generate index |
| `public/search-index.json` | Generated artifact (commit or CI-generate; **prefer commit** for static hosting simplicity) |
| `public/site.js` | Index fetch, filter, render, highlight |
| `src/components/SiteHeader.cord` | Results shell + a11y hooks; keep curated empty-state links |
| `doc/README.md` | How to regenerate index |
| `.github/workflows/ci.yml` | Optional: run index script before `cordlang check` / build |

## Success criteria

- Query `state` returns Guia § “Componente con state y props” (and other real hits), not only the Guia nav link.
- Clicking a hit lands on the section and shows yellow/accent marks for the query.
- Escape clears marks and closes/clears search.
- `cordlang check` still green; smoke of docs build still works.

## Out of scope / later

- Keyboard shortcut `/` to focus search.
- Fuse.js fuzzy ranking.
- Multi-language index.
