# BlockForge

An original falling-fragment puzzle game built with React and TypeScript. Fill complete horizontal rows to clear the chamber and score points.

## Development

Requires Node.js 20+ and npm.

- **Install:** npm install
- **Run:** npm run dev
- **Test:** npm test
- **Build:** npm run build

The game rules reside in src/game/engine.ts and are independent of React.

## Controls

Arrow keys move, rotate, and descend; Space drops a fragment; P pauses. On-screen controls support touch input.

## Roadmap

- 0.1.0: playable foundation and tested engine
- 0.2.0: deterministic runs, records, landing projection, accessible controls and expanded tests
- 0.3.0: polish and deployment workflow

## Architecture

src/game/engine.ts: collision, rotation, landing and full-row clearing.
src/game/session.ts: pure reducer, seeded fragment generation and score counters.
src/game/records.ts: safe browser-local personal best persistence.
src/App.tsx: React view, controls and gravity timer.

Records are stored locally in the browser, not shared online. The same seed and action sequence produces the same session. The landing guide shows where a fragment will settle. The game pauses when the browser loses focus.

CI runs unit tests and a production build on pushes and pull requests.

## Publishing

In repository Settings → Pages, select GitHub Actions as the source. Then run the Deploy to GitHub Pages workflow manually from the Actions tab. The build uses relative asset URLs for repository-hosted pages.

## Version history

- 0.1.0: first playable chamber, controls and core tests.
- 0.2.0: deterministic reducer, statistics, records and landing projection.
- 0.3.0: fusion regression tests, score feedback and deployment workflow.
- 0.3.1: readable fusion phases, localized gravity, smoother movement and landing grace period.

- 0.4.0: full horizontal rows replace square fusions; surviving rows descend without disintegrating.

### How row clearing works

Only completed horizontal rows are cleared. They flash, disappear, and surviving rows above them move down as a unit. Pieces retain their shapes and gaps; a new fragment enters after the short settling animation. A landed fragment has a short adjustment window before locking; hard drop locks immediately. Multiple rows earn a larger bonus (100 × rows²), plus 10 per placed fragment. Row-mode personal records are stored separately from old fusion-mode scores.

- **0.5.0:** Aero glass interface, responsive viewport-scaled playfield, and a ceiling entry buffer. If the usual spawn is blocked, steer sideways before the fragment locks; the game ends only when a fragment locks partly above the field.
