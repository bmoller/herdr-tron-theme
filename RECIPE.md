# Tron

A Herdr layout in the style of Dillinger's MCP desk terminal in the film Tron (1982). The terminal fills most of the window and shows blue 5 x 7 pixel capitals on black, with a faint glow behind the text. A column on the right holds three panels with double blue outlines: a game grid where each coding agent is a lightcycle, a list of spaces, and a replica of the desk's control panel with yellow, orange and red tiles and the ENCOM logo. A tab bar of small outlined cells is at the top.

![Tron](preview.png)

## What you see

The window has no title bar (`"titlebar": "none"`). All chrome is pure black. The margins are 8 px at the window edges and 9 px between the terminal and the right column.

### Tab bar (top, full width, 40 px)

- The tabs of the shown space, from the left. A tab is a cell 26 px high, with a 2 px rounded line (radius 6). The line is `#1f77c4` (the outline blue), or the accent cyan `#18e0ff` on the active tab. The active tab has the `selected` fill `#0a3247`.
- In a cell, from the left: a color bar 4 x 12 px, the text `NN  NAME` (two-digit tab index, then the name in capitals, at most 190 px), a 6 px status square, and on the active tab a close icon (11 px).
- The name is the tab's own name if the person set one. Otherwise it is the roster name of the tab's agent (see Agent identities), the program name, or `Terminal`. A zoomed tab adds `[Z]`.
- The color bar is the agent's identity color. A tab with no agent has a cyan bar if active, `#0e4a66` if not.
- Right end: buttons 24 px high with a 2 px outline-blue line: `+` (new-tab menu), `FILES`, `CHANGES`, and on systems where Herdr draws the window buttons, `−`, `□`, `×`.
- The text is the display font Grid Display SemiBold, 10 px. Left padding is 10 px; on macOS it is 76 px, for the window buttons (`traffic_lights` `[12, 12]`).

### Terminal (left, all the remaining space)

- No outline and no padding around the terminal. Terminal padding is `[8, 12]`.
- Text: font Grid Matrix Solid Glow, size 20, line height 1.1. Color `#1c84df` on `#000000`. Cursor `#bfe2ff`, selection `#0b3a66`.
- Behind the text: a neutral radial glow picture (about `#151515` at the center for Medium), shown with `terminal_opacity` 0.3.
- Split panes have no frame. A 2 px line in `#1f77c4` divides them. Panes that are not selected have a veil of 0.15.
- Pane header (26 px, on every pane, also a single pane): a color bar 4 x 12 px, the name (roster name, pane name, program or title, in capitals, at most 220 px), the program name (only for an agent), the folder (`~` for the home folder) and branch, then the status word at the right. No background and no rule below it: the glow shows through. All text is Grid Display SemiBold 10 px in capitals; the status word is 9.5 px.
- Status words: `RUNNING` (working, cyan), `INPUT REQUIRED` (blocked, orange `#f07a30`), `END OF LINE` (done, yellow `#fdda53`), `STANDBY` (idle, `#5a9fbb`).

### Files and Changes panel (hidden until opened)

A column of 368 px (280 to 900) between the terminal and the right column. It is a stack of Herdr's shipped `files` and `changes` mods with `{ "bare": true }`. The `FILES` and `CHANGES` buttons in the tab bar open it.

### Right column (260 px; 192 to 480)

Each panel has two concentric rounded lines, 2 px, `#1f77c4`: the outer at the panel edge (radius 12), the inner 7 px in (radius 5). The content starts 9 px in. The panels have 8 px of padding on the right and none on the left.

1. **Game grid** (top, all the remaining height, at least 140 px).
   - Title row 22 px: `GAME GRID` in `#62b4f5` at the left. At the right: `NO PROGRAMS`, `STANDBY`, `N RUNNING`, or `N BLOCKED` (orange). Then a 1 px rule in `#1f77c4`.
   - The arena: a floor of `#041c33` with grid lines of 1 px `#1f77c4` every 14 px. The bottom 3 rows (42 px) are the pit lane: black, no grid, with a 1 px `#1f77c4` line above it.
   - Each agent is a lightcycle picture seen from the top, in its identity color. The Lightcycle size option sets its length: 22, 28 (default) or 34 px; widths 8, 10 and 12 px. A working cycle leaves a light wall 4 px wide in its color at 80% opacity, at most 44 squares long.
   - Below the arena: a 1 px rule, then a wrapping row of name chips. A chip is 20 px high: a 6 px square in the identity color and the name in capitals (10 px). The chip of the focused agent has a cyan 2 px line on `#0a3247`. An idle agent's name is `#5a9fbb`.
