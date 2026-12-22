# Life Planes

**Co-authors of Life Planes** · Scott Zastrow and ChatGPT (OpenAI)

**Original Game of Life** · John Horton Conway

[Play Life Planes](https://scottzastrow.github.io/GameOfLife/)

Three independent planes use the simple mathematics of John Conway’s Game of Life to show how a change in one can affect them all.

Open [**About**](https://scottzastrow.github.io/GameOfLife/#about) from the top menu in Life or Morph. Opening the lesson pauses playback. The three experiments use separate patterns, so closing the popup returns to the same frame. Switch topics with the tabs or the left and right arrow keys.

- **Conway’s math** shows the equation and a worked calculation. If the center state is `s` (alive 1, empty 0) and `n` counts live neighbors among the eight surrounding squares, then `s′ = [n = 3] + s × [n = 2]`. Brackets are 1 when true and 0 otherwise.
- [**Three agents**](https://scottzastrow.github.io/GameOfLife/#about-agents) lets you change one orange cell and compare six master ticks. At tick 3 the live counts for mint, violet and orange change from 4, 3, 5 to 3, 2, 2.
- [**Morph**](https://scottzastrow.github.io/GameOfLife/#about-morph) lets you scrub two recordings side by side to see how Linear and Midpoint timing affect the same flower and butterfly.

Choose **Learn more** on the welcome screen to try Conway’s rules. Change any of the nine cells on the left to see the next generation on the right. The orange outline marks the cell whose neighbors you’re counting. Select **Birth**, **Survival**, **Underpopulation** or **Overpopulation** for an example. You can also open the lesson from **About** or **How it works**. It leaves the main simulation untouched.

Choose **Begin** to open a single large blank canvas at tick zero. Under **Draw on**, tap or click a color. The white outline marks your selection and the shared canvas header shows the color name. Mint (A), violet (B) and orange (C) are three independent layers. Each color has its own clock and **Pattern** menu. White cells belong to multiple colors. **Erase** removes only the selected color at a shared position.

**View 1** shows all three colors together. **View 3** separates them into three editable canvases. Both show the same simulation. Switching views while it runs preserves every cell, pending birth, clock and link.

**Scrolling on mobile** — After pressing **Play**, swipe up or down over any canvas to scroll. In **View 3**, you can also tap A, B or C to jump to a layer. **Pause** holds the frame for inspection and keeps drawing locked. Tap **Stop** to return to tick zero and edit your starting cells again.

**Loop** and **Overlap** start enabled. Give each color a pattern for all three to interact in this mode. An empty layer stays empty under Overlap. **Birth transfer** allows new births to populate an empty layer.

## Layered, interconnected realities

If you could see only your own world, how would you know another had touched it?

Scott Zastrow extended Conway’s idea to three agents. Each agent is a grid with its own pattern, update schedule and history. Within a grid, each cell responds to its own immediate surroundings. Across grids, a signal can change a cell at the same coordinates in a linked agent. The shared tick, connection paths and interaction rule form the **master layer**. A change can cross from A to B, reach C and eventually affect A again.

[Open the interactive introduction](https://scottzastrow.github.io/GameOfLife/#about) and select **Three agents**. Expand **Try a single moment of contact**. Two copies of plane B start with identical four-cell blocks. Only one receives a single signal from A. By tick five, one block remains intact and the other has disappeared. The demonstration uses the simulation engine without changing your own layout.

## Run locally

Open `index.html` in a modern browser. The HTML, CSS and JavaScript use relative paths. There are no dependencies, external requests, accounts or build steps. The experiment runs in memory. Named objects and the welcome preference use browser storage. Choose **About** for the credits and interactive demonstration.

## Image tabs

[Import image](https://scottzastrow.github.io/GameOfLife/#import) opens the preview. Pick a file, preset or saved MVO object. **Open in new tab** creates a separate image inside Life Planes. The new document starts at tick zero with a copy of the current rule settings. Check **Add to current tab** to combine images instead. During Morph, imports always open separately.

- Click the selected tab name, use the pencil on any tab, or press **F2** with a tab focused. **Enter** or clicking away accepts a name. **Esc** cancels. Blank names keep the current name. Duplicate names get a number. Morph labels update immediately. **Save object** suggests your new name and leaves any previously saved object intact.
- **+** opens a blank tab. Switch by name or with the left and right arrow keys on a tab. Each image keeps its own layers, view, clock settings, playback position and undo history. Background images pause. A suspended morph reopens at the same point.
- Close an image with **×**. The curved arrow beside **+** reopens the most recently closed tab. Tabs last for this page session. Use **Save object** before reloading to keep a completed MVO drawing.
- In **View 1**, choose a color to edit or morph. In **View 3**, use the Edit and Morph controls above each plane. The main **Morph** button starts with all layers. **Apply to** selects a single color or all three.
- Open images appear as **Tab · name** in both Morph menus, including incomplete drawings with empty color planes. Each endpoint uses the tab’s current cells. Both evolve with the active tab’s rules. A single-color preview shows the selected channel against the other two unchanged channels. **Apply layer** copies only that channel into the active image at tick zero. **Undo** restores the prior state.

## Two MVO histories

[Watch Flower → Butterfly](https://scottzastrow.github.io/GameOfLife/#mvo) plays a repeating example. With reduced motion enabled, press **Play morph** to start. [Open Morph paused](https://scottzastrow.github.io/GameOfLife/#morph) to select two objects. The eight built-in choices are Flower, Butterfly, Tree, Human, DNA helix, Snowflake, Spiral galaxy and Gopher.

Each object is a complete set of mint, violet and orange planes (MVO). Both start at tick zero and evolve under the same Life engine as the drawing canvas. Morph uses the current clocks, coupling, interaction rule and grid boundaries. The default is a mint → violet → orange → mint loop with overlap and clocks of 1, 2 and 3 ticks.

1. **Timing** defaults to **Midpoint**. Switch to **Linear** at the same slider position to compare the original motion. **Ticks** chooses how long each object evolves. **Duration** controls how quickly you watch the recordings. The default is 100 ticks in 10 seconds.
2. Press **Play morph**. The first recording runs forward. The second runs backward from its last recorded tick. **Pause** holds the current frame. **Stop** returns to the first image at 0% and keeps your choices. **Repeat** plays back and forth with a brief pause at each end. The swap button reverses the pair.
3. Scrub the timeline or press **Halfway**. Switch between **View 1** and **View 3** at any time to inspect the same cells.
4. **Use as start** copies the union of all contributing cells into the three editable layers at full strength and tick zero. **Undo** restores the previous drawing. **Exit morph** leaves your drawing untouched and resumes Life if it was running.

At timeline fraction `t`, the first image contributes weight `1 − t` and the second contributes `t`. **Halfway** always gives each image half the brightness. Cells remain at their recorded grid coordinates.

- **Midpoint** plays the outgoing history at a steady rate. The incoming recording runs backward faster at first. At halfway it reaches tick 1, where most presets are already recognizable. During the second half, the incoming image gradually blends its first tick into its original state. The outgoing image continues evolving. The readout shows **Tick 1→0** during that final blend. Repeat applies the same timing to whichever image is arriving.
- For elapsed fraction `u` of either trip and `N` recorded ticks, the incoming tick in the first half is `1 + round((N − 1) × (1 − 2u)^1.5)`. In the second half the original takes a fraction `2u − 1` of the incoming image's share. Blending affects brightness only. **Use as start** includes every contributing site at full strength.
- **Linear** plays both recordings at a steady rate in opposite directions. Their ticks add to the selected length. At 25% of a 100-tick run you see 75% of the first object's tick 25 plus 25% of the second object's tick 75.

Both timing options read the same Life recordings. They never assign destinations to pixels. An image can lose its outline early or even die out under the chosen rules, so the visual result depends on the artwork.

**Link objects** is an optional extension, off by default. It records an independent reference history for each object, then evolves both again. At tick `k` of the second pass a cell can count a live cell of the same color and position at tick `N − k` of the opposite reference as one additional neighbor. For `u = k/N`, the fraction of eligible sites follows `4u(1 − u)`. A fixed spatial threshold gives repeatable whole-neighbor counts. All sites qualify at halfway. Both sides use the original recordings as references, so computation order never changes the result. A change in survival can persist after the link weakens.

For a comparison, select Flower and Butterfly with the default clocks, 100 ticks and **Link objects** off. Choose **Halfway**. Both timings show the flower at tick 50. **Midpoint** shows the butterfly at tick 1, with 147 of its 165 original cells still at the same site and color. **Linear** shows the butterfly at tick 50, with 36 matching cells. The corresponding merged mint, violet and orange counts are 96, 103 and 100 for Midpoint and 47, 155 and 102 for Linear.

## Make an MVO object

Draw on all three colors and choose **Save object** in the editing toolbar. Alternatively open **Import image**, choose a file or a preset and select **Save object** in the preview. A single image or three separate layers can supply the cells. You can also add the image to the canvas, draw missing colors and save the result.

- Give the object a unique name. Use at least one live cell per color within a 128 × 128 area. Coordinates shared by two or three colors keep all their separate memberships.
- Named objects are stored locally in the current browser and site. Reloading or resetting preserves them. Clearing site data removes them. **Import image → My objects** lets you preview, place or delete them.
- Save two objects in succession to preselect them in Morph. Both menus also include all saved objects. On the 13 × 13 grid, choose objects whose coordinates fit from −6 to 6 on both axes. Switch to the unbounded grid for larger objects.
- When authoring in a pixel editor, use a transparent background and the three palette values below. PNG preserves the colors exactly.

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
- **Open in new tab** is the default. With **Add to current tab** checked, **Add to canvas** adds the preview to the existing drawing and starts at tick zero. **Undo** restores the previous state.

## Compare starting shapes

Open **Pattern** at the lower right of the canvas. Each tile shows one starting pattern in the chosen color. Use **Preview** or drag the slider to compare 16 generations on the current grid. The comparison shows each pattern alone. During regular playback, clocks and links can change the outcome.

Choose any tile to place its starting cells, even if the preview has advanced. Random uses the same scatter that you just previewed. Only the selected color changes. **Clear** in the picker empties that color. **Undo** restores the previous drawing.

Try **Fleet** for horizontal travel, **Wave** for alternating rows and columns, **Collision** for two gliders that meet and disappear, or **Acorn** for a small seed that grows. The original patterns remain available. The 13 × 13 wrap uses a smaller Fleet and Wave.

Selecting a pattern or stopping playback keeps the current zoom. **100%** shows 33 cells along the short side on the unbounded grid. The zoom buttons and keyboard shortcuts change scale by a factor of 1.1. The wheel follows scroll distance around the pointer. Click the percentage to recenter at the origin and return to 100%. **F** fits all three layers, including cells offscreen.

## Starting over

- **Reset** or **R** stops playback, clears all patterns and edits, and restores the shared canvas, three empty layers, default clocks, links and speed at tick zero.
- **Stop** keeps your starting pattern and settings and returns to tick zero. Use it to replay an experiment.
- **Don’t show again** skips the welcome on future visits and resets in this browser. To bring it back, select **How it works → Show welcome on startup and Reset**. If browser storage is unavailable, the preference lasts for the current visit.

## First experiment

1. Choose mint and select **Blinker** from the **Pattern** menu. Repeat in violet and orange. You should see three white cells in a row on the shared canvas. Choose **View 3** to see each color separately.
2. Press **Step** three times. A, B and C now have 4, 3 and 5 live cells.
3. Press **Stop** and click the rightmost cell on C to remove it.
4. Step three times again. A changes on the first tick and B on the second. By the third tick, all three outcomes differ from the first run. The counts are now 3, 2 and 2.

## Compare linked and isolated planes

1. Choose **Examples** and then **Overlap test · 3, 4, 4**.
2. Press **Step** once. Plane A now has five live cells. Two of its outcomes changed because of plane C.
3. Switch to **Isolated**. At the same tick, A has just three live cells.
4. Return to **Loop**. In **View 1**, choose orange (C) and drag with **Move plane** to shift its cells. This edit starts a new experiment.
5. Use **Undo** to reverse an edit. Use **Stop** to return to your starting layout. Use **Fit all planes** to locate offscreen cells.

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

**Play** keeps the tick counter advancing even on a blank grid, after extinction or when a pattern stops changing. The **∞** indicator means there is no final tick. The simulation never restarts or adds cells on its own to keep things moving. **Pause** stops the clock. Changing the simulation rules or opening help also pauses playback. On wide screens without touch input, editing during playback still pauses the clock and makes the current frame the new starting point.

The speed setting is a target. Large generations are computed in batches so the browser can process input between batches. The previous generation stays visible until the next one is complete. Background tabs can be suspended by the browser, and an unbounded growing pattern can eventually exhaust device memory.

The timeline starts with a 60-tick window and extends automatically. Its rolling history keeps up to 320 prior ticks with a budget of about 370,000 live cells, queued cells and change markers. It always retains the most recent two frames once available. Only history is trimmed. **Stop** still restores the starting pattern.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Controls, plane template and instructions |
| `css/styles.css` | Layout, theme and mobile controls |
| `js/life.js` | Sparse grids, independent clocks and connection rules |
| `js/timeline.js` | Continuous playback, incremental updates and rolling history |
| `js/patterns.js` | Presets and repeatable examples |
| `js/pattern-picker.js` | Single-layer gallery and isolated previews |
| `js/viewport.js` | Canvas scale, fitting and wheel limits |
| `js/pixel-art.js` | Eight original three-color patterns and palette |
| `js/documents.js` | Image tabs, thumbnails and Morph inputs |
| `js/objects.js` | MVO validation, named local objects and thumbnails |
| `js/histories.js` | Life recordings, optional cross-object influence and blending |
| `js/morph.js` | Object selection, playback controls and frame selection |
| `js/image-import.js` | Local image sampling, color separation and preview |
| `js/about.js` | Interactive About lessons on the Life equation, linked agents and morph timing |
| `js/editor-input.js` | Touch selection and drawing gesture completion |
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
