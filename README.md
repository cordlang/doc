# Documentación Cordlang (español)

Sitio de documentación oficial escrito en **Cordlang** y generado a **React**.
Todo el contenido visible está en español; la fuente de verdad es `src/**/*.cord` (no editar `dist/`).

## Notas de backends (2026)

Además de React (foco de este sitio), el CLI hermano `../cordlang` ya emite **Vue 3**, **Solid**, **email** HTML estático y **PDF** (HTML + herramienta externa), más meta **Next** / **SvelteKit**. Detalle en `../cordlang/docs/` (`VUE.md`, `SOLID.md`, `EMAIL.md`, …).

Ecosistema reciente: `cordlang init --template <id>`, `cordlang add` (paquetes locales), playground stub WASM.

## Requisitos

- Compilador Cordlang construido desde el repo hermano `../cordlang`
- Node.js + npm para `cordlang run react` / `--check`

## Estructura

```
src/
  app.cord                 # theme + layout + routes
  layouts/docs.cord        # shell con sidebar
  components/
    DocNav.cord            # navegación
    CodeSample.cord        # bloques de ejemplo
  pages/
    HomePage.cord
    InstalacionPage.cord
    GuiaPage.cord
    CheatsheetPage.cord
    EjemplosPage.cord
    ReactMapaPage.cord
    ParaIaPage.cord
    RoadmapPage.cord
public/
cordlang.json
```

## Rutas

| Ruta | Página |
|------|--------|
| `/` | Inicio |
| `/instalacion` | Instalación |
| `/guia` | Guía práctica |
| `/cheatsheet` | Cheatsheet |
| `/ejemplos` | Catálogo de ejemplos |
| `/react` | Mapa Cordlang ↔ React |
| `/ia` | Contrato para modelos / agentes |
| `/roadmap` | Roadmap resumido |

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
- **No edites `dist/`** como fuente de verdad.

## Scaffold / meta HTML

En `cordlang.json` puedes fijar:

- `lang` — atributo `html lang` (este sitio usa `"es"`)
- `title` — `<title>` (si falta, se usa `name`)

El scaffold React envuelve la app en `ErrorBoundary`.

## Limitaciones UX documentadas

- **Nav activa** (`aria-current` / `NavLink`): diferida — Cord aún no expone un primitivo de link activo; el sidebar lista rutas sin resaltar la actual.
- **Mapa Svelte:** diferido; ver Roadmap. Este sitio documenta el backend React.
- **Responsive:** el scaffold apila `aside` bajo ~768px; el header sticky usa `z-40`.
