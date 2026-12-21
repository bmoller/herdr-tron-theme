// The game grid: every agent is a lightcycle on a top-down grid.
//
//   working  the cycle drives, turns at right angles and leaves a light wall
//   blocked  the cycle stops where it is and flashes; its wall stays
//   done     the cycle stops and its wall is gone
//   idle     the cycle is parked in the pit lane at the bottom, dimmed
//
// A cycle keeps one color (its identity, see names.js). Click a cycle or its
// name to go to that agent. The pit lane is a black band below the grid.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, run, theme, settings, window, setAgentOrder, checking, layoutOptions } from "herdr";
import { slots, identity, DISPLAY_FONT } from "./names.js";

const CELL = 14;        // px for one grid square
const WALL = 4;         // px, light wall thickness
// A cycle is a picture: mods/tron-grid/cycles/<length>/<slot>-<dir>.png, made by
// cycle-tools/gen.py. The layout option "cycle_size" selects the length.
const CYCLE_SIZES = { "22": [22, 8], "28": [28, 10], "34": [34, 12] }; // length, width in px
const CYCLE_DEFAULT = "28";
const CYCLE_COLORS = 12; // pictures exist for slots 0 to 11
// ms for one square of travel. It was 450 until 2026-12-16. The person chose a
// higher speed: a fast cycle makes the turn less easy to see (see runs()).
// 300 (1.5 times) and 225 (2 times) were tried; the person chose 225.
const TICK = 225;
const TRAIL_MAX = 44;   // squares of wall behind a cycle
const TURN_CHANCE = 0.16;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // east, south, west, north
const NORTH = 3;
const PIT = 3;         // rows of the pit lane: 42 px holds the longest cycle with a margin
// The arena has its own colors: bright lines on a blue floor, as in the film.
const GRID_FLOOR = "#041c33";
const OUTLINE = "#1f77c4"; // the film's outline blue, around the panel
// One blue for outlines, grid lines, titles and rules; cyan (theme accent) is
// for "selected or active" only. Before 2026-12-16 the grid lines were
// "#2389b8" and the titles and pit lane line were the theme accent. The person
// saw the blue and chose to keep it.
const GRID_LINE = OUTLINE;
const TITLE = "#62b4f5"; // a lighter step of the outline blue, so small titles are readable

const key = (x, y) => `${x},${y}`;

function elapsed(since) {
  if (!since) return "";
  const s = Math.max(0, Math.floor((Date.now() - since) / 1000));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}

export default class TronGrid extends View {
  init(_props, cx) {
    this.dims = null;   // { cols, rows, ox, oy }
    this.bikes = {};    // address -> { x, y, dir, trail, run, parked, parks, status }
    // A check loads the mod once and stops: no timer is necessary there.
    if (checking()) return;
    cx.timer.every(TICK, (cx) => this.tick(cx));
  }

  resize(size, cx) {
    const zoom = settings()?.zoom || 1;
    const width = size.width / zoom, height = size.height / zoom;
    const cols = Math.max(4, Math.floor((width - 2) / CELL));
    const rows = Math.max(PIT + 2, Math.floor((height - 2) / CELL));
    const old = this.dims;
    if (!old || old.cols !== cols || old.rows !== rows) this.bikes = {};
    this.dims = { cols, rows, ox: Math.floor((width - cols * CELL) / 2), oy: Math.floor((height - rows * CELL) / 2) };
    cx.notify();
  }

  // Squares that a cycle cannot enter: light walls and cycles on the field.
  occupied() {
    const occ = new Set();
    for (const b of Object.values(this.bikes)) {
      if (b.parked) continue;
      occ.add(key(b.x, b.y));
      for (const p of b.trail) occ.add(key(p.x, p.y));
    }
    return occ;
  }