2. **Spaces** (190 px; 4 rows show, more rows scroll).
   - Title row: `SPACES` in `#62b4f5`, and the space count as two digits at the right. A 1 px rule.
   - A row is 28 px: the index as two digits (10 px), the name in capitals (11 px, at most 140 px; `~` if there is none), the branch and `@machine` in `#5a9fbb`, and a 6 px status square (working cyan, blocked orange, done yellow). The active space has a cyan 2 px line on `#0a3247`.
3. **Control panel** (bottom, 143 px). The panel from Dillinger's desk. Inside the inner line, the parts are placed from a reference picture of 1973 x 956 units, scaled to fit and centered. Positions are `x, y, w, h` in those units; the tile radius is 40 units.

   | Part | x, y, w, h | Color | Icon | Action |
   |---|---|---|---|---|
   | Tall tile | 107, 186, 290, 459 | `#fdda53` | settings | Settings |
   | Square tile | 467, 334, 311, 311 | `#f07a30` | plus | New tab |
   | Square tile | 832, 334, 311, 311 | `#f07a30` | panel-right | Split pane right |
   | Square tile | 1196, 334, 311, 311 | `#f07a30` | search | Command palette |
   | Square tile | 1561, 334, 311, 311 | `#fdda53` | folder-plus | New space |
   | Red tile | 107, 696, 290, 169 | `#e82116` | octagon with X | Send Escape |
   | ENCOM logo | 956, 706, 912, 189 | `#03a1fd` | picture | none |

   Icons are 14 px in `#2a1400`, all on one line (the center of the square tiles), so the tall tile's icon is below its middle. The logo is a traced picture: the right leg of the M goes on into an outline around the word.

### Notifications

A black-blue card (`#04121c`) with one 2 px rounded line in `#1f77c4` (radius 7, 3 px in). Left: a 4 x 12 px bar. Then the title in Grid Display SemiBold 11 px capitals, and the body in 11 px `#86cbe0`. For a notification about an agent, the title uses the roster name ("Claude Code finished" becomes "CLU FINISHED"), the bar has the identity color, and a 6 px square at the right has the status color at the time of the notification.

### Theme (`themes/tron.json`)

- Colors: canvas, chrome and surface `#000000`; popover `#04121c`; raised `#082334`; hover `#06202e`; selected `#0a3247`; border `#0e4a66`; input `#1a7fa6`; muted `#86cbe0`; dim `#5a9fbb`; accent and solid `#18e0ff` on `#01070d`; working `#18e0ff`; blocked `#f07a30`; done `#fdda53`; idle and unknown `#2c6b85`.
- ANSI 0 to 15: `#061a2e #ff3b30 #5fc4e6 #f07a30 #1f6fc0 #7fa8e6 #18c8f0 #9fd0f5 #082b4d #ff6a5c #9ae4ff #fdda53 #4a9be8 #a8c8f5 #6fe6ff #e4f3ff`. Green is a light blue and yellow is the film orange, on purpose: the terminal stays near-monochrome.

### Options (Settings > Look, Tron card)

- **Lightcycle size**: Small (22 px), Medium (28 px, default), Large (34 px).
- **Terminal text**: Capitals, Capitals with glow (default), Mixed case, Mixed case with glow. Sets the root `font` to Grid Matrix Solid, Grid Matrix Solid Glow, Grid Matrix Mixed Solid or Grid Matrix Mixed Solid Glow.
- **Terminal glow**: Off, Low, Medium (default), High. Sets the pane background to `chrome` or to `glow-low-1.png`, `glow-medium-1.png`, `glow-high-1.png` with `"fit": "cover"`.

