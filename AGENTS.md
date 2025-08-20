# Agent Configuration

## Build/Development Commands

- **Development server**: `npm run dev` or `npm start` (runs Vite on port 5173)
- **Preview**: `npm run preview` (preview production build on port 5173)
- **No build step required** - single HTML file with embedded CSS/JS
- **Alternative local server**: Open `index.html` directly or use `python -m http.server 8000`

## Test Commands

- "Unit tests": `npm test` (runs Vitest)
- "UI test runner": `npm run test:ui` (Vitest UI)
- "Coverage": `npm run test:coverage` (Vitest with coverage)
- "End-to-end": `npm run test:e2e` (Playwright)
- "End-to-end UI": `npm run test:e2e:ui` (Playwright UI runner)

## Architecture

- **Single-file architecture**: All code in `index.html` (HTML/CSS/JS combined)
- **No backend/database**: Pure client-side JavaScript with DOM manipulation
- **State management**: Simple object-based state (`nodes[]`, `links[]`, `selection`)
- **Rendering**: Direct DOM manipulation with SVG for connections
- **Interactive features**: Drag-and-drop nodes, port connections, editable titles

## Code Style & Conventions

- **Language**: Vanilla JavaScript ES6+ (no frameworks)
- **CSS**: Modern flexbox/grid, CSS custom properties for theming
- **HTML**: Semantic structure, accessibility-focused
- **Naming**: camelCase for JS variables/functions, kebab-case for CSS classes
- **Event handling**: Event delegation pattern, pointer events for touch support
- **DOM**: Direct manipulation, no virtual DOM or reactive framework
- **State updates**: Immediate DOM updates with re-rendering functions
- **Error handling**: Minimal - uses try/catch for capture events
