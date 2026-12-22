# Life Planes

**Co-authors of Life Planes** · Scott Zastrow and ChatGPT (OpenAI)

**Original Game of Life** · John Horton Conway

[Play Life Planes](https://scottzastrow.github.io/GameOfLife/)

Three independent planes use the simple mathematics of John Conway’s Game of Life to show how a change in one can affect them all.

Choose **Begin** to draw on three empty planes, paused at tick zero. Each plane has its own clock. Feedback and Overlap start enabled. Draw a pattern on each plane so that cells at shared positions can influence one another. The old starting layout is available under **Examples → Constellations**.

## Layered, interconnected realities

If you could see only your own world, how would you know another had touched it?

We built this multidimensional extension of Conway’s Game of Life to explore how independent worlds can change one another through local contact. Each plane keeps its own clock. A change can cross from A to B, reach C and eventually affect A again.

[Open the interactive introduction](https://scottzastrow.github.io/GameOfLife/#about) and step through **One moment of contact**. Two copies of plane B start with identical four-cell blocks. Only one receives a single signal from A. By tick five, one block remains intact and the other has disappeared. The demonstration uses the simulation engine without changing your own layout.

## Run locally

Open `index.html` in a modern browser. The HTML, CSS and JavaScript use relative paths. There are no dependencies, external requests, accounts or build steps. The experiment runs in memory. Reloading the main page brings back the brief welcome and three empty planes. Choose **About** for the credits and interactive demonstration.

## First experiment

1. Draw a horizontal row of three cells at the center of each plane. You can also select **Blinker** in each plane’s **Pattern** menu.
2. Press **Step** three times. A, B and C now have 4, 3 and 5 live cells.
3. Press **Reset** and click the rightmost cell on C to remove it.
4. Step three times again. A changes on the first tick and B on the second. By the third tick, all three outcomes differ from the first run. The counts are now 3, 2 and 2.

## Compare linked and isolated planes

1. Choose **Examples** and then **Overlap test · 3, 4, 4**.
2. Press **Step** once. Plane A now has five live cells. Two of its outcomes changed because of plane C.
3. Switch to **Isolated**. At the same tick, A has just three live cells.
4. Return to **Feedback** and select **Overlay** to see the shared positions. Choose the **Plane C** tab and drag with **Move plane** to shift its cells. This edit starts a new experiment.
5. Use **Undo** to reverse an edit. Use **Reset** to return to your starting layout. Use **Fit all planes** to locate offscreen cells.

## How the planes connect

| Mode | One plane | Two planes | Three planes |
| --- | --- | --- | --- |
| Isolated | A alone | A and B independent | All independent |
| One-way | A alone | A → B | A → B → C |
| Feedback | A alone | A ↔ B | A → B → C → A |

A tick is one step of the shared clock. Plane A initially runs every tick, B every two and C every three. Change a plane’s interval above its grid. Plane count and boundary changes return to the start. For short runs, a change in clocks, coupling or interaction replays the same starting layout to the current tick. Larger replays return to the start to keep the controls responsive.

### Overlap

Each plane reads the other plane’s previous tick. A live source cell at the same coordinates adds one to the usual count of eight neighbors. The local survival and birth tests then apply as usual. A live cell survives at two or three, and a dead cell is born at three. The ninth neighbor can tip the outcome either way.

### Birth transfer

A plane sends local births to its destination. The destination holds the positions until its next update, advances locally, then adds the waiting cells. Incoming cells cannot be forwarded in the same update. Only a later local birth can produce a new signal.

### Reading the display

White dots mark cells alive because of a link. Hollow circles mark cells that would have lived without it. These compare one update against the same local state in isolation. Overlay combines the planes visually. White in this view means two or more planes have live cells at that position.

The default grid has no fixed edges. The **Original** example selects a 13 × 13 wrapping grid and birth transfer. The timeline starts with 60 ticks and extends during playback. Recent state history is limited to 320 previous ticks or about 370,000 occupied and queued positions. Reset still restores the start. A step pauses if the previous frame holds more than 18,000 live and queued positions.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Controls, plane template and instructions |
| `css/styles.css` | Layout, theme and mobile controls |
| `js/life.js` | Sparse grids, independent clocks and connection rules |
| `js/patterns.js` | Presets and repeatable examples |
| `js/app.js` | Drawing, playback, editing and overlay |
| `tests/engine.test.cjs` | Engine regression tests |

## Test

With Node.js 20 or newer, run `node --test tests/engine.test.cjs`. No package installation is required.

| Example at tick 60 | Coupling | A | B | C |
| --- | --- | ---: | ---: | ---: |
| Overlap test | Isolated | 3 | 4 | 4 |
| Overlap test | Feedback | 31 | 0 | 16 |
| Original | One-way | 3 | 13 | 38 |
| Original | Feedback | 54 | 74 | 71 |

## GitHub Pages

The project lives on `main`. GitHub Pages serves the root of `gh-pages`. To publish a tested revision, fast-forward `gh-pages` to that revision of `main`. The entry point is `index.html` and `.nojekyll` keeps the static files as supplied.
