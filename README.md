# Life Planes

**Co-authors of Life Planes** · Scott Zastrow and ChatGPT (OpenAI)

**Original Game of Life** · John Horton Conway

[Play Life Planes](https://scottzastrow.github.io/GameOfLife/)

Three independent planes use the simple mathematics of John Conway’s Game of Life to show how a change in one can affect them all.

Choose **Learn more** on the welcome screen to try Conway’s rules. Change any of the nine cells on the left to see the next generation on the right. The orange outline marks the cell whose neighbors you’re counting. Select **Birth**, **Survival**, **Underpopulation** or **Overpopulation** for an example. You can also open the lesson from **About** or **How it works**. It leaves the main simulation untouched.

Choose **Begin** to open a single large blank canvas at tick zero. Under **Draw on**, choose a color and draw. Mint (A), violet (B) and orange (C) are three independent layers. Each color has its own clock and **Pattern** menu. White cells belong to multiple colors. **Erase** removes only the selected color at a shared position.

**View 1** shows all three colors together. **View 3** separates them into three editable canvases. Both show the same simulation. Switching views while it runs preserves every cell, pending birth, clock and link.

**Loop** and **Overlap** start enabled. Give each color a pattern for all three to interact in this mode. An empty layer stays empty under Overlap. **Birth transfer** allows new births to populate an empty layer.

## Layered, interconnected realities

If you could see only your own world, how would you know another had touched it?

We built this multidimensional extension of Conway’s Game of Life to explore how independent worlds can change one another through local contact. Each plane keeps its own clock. A change can cross from A to B, reach C and eventually affect A again.

[Open the interactive introduction](https://scottzastrow.github.io/GameOfLife/#about) and step through **One moment of contact**. Two copies of plane B start with identical four-cell blocks. Only one receives a single signal from A. By tick five, one block remains intact and the other has disappeared. The demonstration uses the simulation engine without changing your own layout.

## Run locally

Open `index.html` in a modern browser. The HTML, CSS and JavaScript use relative paths. There are no dependencies, external requests, accounts or build steps. The experiment runs in memory. Choose **About** for the credits and interactive demonstration.

## Morph between two presets

[Open Flower → Butterfly](https://scottzastrow.github.io/GameOfLife/#morph) or choose **Morph**. The default transition takes six seconds. You can select any two different presets from Flower, Butterfly, Tree, Human, DNA helix, Snowflake, Spiral galaxy and Gopher.

1. Set **Duration** from 1 to 60 seconds, then press **Play morph**. The arrow button reverses the path. Switch between **View 1** and **View 3** to inspect how the colors move.
2. Drag the slider to stop anywhere or choose **Halfway** for an exact 50% blend.
3. **Use as start** replaces your drawing with that frame at generation zero. Press **Play** to let the Life rules take over. **Undo** restores the previous drawing. **Exit morph** leaves your drawing intact and resumes playback if it was running.

Life pauses during the preview. Within each color, the Hungarian algorithm pairs pixels to minimize the total squared distance traveled. When the counts differ, some routes share a start or end point. For a fraction of elapsed time `t`, each route moves a fraction `3t² − 2t³` toward its destination. At half time every route is exactly halfway. Pausing snaps positions to the nearest grid cell. Same-color arrivals merge, while different colors retain their own cells and appear white together. Once you start Life, the destination has no further influence.

For a repeatable experiment, start with the default Flower → Butterfly pairing and select **Halfway**. The unbounded grid starts with 78 mint, 110 violet and 57 orange cells. With the initial clocks and Loop settings, one **Step** changes mint to 63. Rewind and try another starting time.

## Pixel Art Import Standard v1.0

Choose **Import image** to try a built-in preset, select a file or drop an image on the drawing area. The browser processes images on your device. Each picture supplies a single starting pattern. Animated formats use only their first frame.

| Input | Use |
| --- | --- |
| PNG | Preferred for pixel art with a transparent background |
| GIF | First frame only |
| WebP | Static artwork or first frame |
| BMP | Bitmap artwork |
| JPG or JPEG | Photographs and other continuous-tone images |

- **Original** preserves one pixel per cell up to 128 × 128. Larger inputs scale proportionally to fit. The wrapping grid caps the longest side at 13 cells.
- Choose **16**, **32**, **64** or **128** for a standard longest side, or **Custom** for another size. Nearest-neighbor sampling preserves hard edges. Non-square images keep their proportions within whole-cell rounding.
- **All visible pixels** keeps pixels with alpha at least 128 out of 255. Choose **Darker pixels** or **Lighter pixels** to filter by brightness.
- **Three colors** assigns green-dominant pixels to mint (A), blue-dominant pixels to violet (B) and red-dominant pixels to orange (C). For neutral colors, shadows go to violet, midtones to orange and highlights to mint. For exact palette matches, use `#5BEFC6`, `#B59AFF` and `#FFB568`.
- For a single color, pick its drawing swatch before opening the importer, then choose the corresponding **only** button.
- **By layer** accepts a separate file or preset for each color. Select a layer and choose its image, then repeat for the other layers. Each occupies its own layer even when pixels coincide. All layers share a center and a scale.
- **Add to canvas** adds the preview to your existing drawing and starts at tick zero. **Undo** restores the previous state.

## Starting over

- **Reset** or **R** stops playback, clears all patterns and edits, and restores the shared canvas, three empty layers, default clocks, links and speed at tick zero.
- **Rewind** keeps your starting pattern and settings and returns to tick zero. Use it to replay an experiment.
- **Don’t show again** skips the welcome on future visits and resets in this browser. To bring it back, select **How it works → Show welcome on startup and Reset**. If browser storage is unavailable, the preference lasts for the current visit.

## First experiment

1. Choose mint and select **Blinker** from the **Pattern** menu. Repeat in violet and orange. You should see three white cells in a row on the shared canvas. Choose **View 3** to see each color separately.
2. Press **Step** three times. A, B and C now have 4, 3 and 5 live cells.
3. Press **Rewind** and click the rightmost cell on C to remove it.
4. Step three times again. A changes on the first tick and B on the second. By the third tick, all three outcomes differ from the first run. The counts are now 3, 2 and 2.

## Compare linked and isolated planes

1. Choose **Examples** and then **Overlap test · 3, 4, 4**.
2. Press **Step** once. Plane A now has five live cells. Two of its outcomes changed because of plane C.
3. Switch to **Isolated**. At the same tick, A has just three live cells.
4. Return to **Loop**. In **View 1**, choose orange (C) and drag with **Move plane** to shift its cells. This edit starts a new experiment.
5. Use **Undo** to reverse an edit. Use **Rewind** to return to your starting layout. Use **Fit all planes** to locate offscreen cells.

## How the planes connect

| Mode | How the colors interact |
| --- | --- |
| Isolated | Each color follows classic Life independently. |
| One-way | Mint → violet → orange |
| Loop | Mint → violet → orange → mint |

A tick is one step of the shared clock. Mint initially updates every tick, violet every two and orange every three. On the shared canvas, choose a color to change its interval. Switching views keeps all three clocks running. Changing the grid boundary returns to the start. For short runs, changing the clock, coupling or interaction rule replays the same starting layout to the current tick. Larger replays return to the start to keep the controls responsive.

### Overlap

Each plane reads the other plane’s previous tick. A live source cell at the same coordinates adds one to the usual count of eight neighbors. The local survival and birth tests then apply as usual. A live cell survives at two or three, and a dead cell is born at three. The ninth neighbor can tip the outcome either way.

### Birth transfer

A plane sends local births to its destination. The destination holds the positions until its next update, advances locally, then adds the waiting cells. Incoming cells cannot be forwarded in the same update. Only a later local birth can produce a new signal.

### Reading the display

In the individual canvases, white dots mark live cells that survived or appeared because of a link. Hollow circles mark cells that would have lived without it. These compare one update against the same local state in isolation. In the shared canvas a white cell means two or more colors are present at that position.

The default grid has no fixed edges. The **Original** example selects a 13 × 13 wrapping grid and birth transfer.

### Continuous playback

**Play** keeps the tick counter advancing even on a blank grid, after extinction or when a pattern stops changing. The **∞** indicator means there is no final tick. The simulation never restarts or adds cells on its own to keep things moving. **Pause** stops the clock. Editing, changing the simulation rules or opening help also pauses playback.

The speed setting is a target. Large generations are computed in batches so the browser can process input between batches. The previous generation stays visible until the next one is complete. Background tabs can be suspended by the browser, and an unbounded growing pattern can eventually exhaust device memory.

The timeline starts with a 60-tick window and extends automatically. Its rolling history keeps up to 320 prior ticks with a budget of about 370,000 live cells, queued cells and change markers. It always retains the most recent two frames once available. Only history is trimmed. **Rewind** still restores the starting pattern.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Controls, plane template and instructions |
| `css/styles.css` | Layout, theme and mobile controls |
| `js/life.js` | Sparse grids, independent clocks and connection rules |
| `js/timeline.js` | Continuous playback, incremental updates and rolling history |
| `js/patterns.js` | Presets and repeatable examples |
| `js/pixel-art.js` | Eight original three-color patterns and palette |
| `js/morph.js` | Pixel matching, timed preview and frame selection |
| `js/image-import.js` | Local image sampling, color separation and preview |
| `js/app.js` | Color layers, canvas views, editing and playback |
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
