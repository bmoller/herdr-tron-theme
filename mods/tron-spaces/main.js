// Spaces for the Tron layout, in two parts chosen by props:
//   { "part": "head" }  the control panel from Dillinger's desk (a window-drag block)
//   no props            the list of spaces
//
// The control panel is a double rounded outline that holds six tiles and the
// ENCOM badge. The tiles are buttons; the red tile interrupts the agent. The
// positions and sizes come from the person's reference picture of the film's
// panel (see PANEL below). When the layout starts, the panel lights up: the
// tiles from left to right, the red tile, the outline, then the badge.
//
// A space row shows the space's number, name, branch and machine, and a mark
// when an agent in it needs the person. Click: show the space. Right-click: its menu.

import { View, div, svg, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { spaces, props, run, openOverlay, theme, checking, layout } from "herdr";

// A static weight-600 copy of Orbitron, in mods/tron-grid/fonts.
// font-tools/make_display.py makes other weights from Orbitron[wght].ttf.
const DISPLAY_FONT = "Grid Display SemiBold";
// The ENCOM badge: a picture traced from the logo in the reference picture.
// The right leg of the M continues into the outline and goes around the word;
// a font cannot do this. The generator is badge-tools/make_badge.py in the
// layout's repository.
const BADGE = "mods/tron-spaces/encom.svg";
const OUTLINE = "#1f77c4";      // the film's outline blue
const TILE_YELLOW = "#fdda53";  // sampled from the film's keyboard
const TILE_ORANGE = "#f07a30";
const TILE_RED = "#e82116";     // from the reference picture
const TILE_INK = "#2a1400";     // icon color on a tile
const STEP = 320;               // ms between parts in the power-on sequence
const FADE = 380;               // ms for one part to light up

// The panel's parts, measured in the reference picture. The unit is one pixel
// of that picture; the origin is the top left corner of the area inside the
// inner outline, which is PANEL.w x PANEL.h. The mod scales these values to
// the area that it has, so the proportions stay the same.
const PANEL = { w: 1973, h: 956, radius: 40 };
const LOGO = { x: 956, y: 706, w: 912, h: 189 };

// The tiles, left to right, then the red tile below the first. A tile with no
// `action` is not a button. `iconY` is the y of the icon's centre, if it is
// not the tile's centre: the icon of the tall tile is in line with the icons
// of the four square tiles, not in the middle of its tile.
const ICON = 14;                // px
const ICON_ROW = 334 + 311 / 2; // the centre of the square tiles
const TILES = [
  { id: "settings", x: 107, y: 186, w: 290, h: 459, iconY: ICON_ROW, color: TILE_YELLOW, icon: "settings", tip: "Settings", action: () => run("app.settings") },
  { id: "tab", x: 467, y: 334, w: 311, h: 311, color: TILE_ORANGE, icon: "plus", tip: "New tab", action: () => run("tab.new") },
  { id: "split", x: 832, y: 334, w: 311, h: 311, color: TILE_ORANGE, icon: "panel-right", tip: "Split pane right", action: () => run("pane.split", { direction: "right" }) },
  { id: "palette", x: 1196, y: 334, w: 311, h: 311, color: TILE_ORANGE, icon: "search", tip: "Command palette", action: () => run("app.palette") },
  { id: "space", x: 1561, y: 334, w: 311, h: 311, color: TILE_YELLOW, icon: "folder-plus", tip: "New space", action: () => run("space.new") },
  // Escape stops the work of a coding agent. The key goes to the focused terminal.
  { id: "stop", x: 107, y: 696, w: 290, h: 169, color: TILE_RED, icon: "mods/tron-spaces/stop.svg", tip: "Interrupt the agent (Escape)", action: () => run("terminal.send_key", { keys: "escape" }) },
];

// Space that the block and the outline take around the inner area (px):
// the block's padding (top 4, right 8, bottom 8) and 9 on each side for the outline.
const FRAME_W = 8 + 18;
const FRAME_H = 4 + 8 + 18;
// Sizes from layouts/tron.json, used if layout() does not give them.
const SIDEBAR_W = 260;
const HEAD_H = 143;

function find(node, id) {
  if (!node || typeof node !== "object") return null;
  if (node.id === id) return node;
  for (const child of node.children ?? []) {
    const hit = find(child, id);
    if (hit) return hit;
  }
  return null;
}

/** Two concentric rounded lines around `content`, as on the film's desk. */
function outlined(content, opacity = 1, fade = null) {
  const ring = (inset, radius) => {
    const el = div().absolute().top(inset).left(inset).right(inset).bottom(inset)
      .rounded(radius).border(2).border_color(OUTLINE).opacity(opacity);
    return fade ? el.id(`ring-${inset}`).transition("opacity", fade) : el;
  };
  return div().relative().size_full().min_h(0)
    .child(ring(0, 12))
    .child(ring(7, 5))
    .child(div().relative().size_full().min_h(0).p(9).child(content));
}

export default class TronSpaces extends View {
  init(_props, cx) {
    // The panel starts dark. One change of `lit` starts the power-on sequence;
    // the delays on the native transitions put the parts in order.
    this.lit = checking();
    if (props()?.part !== "head" || checking()) return;
    cx.timer.after(200, (cx) => { this.lit = true; cx.notify(); });
  }

  head(t) {
    const lit = this.lit;
    const stop = (_e, cx) => cx.stop_propagation();

    // Scale the reference picture to the area inside the inner outline, and
    // put it in the middle of that area. Each edge goes to a whole pixel.
    const root = layout();
    const areaW = (find(root, "sidebar")?.size?.px ?? SIDEBAR_W) - FRAME_W;
    const areaH = (find(root, "sidebar-top")?.size?.px ?? HEAD_H) - FRAME_H;
    const k = Math.max(0, Math.min(areaW / PANEL.w, areaH / PANEL.h));
    const ox = (areaW - PANEL.w * k) / 2, oy = (areaH - PANEL.h * k) / 2;
    const top = (r) => Math.round(oy + r.y * k);
    const place = (el, r) => {
      const x0 = Math.round(ox + r.x * k), x1 = Math.round(ox + (r.x + r.w) * k);
      const y0 = top(r), y1 = Math.round(oy + (r.y + r.h) * k);
      return el.absolute().left(x0).top(y0).w(x1 - x0).h(y1 - y0);
    };

    // The icon's top edge is set from the panel's origin, not from its own
    // tile, so the icons of tiles with the same `iconY` are on one line.
    const tile = (spec, i) => {
      const el = place(div().id(`tron-tile-${spec.id}`), spec)
        .flex().items_start().justify_center().rounded(Math.round(PANEL.radius * k)).bg(spec.color)
        .opacity(lit ? 1 : 0).transition("opacity", { duration: FADE, delay: i * STEP })
        .tooltip(spec.tip)
        .on_mouse_down("left", stop);
      if (!spec.action) return el;
      const centre = oy + (spec.iconY ?? spec.y + spec.h / 2) * k;
      return el.cursor_pointer()
        .pt(Math.max(0, Math.round(centre - ICON / 2) - top(spec)))
        .hover((s) => s.bg("#ffffff"))
        .on_click(() => spec.action())
        .child(svg(spec.icon.includes("/") ? spec.icon : `mods/workspace-chrome/${spec.icon}.svg`).size(ICON).flex_none().text_color(TILE_INK));
    };

    const badge = place(div().id("tron-badge"), LOGO)
      .opacity(lit ? 1 : 0).transition("opacity", { duration: FADE, delay: STEP * (TILES.length + 1) })
      .child(image(BADGE).size_full());

    const content = div().relative().size_full()
      .children(TILES.map(tile))
      .child(badge);

    // No left padding: see the note at the end of tron-grid/main.js.
    return div().size_full().bg(t.chrome).pt(4).pr(8).pb(8)
      .child(outlined(content, lit ? 1 : 0, { duration: FADE, delay: STEP * TILES.length }));
  }

  row(t, s) {
    const tone = s.status === "blocked" ? t.blocked : s.status === "done" ? t.done : s.status === "working" ? t.working : null;
    const detail = [s.branch, s.machine ? `@${s.machine}` : null].filter(Boolean).join("  ");
    return h_flex().id(`tron-space-${s.id}`).h(28).flex_none().px(6).gap(8).items_center().rounded(5)
      // Selected: cyan outline on the "selected" fill, as on tabs and name chips.
      .border(2).border_color(s.active ? t.accent : t.chrome)
      .bg(s.active ? t.selected : t.chrome)
      .hover((st) => st.bg(t.hover))
      .on_click(() => run("space.select", { id: s.id }))
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: s.id } } });
      })
      .child(div().flex_none().w(18).text_size(10).font_family(DISPLAY_FONT).text_color(s.active ? t.accent : t.dim)
        .child(String(s.index).padStart(2, "0")))
      .child(div().flex_none().max_w(140).truncate().text_size(11).font_family(DISPLAY_FONT)
        .text_color(s.active ? t.foreground : t.muted).child((s.name || "~").toUpperCase()))
      .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.dim).child(detail.toUpperCase()))
      .when(Boolean(tone), (el) => el.child(div().size(6).flex_none().rounded(2).bg(tone)
        .when(s.status === "blocked", (m) => m.loop("opacity", { from: 0.2, to: 1, period: 600 }))));
  }

  render() {
    const t = theme();
    if (props()?.part === "head") return this.head(t);
    const list = spaces();
    // A ruled title, as on the game grid. The title is the outline blue; before
    // 2026-12-16 it was the theme accent. The person saw the blue and kept it.
    const content = v_flex().size_full().min_h(0)
      .child(h_flex().h(22).px(8).flex_none().items_center().justify_between()
        .text_size(10).font_family(DISPLAY_FONT)
        .child(div().text_color("#62b4f5").child("SPACES")) // a lighter step of the outline blue, as on the game grid
        .child(div().text_color(t.dim).child(String(list.length).padStart(2, "0"))))
      .child(div().h(1).flex_none().bg(OUTLINE))
      .child(v_flex().id("tron-space-list").flex_1().min_h(0).p(4).gap(2).overflow_y_scrollbar()
        .children(list.map((s) => this.row(t, s))));
    // No left padding: see the note at the end of tron-grid/main.js.
    return div().size_full().min_h(0).bg(t.chrome).pr(8).py(4).child(outlined(content));
  }
}