  // Makes the cycles agree with the agents' statuses. Changes only this.bikes.
  sync(list, map) {
    if (!this.dims) return;
    const { cols, rows } = this.dims;
    const live = new Set(list.map((a) => a.address));
    for (const address of Object.keys(this.bikes)) {
      if (!live.has(address)) delete this.bikes[address];
    }
    for (const a of list) {
      const slot = map[a.address] ?? 0;
      const pit = (slot * 2 + 1) % cols;
      let b = this.bikes[a.address];
      if (!b) b = this.bikes[a.address] = { x: pit, y: rows - 2, dir: NORTH, trail: [], run: 0, parked: true, parks: 0, status: null };
      const onField = a.status === "working" || a.status === "blocked" || a.status === "done";
      if (!onField) {
        if (!b.parked) b.parks++; // a new element id: the cycle is in the pit lane at once (see render)
        b.parked = true;
        b.trail = [];
        b.x = pit; b.y = rows - 2; b.dir = NORTH; // the middle row of the pit lane
      } else if (b.parked) {
        b.parked = false;
        b.run += 2;
        if (a.status === "working") {
          // Leaves the pit lane to the north on the next tick.
          b.x = pit; b.y = rows - PIT; b.dir = NORTH;
          b.trail = [{ x: b.x, y: b.y, r: b.run }];
        } else {
          // Already stopped when first seen: put it on a free square.
          const occ = this.occupied();
          let x = pit, y = rows - PIT - 1;
          for (let n = 0; n < 40; n++) {
            const tx = Math.floor(Math.random() * cols), ty = Math.floor(Math.random() * (rows - PIT));
            if (!occ.has(key(tx, ty))) { x = tx; y = ty; break; }
          }
          b.x = x; b.y = y; b.trail = [];
        }
      } else if (a.status === "done" && b.status !== "done") {
        b.trail = [];
      } else if (a.status === "working" && !b.trail.length) {
        b.run += 2;
        b.trail = [{ x: b.x, y: b.y, r: b.run }];
      }
      b.status = a.status;
    }
  }

  // One square of travel for one working cycle.
  step(b, occ) {
    const { cols, rows } = this.dims;
    const free = (d) => {
      const x = b.x + DIRS[d][0], y = b.y + DIRS[d][1];
      return x >= 0 && x < cols && y >= 0 && y < rows - PIT && !occ.has(key(x, y));
    };
    const open = [b.dir, (b.dir + 1) % 4, (b.dir + 3) % 4].filter(free);
    if (!open.length) {
      // Boxed in: the wall derezzes and the cycle starts a new one.
      for (const p of b.trail) occ.delete(key(p.x, p.y));
      b.run += 2;
      b.trail = [{ x: b.x, y: b.y, r: b.run }];
      occ.add(key(b.x, b.y));
      return;
    }
    const ahead = open.includes(b.dir) && Math.random() > TURN_CHANCE;
    const dir = ahead ? b.dir : open[Math.floor(Math.random() * open.length)];
    if (dir !== b.dir) { b.dir = dir; b.run++; }
    b.x += DIRS[dir][0];
    b.y += DIRS[dir][1];
    b.trail.push({ x: b.x, y: b.y, r: b.run });
    occ.add(key(b.x, b.y));
    while (b.trail.length > TRAIL_MAX) {
      const p = b.trail.shift();
      if (!b.trail.some((q) => q.x === p.x && q.y === p.y)) occ.delete(key(p.x, p.y));
    }
  }

  tick(cx) {
    if (!this.dims || window()?.visible === false) return;
    const list = agents();
    if (!list.some((a) => a.status === "working")) return;
    const occ = this.occupied();
    let moved = false;
    for (const a of list) {
      const b = this.bikes[a.address];
      if (!b || b.parked || a.status !== "working") continue;
      this.step(b, occ);
      moved = true;
    }
    if (moved) cx.notify();
  }

  // The light wall as straight runs. Each run keeps its id while it grows and
  // shrinks, so the native transitions can follow it. The last entry is a
  // zero-length run under the cycle: it becomes the next run after a turn.
  //
  // The wall ends at the cycle's centre, and the picture turns about its centre.
  // For one tick after a turn, the wall thus meets the cycle at its side and not
  // at its rear. Two other models were tried on 2026-12-16 and rejected:
  //   - A wall that ends one square behind the cycle: it was separate from the
  //     cycle for one tick after each turn.
  //   - A cycle that turns about its rear: the turn did not look natural, and
  //     the nose crossed a wall for a moment before a turn.
  // The person chose to keep this model and to make the cycles faster (TICK),
  // so that the turn is less easy to see.
  runs(b) {
    const out = [];
    let prev = null, i = 0;
    while (i < b.trail.length) {
      const r = b.trail[i].r;
      let j = i;
      while (j + 1 < b.trail.length && b.trail[j + 1].r === r) j++;
      out.push({ r, from: prev ?? b.trail[i], to: b.trail[j] });
      prev = b.trail[j];
      i = j + 1;
    }
    if (prev) out.push({ r: b.run + 1, from: prev, to: prev });
    return out;
  }

