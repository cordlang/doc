# Documentación Cordlang (español)

Sitio de documentación oficial escrito en **Cordlang** y generado a **React**.
Todo el contenido visible está en español; la fuente de verdad es `src/**/*.cord` (no editar `dist/`).

**Posicionamiento (manda sobre otras lecturas):** Cordlang es un **IR de UI para vibecode e IA** — fuentes densas, **menos tokens** que JSX, `check` determinista, sin LLM en `compile`. Si alguna página o doc hermano prioriza “otro framework” o amplitud de backends, gana este contrato. Contrato agentes: ruta `/ia` y `../cordlang/docs/AI_CONTEXT.md`.

Dirección visual: **editorial** del sitio marketing (void `#050505`, paper `#eaeaea`, Space Grotesk / IBM Plex Mono, grid 1px). El contenido se alinea con `../cordlang/docs/` (Official: ESM / React / Svelte / Vue; Runix = framework, no backend).

## Notas de backends (2026)

**Official (loop IA):** ESM preview (`cordlang run`), React, Svelte 5, Vue 3.  
**Experimental / meta:** Solid, html legacy, email, PDF, Next, SvelteKit.  
**Runix** es el framework de producto, fuera de este CLI. Detalle en `../cordlang/docs/BACKENDS.md` y `RUNIX.md`.

Playground WASM: M11 activo (MVP single-buffer + artefacto CI).

## Requisitos

- Compilador Cordlang construido desde el repo hermano `../cordlang`
- Node.js + npm para `cordlang run react` / `--check`

## Estructura

```
src/
  app.cord                 # theme + layout + routes
  layouts/docs.cord        # shell con sidebar
  components/
    SiteHeader.cord        # nav + buscar + tema
    SiteFooter.cord
    DocNav.cord            # sidebar (NavLink / aria-current)
    DocToc.cord            # TOC on-page
    CodeSample.cord        # chrome + copiar
    LiveCounter.cord       # demo state
    LiveListDemo.cord      # demo if/select
  pages/
    HomePage.cord          # showcase / hero
    …
public/
  site.css                 # atmósfera, motion, dark theme
  site.js                  # tema, búsqueda, copy
  search-index.json
cordlang.json
```

## Rutas

| Ruta | Página |
|------|--------|
| `/` | Inicio (showcase) |
| `/instalacion` | Instalación |
| `/guia` | Guía práctica (+ demos) |
| `/preview` | Preview ESM (`cordlang run`) |
| `/cheatsheet` | Cheatsheet |
| `/ejemplos` | Catálogo + demos vivas |
| `/templates` | Templates Cord (`init --template`) |
| `/backends` | Tiers Official / experimental |
| `/react` | Mapa Cordlang ↔ React |
| `/svelte` | Mapa Cordlang ↔ Svelte 5 |
| `/vue` | Mapa Cordlang ↔ Vue 3 |
| `/runix` | Framework de producto |
| `/ia` | Contrato para modelos / agentes |
| `/roadmap` | Roadmap (Language 1.0 / M11) |

## Comandos

Desde este directorio (`doc/`):

```bash
# construir el CLI una vez
make -C ../cordlang

../cordlang/cordlang check
../cordlang/cordlang run                 # preview HTML nativo
../cordlang/cordlang run react           # genera dist/react
../cordlang/cordlang run react --check   # + npm install si hace falta + vite build
../cordlang/cordlang run react --watch
```

Tras `run react`:

```bash
cd dist/react
npm install   # si aún no
npm run dev
```

## Trampas del lenguaje (al editar docs)

- **Interpolación:** `#{expr}` se evalúa en runtime. Para mostrar la sintaxis literal en ejemplos usa `\#{expr}` (el compilador emite el texto `#{…}`).
- **Comillas en strings:** `"say \"hi\""` ya funciona (lexer unescape). Prefiere ejemplos sin comillas anidadas cuando se pueda.
- **Nombres con punto:** `"build.bat"` es texto literal (no expresión JS).
- **`slot`:** en layouts → outlet de router; en componentes (`CodeSample`) → `children`.
- **Clases CSS del sitio:** `class=hero-shell` (una clase) o `class="a b"` (varias). No uses bool attrs inventados (`reveal` solo).
- **No edites `dist/`** como fuente de verdad.

## Scaffold / meta HTML

En `cordlang.json` puedes fijar:

- `lang` — atributo `html lang` (este sitio usa `"es"`)
- `title` — `<title>` (si falta, se usa `name`)

El scaffold React envuelve la app en `ErrorBoundary`, carga fuentes Google y enlaza `/site.css` + `/site.js` desde `public/`.

## UX del sitio

- **Nav activa:** `link` emite `NavLink` (React) con `aria-current="page"`.
- **Dark mode:** botón Tema en el header (`site.js` + `[data-theme=dark]`).
- **Búsqueda:** panel en header; filtrado client-side.
- **CodeSample:** botón Copiar vía `data-copy` + `site.js`.
- **Mapa Svelte:** diferido; ver Roadmap. Este sitio documenta el backend React.
- **Responsive:** el scaffold apila `aside` bajo ~768px; header sticky con `z-index`.
