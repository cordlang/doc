# Documentación Cordlang (español)

Sitio de documentación oficial escrito en **Cordlang** y generado a **React**.

## Requisitos

- Compilador Cordlang (build desde el repo `cordlang` del mismo workspace)
- Node.js + npm (solo para `cordlang run react`)

## Estructura

```
src/
  app.cord              # theme + layout + routes
  layouts/              # shell de documentación
  pages/                # páginas de la docs
  components/           # DocNav, CodeSample, …
public/                 # assets estáticos
cordlang.json
```

## Comandos

```bash
# desde doc/, con el binario del repo cordlang:
../cordlang/cordlang check
../cordlang/cordlang run                 # preview HTML nativo
../cordlang/cordlang run react           # genera dist/react
../cordlang/cordlang run react --check   # + vite build
../cordlang/cordlang run react --watch
```

El contenido está solo en español. La fuente de verdad de la UI es `src/**/*.cord` (no editar `dist/`).