### Agent identities

Each agent gets a roster name and a color, in slot order: Tron `#4fc3ff`, Clu `#fdda53`, Ram `#59f0a0`, Flynn `#f07a30`, Yori `#c78bff`, Dumont `#e8fbff`, Crom `#ff4d5e`, Bit `#2fe0d0`, Alan `#ff6fd0`, Lora `#b8f03a`, Gibbs `#6f7dff`, Sark `#ffb38a`. A new agent takes the lowest free slot. The slot stays with the terminal address, so a name does not change while the agent lives. The grid, tabs, pane headers and notifications all use the same identity.

## How it behaves

| Status | Game grid | Name chip | Tab square (space square) | Pane header |
|---|---|---|---|---|
| working | The cycle drives one square in 225 ms, turns at random at right angles (16% each square) and leaves its wall. | Normal | Cyan, pulses (1400 ms); space square steady | `RUNNING` |
| blocked | The cycle stops and flashes (opacity 0.25 to 1, 600 ms). Its wall stays, dimmer. | Square flashes | Orange, flashes (600 ms) | `INPUT REQUIRED`, flashes |
| done | The cycle stops. Its wall is removed. | Normal | Yellow, steady | `END OF LINE` |
| idle | The cycle is parked in its pit slot at once, nose north, at 45% opacity. | Dim text | None | `STANDBY` |

- A working cycle leaves the pit lane to the north. A cycle that cannot go ahead, left or right loses its wall and starts a new one. A cycle never enters a wall, another cycle or the pit lane while it drives.
- A cycle that is blocked or done when first seen goes to a random free square.
- Pit slots: column `(slot * 2 + 1) % columns`, in the middle row of the pit lane.
- Click a cycle or a name chip: focus the agent's pane (`pane.focus`), or peek its terminal if it has no pane (`terminal.peek`). Hover a cycle: a tooltip with name, status, time in the status, space and tab.
- The grid moves only while an agent works, and stops when the window is not visible.
- Tab bar: click selects a tab. Press on one tab and release on another moves it. Double-click renames. Right-click opens Herdr's `menu` popup for the tab. The mouse wheel goes to the previous or next tab. The close icon closes the active tab. `+` opens Herdr's `new-menu` popup (250 x 512). `FILES` and `CHANGES` show the panel with that page; a second click hides it. The active page's button has a cyan line. The tab bar is a window-drag area.
- Spaces: click selects the space. Right-click opens the `menu` popup for the space (200 x 260).
- Pane header: click focuses the pane. On hover, four buttons show at the right: split right, split down, zoom or unzoom, close.
- Control panel: each tile is a button with a tooltip; it turns white on hover. When the layout starts, the panel powers on: after 200 ms, the six tiles light up one by one (320 ms apart, 380 ms fade), then the outline, then the logo.
- Notifications: a click runs the notification's action and closes it. A "needs login" notification shows the `hc machine login NAME` command (in its own case) and a `COPY` button.

## Built from

Folder: `layouts/tron.json`, `layouts/tron.svg`, `themes/tron.json`, and the mods `tron-grid`, `tron-spaces`, `tron-tabs`, `tron-pane`, `tron-toast`. Each mod's `mod.json` has `"place": "none"`.

### Node tree

```
root  column  titlebar none, theme tron, toast tron-toast, ui_font Geist Mono,
      background chrome, font Grid Matrix Solid Glow, font_size 20,
      terminal_line_height 1.1, font_weight 400, font_weight_bold 900,
      terminal_padding [8, 12], terminal_opacity 0.3, options (above)
├─ tabs  block 40 px, window_drag            mod tron-tabs
└─ body  row, divider 1 px transparent, hover accent
   ├─ work  column
   │  ├─ work-body  row, padding [0, 8], gap 8
   │  │  ├─ main  block, background #1f77c4
   │  │  │        content { tab: active, pane: { gap 2, background glow picture,
   │  │  │                  veil 0.15, lone true,
   │  │  │                  header { mod tron-pane, height 26 } } }
   │  │  └─ panel  column 368 px (280..900), hidden
   │  │     └─ panel-body  stack, active files
   │  │        ├─ files    block  mod files   { bare: true }
   │  │        └─ changes  block  mod changes { bare: true }
   │  └─ work-bottom  row 8 px, empty
   └─ sidebar  column 260 px (192..480), divider as body
      ├─ grid         block, min 140          mod tron-grid
      ├─ spaces       block 190 px, min 80    mod tron-spaces
      └─ sidebar-top  block 143 px            mod tron-spaces { part: head }
```

