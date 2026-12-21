# Tron layout for Herdr

![Screenshot of the Tron theme for the Herdr AI agent management application. The elements of the design, including a large central terminal, a "game grid", and a control panel, are shown. The overall effect is to recreate a prop from the film, and the look of a CRT display](preview.png)

A layout for the Herdr app in the style of the 1982 film Tron. It specifically attempts to emulate the look of Dillinger's MCP terminal built into his desk. Research was based on the scene from 8:46 to 10:10 in the movie.

- Terminal fonts come from common Signetics character generators of the 1970s. There is little to no documentation as to how Dillinger's desk was built, but it seems likely it either used something like an Apple II, or utilized the CM2140 directly in a derivative of [the TV Typewriter](https://en.wikipedia.org/wiki/TV_Typewriter); this is based on an in-depth analysis of the characters.
    - The terminal font is based on the Signetics CM2140 character generator, which provided upper-case letters and some symbols
    - The mixed font adds the lower-case letters from the Signetics CM3021
    - Both fonts use the complete set of symbols from both chips
    - For an unknown reason the `G` glyph in the film does not match the CM2140 set; these fonts follow the film for this letter
    - Similarly, the film featured `O` glyphs instead of `0` ("900 to 1200 times better..."), but these fonts use `0`
- Each coding agent is represented by a lightcycle on the game grid at top-right. Each agent gets a name (Tron, Clu, Ram, ...) and a color.
- The bottom-right panel is a replica of the control panel in Dillinger's desk.
- The panels on the right have blue outlines to match the control panel; the terminal itself has none.

The layout is a set of files. It does not change the Herdr app.

## Requirements

- The Herdr app. This package was made with the version in the `VERSION` file. An older version can fail to load the layout.
- Bash, to run the install script. The Bash that comes with macOS is sufficient.

## Install

1. Start Herdr one time, so that its configuration folder exists (`~/.config/herdr-app`).
2. In a terminal, go to this folder and run:

   ```sh
   ./install.sh
   ```

3. Show the layout:

   ```sh
   herdr-app do layout.switch --name tron
   ```

   You can also press `ctrl-shift-l` in Herdr until the layout shows.

4. If the text shows in the wrong font, restart Herdr one time: `herdr-app do app.restart`.

The script copies files only. It does not change your settings, your keys or your other layouts. If a Tron file is already installed, the script stops and tells you. To install a new version, run `./install.sh --replace`: the script moves the installed files to a backup folder and then installs.

If your Herdr configuration is in a different folder, set `HERDR_APP_HOME` before you run the script.

## Use

| What you see | What it means |
|---|---|
| A cycle that drives and leaves a wall | The agent is working. |
| A cycle that is stopped and flashes | The agent waits for you. |
| A cycle that is stopped, with no wall | The agent finished while you looked at something else. |
| A dimmed cycle in the pit lane (the black band) | The agent is idle. |

- Click a cycle or its name to go to that agent.
- The tiles at the bottom right are, from left to right: settings, new tab, split pane right, command palette, new space. The red tile sends Escape to the terminal that has the focus; this interrupts a coding agent.
- Double-click a tab to give it a name. Right-click a tab or a space for its menu.
- To go back to the default layout, press `ctrl-shift-l`, or run `herdr-app do layout.switch --name main`.

## Options

Open Settings > Look. The Tron card has three options:

- **Lightcycle size**: Small, Medium or Large.
- **Terminal text**: Capitals or Mixed case, each with or without a glow around the letters. The default is Capitals with glow. The glow is made for Herdr on Linux. On macOS and Windows, use an option without glow.
- **Terminal glow**: Off, Low, Medium or High. The brightness of the glow behind the terminal text.

## Things to know

- The terminal text is blue on black, in capitals. This is the look of the film, and its contrast is lower than that of a usual terminal theme. If you cannot read it easily, use a different layout.
- With the Capitals options, lowercase and uppercase letters look the same in the terminal. Be careful with text where the case is important, such as passwords and file names. The Mixed case options show both.
- The terminal font size is 20. At this size, each square of the 5 x 7 letter grid is 2 x 2 pixels, so the letters are sharp. Other sizes give uneven letters.
- The layout looks best without the terminal scroll bar. To hide it, add `"pane_scrollbars": false` to `~/.config/herdr-app/settings.json`. This setting applies to all layouts, so the install script does not set it. To show the scroll bar again, remove the line.
- Menus, dialogs, the command palette and Settings keep the usual Herdr shapes, in the Tron colors.

## Remove

Switch to a different layout, then delete these items from `~/.config/herdr-app`:

- `layouts/tron.json` and `layouts/tron.svg`
- `themes/tron.json`
- `mods/tron-grid`, `mods/tron-spaces`, `mods/tron-tabs`, `mods/tron-pane`, `mods/tron-toast`

## Fonts, licences, and credits

The fonts are in `mods/tron-grid/fonts`, with their licence texts.

- Grid Display is a fixed-weight copy of Orbitron (SIL Open Font License 1.1).
- Grid Matrix Solid is a 5 x 7 pixel font made for this layout, with the letter shapes of the Signetics character ROMs of the late 1970s. Grid Matrix Solid has capitals only. Grid Matrix Mixed Solid also has lowercase letters. The Glow families are the same fonts with a glow in color layers (COLRv1). Some glyph shapes that are not ASCII come from JetBrains Mono (SIL Open Font License 1.1).
- Design elements, ENCOM logo, and agent names are based on Tron, © 1982 Walt Disney Productions. Tron and related marks are trademarks of Disney.
- Lightcycle sprites and the control panel elements, including logo, were generated by Google's Nano Banana 3.

This layout is a fan project; it is not connected with the owners of the film. This project is freely available without compensation.
