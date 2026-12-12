# G0993: Jade Pantograph

Jade Pantograph is a 2D educational puzzle game about using pantograph mechanisms, polarity blocks, and blueprint tracing to construct bridges across ancient imperial gardens. It is built with HTML, CSS, JavaScript modules, and the HTML5 Canvas API.

## Game features

- Five playable levels with separate environments, objectives, and score targets.
- Manually operated two-node, three-node, and four-node pantographs.
- Positive and negative polarity blocks used to make bridge connections.
- Ordered blueprint tracing puzzles with accuracy feedback.
- Moving platforms in Imperial Terrace and moving counterweights in the later levels.
- Level timers, score targets, cumulative score, and unique-action rewards.
- Automatic progression after each level's objectives and target are complete.
- Pause, resume, restart, retry, and main-menu options.
- Procedurally synthesized background music and sound effects, with saved audio settings.
- A final victory screen with campaign totals, replay, and main-menu actions.

## Technologies used

- HTML5 and semantic HTML.
- CSS3 for layout, transitions, and responsive presentation.
- JavaScript ES modules.
- HTML5 Canvas 2D API for the game scene.
- Web Audio API for synthesized music and sound effects.

No third-party JavaScript libraries or package dependencies are required.

## Installation and running

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code or another editor.
3. There are no project packages to install; the repository has no package manifest.
4. Serve the folder over HTTP. JavaScript modules require HTTP, so do not open `index.html` as a `file://` URL.

   - In VS Code, if the Live Server extension is installed, choose **Go Live**.
   - Alternatively, if Python is installed, run this in the project directory:

```powershell
python -m http.server 8000
```

5. Open <http://localhost:8000> in a browser. Stop the Python server with `Ctrl+C`.

The game does not require a build step. Audio is optional and the game remains playable if browser audio is unavailable. The CSS requests Manrope and DM Mono from Google Fonts; system-font fallbacks are provided if the fonts cannot be fetched.

## Controls

- Select **PLAY GAME** from the main menu to enter the garden.
- Use **LEVEL SELECTION** to view all five levels, their difficulty, descriptions, and lock/completion status. A level unlocks when the previous level is completed.
- **HOW TO PLAY** explains the objective and controls. **SETTINGS** controls original level music, sound effects, and master/music/effects volume; preferences persist in this browser. The main menu also has a quick sound-effects toggle.
- Dismiss the Jade Garden tutorial with **ENTER JADE GARDEN**. **Escape** dismisses it too.
- **Escape** dismisses the tutorial, closes an open menu panel, or pauses/resumes active gameplay. Use **Main Menu** in the pause or ending screen to leave a level.