### Mods

- `tron-grid`: the game grid. It calls `setAgentOrder` on each render with the agents in slot order, so `agent.next` follows the roster. Uses `agents`, `run`, `theme`, `settings` (zoom), `window` (visible), `checking`, `layoutOptions` (`cycle_size`). One `cx.timer.every(225)`.
- `tron-spaces`: with no props, the spaces list (`spaces`, `run`, `openOverlay`). With `{ "part": "head" }`, the control panel. It reads the `sidebar` and `sidebar-top` sizes from `layout()` to scale the panel.
- `tron-tabs`: the tab bar (`spaces`, `panes`, `run`, `openOverlay`, `window`, `layout`, `settings`, `shared("workspace.panels")`). It shows FILES and CHANGES only if the layout has a `panel` node and the shared list names them.
- `tron-pane`: the pane header (`panes`, `props`, `run`, `home`).
- `tron-toast`: the notifications (`props`, `closeOverlay`, `run`, `agents`, `panes`).
- `names.js`: the roster, colors and slot map. It keeps the map in shared state `tron.names` (terminal address to slot, at most 64 entries). The same file is in `tron-grid`, `tron-tabs`, `tron-pane` and `tron-toast`.

### Commands

`pane.focus`, `terminal.peek`, `app.settings`, `tab.new`, `pane.split`, `app.palette`, `space.new`, `terminal.send_key {keys: "escape"}`, `space.select`, `tab.select`, `tab.move`, `tab.rename`, `tab.close`, `tab.prev`, `tab.next`, `layout.show`, `layout.hide`, `layout.select`, `pane.zoom`, `pane.close`, `window.minimize`, `window.maximize`, `window.close`.

### Shipped parts it uses

The `menu`, `new-menu`, `files` and `changes` mods; icons from `mods/workspace-chrome/` (settings, plus, panel-right, search, folder-plus) and `mods/pane/` (close, split-right, split-down, zoom, unzoom); the Geist Mono UI font.

### Programs

None. No mod uses `exec`, `hc`, the network, or files outside its own folder.

### Art

- `mods/tron-grid/fonts/`: Grid Matrix Solid, Grid Matrix Mixed Solid, and their Glow families (Regular and Bold files have the same glyphs), and Grid Display SemiBold (a static weight-600 copy of Orbitron). Licence texts are next to them.
  - Grid Matrix Solid: 5 x 7 pixel capitals from the Signetics CM2140 character ROM (the Apple II chip), with the film's `G`. Lowercase letters use the capitals. Mixed adds the lowercase letters of the CM3021, with two rows below the baseline for `g j p q y`. Characters that are not ASCII come from JetBrains Mono, scaled to the grid. A line is 10 pixel rows: 1 empty, 7 for a capital, 2 below the baseline.
  - Glow families: COLRv1 color fonts with a bloom around each stroke (radius 300 units). The glyph alpha is corrected for Herdr 0.1.21 on Linux, which shows color glyph alpha squared.
- `mods/tron-grid/cycles/<22|28|34>/<slot>-<dir>.png`: 12 identity colors x 4 directions (0 east, 1 south, 2 west, 3 north) for each length. A top-down render of a lightcycle, recolored for each identity.
- `mods/tron-pane/glow-<low|medium|high>-1.png`: 1920 x 1200 radial glows with fine noise (dither). Low and High are 0.5 and 1.5 times Medium's brightness.
- `mods/tron-spaces/encom.svg` (the logo, `#03a1fd`) and `stop.svg` (octagon with an X, 24 x 24, `currentColor`).
- `layouts/tron.svg`: a 320 x 200 schematic for the Settings > Look card.

