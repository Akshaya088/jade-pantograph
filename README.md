# G0993 – JADE PANTOGRAPH

A lightweight, modular 2D browser-game foundation built with HTML, CSS, JavaScript modules, and the HTML5 Canvas API. The current build is an interactive initialization screen; the game levels are intentionally not implemented.

## Run locally

Because the project uses JavaScript modules, serve the project over HTTP rather than opening `index.html` directly.

In VS Code, open this folder and use the Live Server extension's **Go Live** command. Alternatively, if Python is installed, run this from the project directory:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Stop the server with `Ctrl+C`.

## Controls

- Arrow keys or WASD move the on-screen marker.
- Click or tap the canvas to place the marker.

## Project layout

- `index.html` — document structure, page metadata, and accessible status.
- `style.css` — responsive layout and dark jade / gold theme.
- `main.js` — entry point and game initialization.
- `game.js` — canvas sizing, loading state, rendering, and animation loop.
- `player.js` — simple movable marker for exercising input.
- `levels.js` — empty level registry for future development.
- `controls.js` — keyboard and pointer input.
- `assets/images/`, `assets/sounds/`, `assets/fonts/` — reserved asset directories.

No frameworks or third-party runtime dependencies are required.