- **A/D** or left/right arrows move. **Space**, **W**, or Up jumps; hold **Shift** to run.
- Use the gameplay bar below the canvas for **Pause**, **Jump**, **Restart**, **Pull**, **Double Tap**, and **Drag**. Pull activates hold-and-release pantograph movement; Drag validates a blueprint point when Node A is released on its target, or places a polarity block under the existing matching rules.
- Double Tap is enabled by default. Rapidly click the same node or jade block twice to trigger its resonance highlight; different targets do not combine.
- Hover over canvas objects to see their names and input hints. The cursor and gold selection ring show the current hit target; hold-drag keeps that selection until release.
- **Pause** freezes the scene and timer. Its panel provides **Resume**, **Restart Level**, and **Main Menu**. Restart resets only the current level state and score.
- Land on the garden terraces; jump again once grounded.
- Click the explorer to select or drag them; click and drag the glowing jade relics.
- Use the on-screen controls for mouse/touch gameplay. The canvas keeps its aspect ratio across desktop, tablet, and mobile layouts; touch interactions are normalized to the canvas and the gameplay controls prevent accidental page scrolling.
- Drag pantograph **Node A**; linked nodes follow at the configured scaling ratios. Level 5 uses Nodes A–D and places the blueprint with Node D.
- Drag opposite-polarity jade blocks into the Node B socket to make a connection; same-polarity pairs are rejected.
- Score targets are configured centrally: 500, 1,000, 1,500, 2,000, and 3,000 points for Levels 1–5. A valid polarity pair earns 50 points; each bridge connection adds 100; each accurately traced blueprint section earns 100; a completed blueprint earns 150; the first advanced pantograph challenge earns 200; and completing the level's required blueprint objectives can earn a 250-point special reward. Valid rewards retain their configured values, progress is capped at the target, and further rewards stop once the target is reached; unique action IDs prevent duplicates.
- For each blueprint, make the level's required number of fresh opposite-polarity pairs, then trace the highlighted wall points in order: move Node A until the linked output node aligns with the next point, then click to place it. New jade blocks appear for the next design. The five Jade Garden patterns are triangle, pavilion square, diamond, moon bridge, and celestial lattice.
- Blueprint points must be placed within the visible alignment tolerance. Each accepted section earns its fixed reward once; completion reports tracing accuracy. Complete every point in sequence—the wall is not completed by merely moving the pantograph.
- The HUD shows the current level score and target, animated progress, cumulative score, completed blueprint and bridge objectives, and transient point feedback. Movement, misses, invalid polarity pairs, and random clicks do not score.
- Completing a level shows a three-second jade-and-gold celebration, then automatically starts the next level with fresh level data. Selecting an unlocked level from the main menu still opens that level's introduction screen.
- In Crystal Courtyard, Node B is the intermediate linkage and Node C is the 3:1 blueprint output. Drag each opposite-polarity pair to one of the two separate glowing bridge stations; both seals are required before tracing.
- Trace the three Crystal Courtyard designs manually. Valid connections and finished blueprints score once per objective toward the 1,000-point target. Completing the level automatically starts Imperial Terrace after its celebration.
- Enter Imperial Terrace from its unlock screen. Its three predictable moving jade platforms carry the explorer and support jumping and landing. Use Node A to control the 3-node pantograph, connect the two required opposite-polarity bridge stations, and trace all three blueprints before the timer expires. The timer warns at 30 seconds and uses a stronger, steady HUD warning at 10 seconds; pause freezes it, restart resets the level, and timeout offers retry or main-menu options.
- Finish all three Imperial Terrace blueprints and reach 1,500 points to complete Level 3. After the celebration, Cracking Stone Hall starts automatically.
- Enter Cracking Stone Hall from its unlock screen. The 4:1 pantograph traces Stone Gate Bridge, Imperial Pillar Bridge, and Jade Counterweight Bridge. Make two opposite-polarity bridge connections for each blueprint. Counterweights move on repeatable paths; their warning flashes precede turns, contact safely pushes the explorer clear, and a blocked blueprint point must be retried after the weight passes. The six-minute timer pauses with gameplay and resets on restart.
- Complete all three Level 4 blueprints and reach 2,000 points to start the Jade Pantograph Finale automatically.
- In the finale, connect two fresh opposite-polarity pairs at different palace seals for each design, then manually trace all four patterns with Node D. Counterweights move on four distinct predictable paths and briefly block bridge or tracing stations; their warning flashes precede turns. Pause freezes the eight-minute timer and counterweights; Restart resets only this level.
- Reach 3,000 points and complete all four finale blueprints to restore the imperial palace. Completion and failure screens show level-specific results; timeouts stop play and offer Retry or Main Menu. The final victory screen lists all five completed levels, the final and cumulative scores, and offers **Replay Game** or **Main Menu**. Replay resets scores and starts a fresh game at Level 1 while retaining the unlocked level selection; it does not restart automatically.

## Project layout