## Watch out

- A layout `choice` option takes 2 to 6 values. With more, Herdr does not load the layout and shows the default layout. Read the reason in `layout.error`.
- Use the font files from this folder. A fresh build cannot make them without the generators, and a common monospace font loses the look. Herdr does not load a font file again under the same name: after a change, run `app.restart`.
- Keep `font_size` 20. At that size one pixel of the 5 x 7 grid is 2 x 2 screen pixels. Other sizes give uneven letters.
- The glow fonts are made for Linux. On macOS and Windows, use Capitals or Mixed case without glow.
- Do not use an SVG gradient for the terminal glow: it shows brightness bands (the glow has only about 21 brightness steps). Use the dithered PNG files. With `terminal_opacity` 0.3, Herdr shows the picture at about half of its brightness. Herdr caches a background picture by file name: give a changed picture a new name.
- The divider between split panes is the `main` block's blue background, which shows only in the 2 px pane gap. For this to work: no `radius` on `main` or the panes, an opaque pane background, and no pane `border` or `focus` line. A focus line with no border moves the pane content by 2 px on each focus change. A tab with no pane would show as a solid blue area.
- Do not add outlines to the terminal. The right-column panels have outlines because the film's control panel has them; the film's terminal display has none.
- Keep the four copies of `names.js` the same.
- The cycle element id contains the cycle size and a count of returns to the pit lane. A new id makes a cycle jump to its new place, with no slide across the grid. The moving element is a square centered on the grid square, so its left and top change on one axis only. The picture inside it changes direction at once.
- The wall ends at the cycle's center. For one tick after a turn, the wall meets the cycle at its side. A wall that ends one square behind the cycle, and a cycle that turns about its rear, were tried and look worse.
- In `tron-spaces`, the frame constants (26 px across, 30 px down) must match the block padding and the outline insets, or the panel scales wrong.
- The right-column mods have no left padding. The cyan resize line on hover is thus against the panel outlines.
- ANSI color 8 is `#082b4d`. Claude Code (`dark-ansi` theme) draws its side-question bar on color 8; a lighter value makes that text unreadable.
- The terminal text contrast is low on purpose. Do not correct the text color.
- Limits: 12 names and colors; agent 13 and later get `Unit N` and reuse the colors and pictures. A wall is at most 44 squares. The spaces panel shows 4 rows.
- The Settings > Look card does not show the red tile and the logo of `tron.svg`. The cause is not known.
- Assumes Herdr 0.1.21 or later, with its shipped `menu`, `new-menu`, `files`, `changes`, `workspace-chrome` and `pane` mods.
- To hide the terminal scroll bar, the person sets `"pane_scrollbars": false` in `settings.json`. This is a global setting, not part of the layout.

## Done when

- `herdr-app check` passes for each of the five mods. `layout.switch {"name": "tron"}` shows the layout, and `layout.error` does not exist.
- Terminal text is blue 5 x 7 capitals on black, with a glow behind it.
- When the layout starts, the control panel tiles light up from left to right, then the red tile, the outline and the logo.
- Settings > Look shows the Tron card with three options. Each one changes the window at once.
- In a Claude Code tab, `! sleep 20` makes the agent work: its cycle leaves the pit lane, drives and leaves a wall; the header shows `RUNNING`; the title row shows `1 RUNNING`. After the command, the agent is done (wall gone, `END OF LINE`), then idle in the pit lane.
- When the agent asks for permission, its cycle and its tab square flash, the header shows `INPUT REQUIRED`, and the title row shows `1 BLOCKED` in orange.
- A second agent gets the next roster name and color, on its tab, its header, its chip and its cycle.
- A click on a cycle or a chip focuses that agent's pane.
- Each tile runs its command. The red tile stops a working Claude Code session.
- Split right: a 2 px blue line between the panes, and the pane that is not selected is dimmer.
- `FILES` and `CHANGES` open and close the side panel.
- A "Claude Code finished" notification shows the roster name, the identity color bar and the status square.
- A tab can be renamed by double-click, moved by drag, and changed with the mouse wheel.
