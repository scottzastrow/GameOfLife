# Life Planes

**Co-authors of Life Planes** · Scott Zastrow and ChatGPT (OpenAI)

**Original Game of Life** · John Horton Conway

[Play Life Planes](https://scottzastrow.github.io/GameOfLife/)

Three independent planes use the simple mathematics of John Conway’s Game of Life to show how a change in one can affect them all.

Choose **Learn more** on the welcome screen to try Conway’s rules. Change any of the nine cells on the left to see the next generation on the right. The orange outline marks the cell whose neighbors you’re counting. Select **Birth**, **Survival**, **Underpopulation** or **Overpopulation** for an example. You can also open the lesson from **About** or **How it works**. It leaves the main simulation untouched.

Choose **Begin** to draw on three empty planes, paused at tick zero. Each plane has its own clock. Loop and Overlap start enabled. For all three planes to interact in Overlap mode, draw or choose a starting pattern on each plane. An empty plane stays empty in this mode. You can also run one or two planes, or select **Birth transfer** to let new births populate an empty plane.

## Layered, interconnected realities

If you could see only your own world, how would you know another had touched it?

We built this multidimensional extension of Conway’s Game of Life to explore how independent worlds can change one another through local contact. Each plane keeps its own clock. A change can cross from A to B, reach C and eventually affect A again.

[Open the interactive introduction](https://scottzastrow.github.io/GameOfLife/#about) and step through **One moment of contact**. Two copies of plane B start with identical four-cell blocks. Only one receives a single signal from A. By tick five, one block remains intact and the other has disappeared. The demonstration uses the simulation engine without changing your own layout.

## Run locally

Open `index.html` in a modern browser. The HTML, CSS and JavaScript use relative paths. There are no dependencies, external requests, accounts or build steps. The experiment runs in memory. Choose **About** for the credits and interactive demonstration.

## Starting over

- **Reset** or **R** stops playback, clears all patterns and edits, and restores the default three planes, clocks, links, speed and view at tick zero.
- **Rewind** keeps your starting pattern and settings and returns to tick zero. Use it to replay an experiment.
- **Don’t show again** skips the welcome on future visits and resets in this browser. To bring it back, select **How it works → Show welcome on startup and Reset**. If browser storage is unavailable, the preference lasts for the current visit.

## First experiment

1. Draw a horizontal row of three cells at the center of each plane. You can also select **Blinker** in each plane’s **Pattern** menu.
2. Press **Step** three times. A, B and C now have 4, 3 and 5 live cells.
3. Press **Rewind** and click the rightmost cell on C to remove it.
4. Step three times again. A changes on the first tick and B on the second. By the third tick, all three outcomes differ from the first run. The counts are now 3, 2 and 2.

## Compare linked and isolated planes

1. Choose **Examples** and then **Overlap test · 3, 4, 4**.
2. Press **Step** once. Plane A now has five live cells. Two of its outcomes changed because of plane C.
3. Switch to **Isolated**. At the same tick, A has just three live cells.
4. Return to **Loop** and select **Overlay** to see the shared positions. Choose the **Plane C** tab and drag with **Move plane** to shift its cells. This edit starts a new experiment.
5. Use **Undo** to reverse an edit. Use **Rewind** to return to your starting layout. Use **Fit all planes** to locate offscreen cells.

## How the planes connect

| Mode | One plane | Two planes | Three planes |
| --- | --- | --- | --- |
| Isolated | A alone | A and B independent | All independent |
| One-way | A alone | A → B | A → B → C |
| Loop | A alone | A ↔ B | A → B → C → A |

A tick is one step of the shared clock. Plane A initially runs every tick, B every two and C every three. Change a plane’s interval above its grid. Plane count and boundary changes return to the start. For short runs, a change in clocks, coupling or interaction replays the same starting layout to the current tick. Larger replays return to the start to keep the controls responsive.

### Overlap

Each plane reads the other plane’s previous tick. A live source cell at the same coordinates adds one to the usual count of eight neighbors. The local survival and birth tests then apply as usual. A live cell survives at two or three, and a dead cell is born at three. The ninth neighbor can tip the outcome either way.

### Birth transfer

A plane sends local births to its destination. The destination holds the positions until its next update, advances locally, then adds the waiting cells. Incoming cells cannot be forwarded in the same update. Only a later local birth can produce a new signal.

### Reading the display

White dots mark cells alive because of a link. Hollow circles mark cells that would have lived without it. These compare one update against the same local state in isolation. Overlay combines the planes visually. White in this view means two or more planes have live cells at that position.

The default grid has no fixed edges. The **Original** example selects a 13 × 13 wrapping grid and birth transfer. The timeline starts with 60 ticks and extends during playback. Recent state history is limited to 320 previous ticks or about 370,000 occupied and queued positions. Rewind still restores the starting pattern. A step pauses if the previous frame holds more than 18,000 live and queued positions.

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
| Overlap test | Loop | 31 | 0 | 16 |
| Original | One-way | 3 | 13 | 38 |
| Original | Loop | 54 | 74 | 71 |

## GitHub Pages

The project lives on `main`. GitHub Pages serves the root of `gh-pages`. To publish a tested revision, fast-forward `gh-pages` to that revision of `main`. The entry point is `index.html` and `.nojekyll` keeps the static files as supplied.