```text
jade-pantograph/
├── index.html
├── style.css
├── main.js
├── game.js
├── player.js
├── controls.js
├── levels.js
├── background.js
├── blueprint.js
├── counterweights.js
├── environment.js
├── hud.js
├── pantograph.js
├── platforms.js
├── polarity.js
├── score.js
├── sound.js
├── timer.js
├── README.md
├── .gitignore
└── assets/
    ├── fonts/
    ├── images/
    └── sounds/
        └── audio-data.js
```

- `index.html` — document structure, page metadata, and accessible status.
- `style.css` — responsive desktop/tablet/mobile layout, touch targets, and the jade / gold theme.
- `main.js` — entry point and game initialization.
- `game.js` — canvas sizing, loading/menu flow, and animation loop.
- `hud.js` — responsive score, progress, timer display, energy, and level display.
- `timer.js` — centralized delta-driven countdown, pause/resume, threshold warnings, and expiration state.
- `score.js` — unique action rewards, per-level score caps, progress, and one-time cumulative level scoring.
- `background.js` — distant palace mountains, sky, clouds, sun, mist, and waterfalls.
- `environment.js` — Imperial Garden, Crystal Courtyard, Imperial Terrace, Cracking Stone Hall, and Jade Pantograph Finale environments with architecture, lanterns, mechanical structures, waterfalls, stone dust, and ambient effects.
- `player.js` — animated explorer with locomotion, interaction, landing, and victory poses.
- `platforms.js` — responsive static and moving platform collision surfaces for all five levels.
- `counterweights.js` — predictable Level 4 and finale paths, turn warnings, puzzle-station obstruction, safe player collision resolution, and rendering.
- `pantograph.js` — configurable, bounded pantograph linkage with draggable input, node alignment glows, mechanical light trails, and movement particles.
- `polarity.js` — draggable plus/minus jade blocks, subtle polarity pulses, bridge stations, and connection energy bursts.
- `blueprint.js` — miniature/wall blueprint views, ordered patterns for all five levels, polarity gates, manual point validation, accuracy scoring, trace trails, and construction feedback.
- `levels.js` — five level records, targets, difficulty and description metadata, and previous-level unlock rules.
- `sound.js` — centralized Web Audio manager for five looping level themes, final victory music, gameplay and interface effects, pause/resume, volume, and saved preferences.
- `assets/sounds/audio-data.js` — original procedural music compositions and synthesized effect definitions; no external audio assets are required.
- `controls.js` — keyboard, pointer capture, normalized canvas hit-testing, hover/selection feedback, pull/drag tools, and same-target double-tap interactions.
- `assets/images/`, `assets/sounds/`, `assets/fonts/` — reserved asset directories.

No separate image or audio files are required: the environments are drawn by the game and music/effects are synthesized from note data in `assets/sounds/audio-data.js`. The image and font directories are reserved for future assets.

## Screenshots

Screenshots are not included yet. Add captures to `docs/screenshots/` and replace these placeholders when they are available:

- Main Menu — `docs/screenshots/main-menu.png`
- Level 1: Jade Garden — `docs/screenshots/level-1-jade-garden.png`
- Level 2: Crystal Courtyard — `docs/screenshots/level-2-crystal-courtyard.png`
- Level 3: Imperial Terrace — `docs/screenshots/level-3-imperial-terrace.png`
- Level 4: Cracking Stone Hall — `docs/screenshots/level-4-cracking-stone-hall.png`
- Level 5: Jade Pantograph Finale — `docs/screenshots/level-5-finale.png`
- Final Victory Screen — `docs/screenshots/final-victory.png`

## Credits

- Game code, Canvas environments, and the note data for synthesized music and sound effects are part of this repository.
- Typography uses Google Fonts **Manrope** and **DM Mono** when available, with local system-font fallbacks.
- Rendering and audio use browser-native Canvas 2D and Web Audio APIs. No third-party JavaScript libraries are used.

## Suggested GitHub repository description

> An educational 2D puzzle game featuring jade pantograph mechanisms, polarity-based bridge building, and five challenging imperial garden levels.