  go(a) {
    if (a.pane) run("pane.focus", { pane: a.pane });
    else run("terminal.peek", { terminal: a.address });
  }

  render() {
    const t = theme();
    const list = agents();
    const map = slots();
    const ordered = [...list].sort((p, q) => (map[p.address] ?? 0) - (map[q.address] ?? 0));
    setAgentOrder(ordered.map((a) => a.address));
    this.sync(list, map);

    const move = { duration: TICK, easing: "linear" };
    const line = GRID_LINE;
    const field = [];

    if (this.dims) {
      const { cols, rows } = this.dims;
      const { ox, oy } = this.dims;
      const gridH = (rows - PIT) * CELL;
      for (let c = 1; c < cols; c++) field.push(div().absolute().left(c * CELL).top(0).w(1).h(gridH).bg(line));
      for (let r = 1; r < rows - PIT; r++) field.push(div().absolute().left(0).top(r * CELL).w(cols * CELL).h(1).bg(line));
      // The pit lane: a black band with no grid, from edge to edge of the arena,
      // with a brighter line above it.
      field.push(div().absolute().left(-ox - 2).top(gridH).w(cols * CELL + 2 * ox + 4).h(PIT * CELL + oy + 4).bg("#000000"));
      field.push(div().absolute().left(-ox - 2).top(gridH).w(cols * CELL + 2 * ox + 4).h(1).bg(OUTLINE));

      // Walls are clipped to the grid, so no wall shows in the pit lane.
      const walls = [];
      for (const a of ordered) {
        const b = this.bikes[a.address];
        const who = identity(map[a.address]);
        if (!b || !who) continue;
        for (const s of this.runs(b)) {
          const x = Math.min(s.from.x, s.to.x), y = Math.min(s.from.y, s.to.y);
          walls.push(div().id(`wall-${a.address}-${s.r}`).absolute()
            .left(x * CELL + (CELL - WALL) / 2).top(y * CELL + (CELL - WALL) / 2)
            .w(Math.abs(s.from.x - s.to.x) * CELL + WALL).h(Math.abs(s.from.y - s.to.y) * CELL + WALL)
            .bg(who.color + (a.status === "blocked" ? "88" : "cc"))
            .transition("left", move).transition("top", move).transition("width", move).transition("height", move));
        }
      }
      field.push(div().absolute().left(0).top(0).w(cols * CELL).h(gridH).overflow_hidden().children(walls));

      const [CYCLE_LONG, CYCLE_WIDE] = CYCLE_SIZES[layoutOptions().cycle_size] ?? CYCLE_SIZES[CYCLE_DEFAULT];
      for (const a of ordered) {
        const b = this.bikes[a.address];
        const who = identity(map[a.address]);
        if (!b || !who) continue;
        const flat = b.dir === 0 || b.dir === 2;
        const w = flat ? CYCLE_LONG : CYCLE_WIDE, h = flat ? CYCLE_WIDE : CYCLE_LONG;
        const cx0 = b.x * CELL + CELL / 2, cy0 = b.y * CELL + CELL / 2;
        const status = a.status ?? "idle";
        const where = [a.space_name, a.tab_name].filter(Boolean).join(" / ");
        const tip = [who.name.toUpperCase(), status, elapsed(a.since), where].filter(Boolean).join("  ·  ");
        // The moving element is a square centered on the grid square, so its
        // left and top change on one axis only and the path has sharp corners.
        // The cycle's picture is a child: it changes heading at once, with no slide.
        const slot = map[a.address] % CYCLE_COLORS;
        const shape = image(`mods/tron-grid/cycles/${CYCLE_LONG}/${slot}-${b.dir}.png`).absolute()
          .left((CYCLE_LONG - w) / 2).top((CYCLE_LONG - h) / 2).w(w).h(h);
        // The size is in the id: a change of the "cycle_size" option makes a new
        // element, so the cycle is at its new position at once, with no slide.
        // The count of returns to the pit lane is in the id for the same reason:
        // a cycle that goes idle is in its pit slot at once. Before 2026-12-16
        // it moved there in a diagonal line across the grid.
        const body = div().id(`cycle-${a.address}-${CYCLE_LONG}-${b.parks}`).absolute()
          .left(cx0 - CYCLE_LONG / 2).top(cy0 - CYCLE_LONG / 2).w(CYCLE_LONG).h(CYCLE_LONG)
          .cursor_pointer().tooltip(tip)
          .transition("left", move).transition("top", move)
          .when(status === "idle" || b.parked, (el) => el.opacity(0.45))
          .when(status === "blocked", (el) => el.loop("opacity", { from: 0.25, to: 1, period: 600 }))
          .on_click(() => this.go(a))
          .child(shape);
        field.push(body);
      }
    }

    const active = list.filter((a) => a.status === "working").length;
    const waiting = list.filter((a) => a.status === "blocked").length;
    const summary = !list.length ? "NO PROGRAMS"
      : waiting ? `${waiting} BLOCKED` : active ? `${active} RUNNING` : "STANDBY";

    const chip = (a) => {
      const who = identity(map[a.address]);
      if (!who) return div();
      return h_flex().id(`who-${a.address}`).h(20).px(5).gap(5).flex_none().items_center().rounded(5)
        // Selected: cyan outline on the "selected" fill, as on tabs and spaces.
        .border(2).border_color(a.focused ? t.accent : t.chrome)
        .bg(a.focused ? t.selected : t.chrome)
        .text_size(10).font_family(DISPLAY_FONT)
        .text_color(a.status === "idle" ? t.dim : t.foreground)
        .hover((s) => s.bg(t.hover)).cursor_pointer()
        .on_click(() => this.go(a))
        .child(div().size(6).flex_none().bg(who.color)
          .when(a.status === "blocked", (el) => el.loop("opacity", { from: 0.2, to: 1, period: 600 })))
        .child(who.name.toUpperCase());
    };

    // Two concentric rounded lines around the panel, as on the film's desk.
    const ring = (inset, radius) => div().absolute().top(inset).left(inset).right(inset).bottom(inset)
      .rounded(radius).border(2).border_color(OUTLINE);
    // The content touches the inner line, as the terminal does in its pane:
    // a ruled title, the arena from line to line, a rule, then the names.
    const rule = () => div().h(1).flex_none().bg(OUTLINE);
    const content = v_flex().relative().size_full().min_h(0).p(9)
      .child(h_flex().h(22).px(8).flex_none().items_center().justify_between()
        .text_size(10).font_family(DISPLAY_FONT)
        .child(div().text_color(TITLE).child("GAME GRID"))
        .child(div().text_color(waiting ? t.blocked : t.dim).child(summary)))
      .child(rule())
      .child(div().id("arena").flex_1().min_h(0).relative().overflow_hidden()
        .bg(GRID_FLOOR)
        .on_size_change((size, cx) => this.resize(size, cx))
        .when(Boolean(this.dims), (el) => el.child(
          div().absolute().left(this.dims.ox).top(this.dims.oy)
            .w(this.dims.cols * CELL).h(this.dims.rows * CELL).children(field))))
      .child(rule())
      .child(h_flex().flex_none().flex_wrap().px(4).pt(5).pb(3).gap(2).min_h(28).children(ordered.map(chip)));
    // No top padding: the panel's top line is level with the terminal's.
    // No left padding: the terminal area has 8 px on its right, and with the
    // 1 px divider the space between the terminal and this column is 9 px,
    // near the 8 px of the other margins. It was 17 px before 2026-12-16.
    return div().size_full().min_h(0).bg(t.chrome).pr(8).pb(4)
      .child(div().relative().size_full().min_h(0).child(ring(0, 12)).child(ring(7, 5)).child(content));
  }
}
