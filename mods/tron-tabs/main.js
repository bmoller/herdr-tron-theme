// Tab bar for the Tron layout: the shown space's tabs as square cells, the
// new-tab menu, the Files and Changes panel buttons, and the window buttons
// where the system draws none. A tab that holds an agent shows the agent's
// identity color (names.js). Drag a tab onto another to move it; double-click
// to rename; right-click for its menu; the wheel changes tab.

import { View, div, svg } from "gpui-kit";
import { h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, theme, window, layout, settings, shared } from "herdr";
import { slots, identity, DISPLAY_FONT } from "./names.js";

const OUTLINE = "#1f77c4"; // the film's outline blue: every 2 px line that is not a selection

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

export default class TronTabs extends View {
  init() {
    this.pressed = null;
    this.scroll = ScrollHandle.new();
    this.wheelAt = 0;
  }

  wheel(e) {
    const dy = e.delta_lines?.y ?? e.delta?.y ?? 0;
    const now = Date.now();
    if (!dy || (!e.delta_lines && (Math.abs(dy) < 20 || now - this.wheelAt < 150))) return;
    this.wheelAt = now;
    run(dy > 0 ? "tab.prev" : "tab.next");
  }

  render() {
    const t = theme();
    const map = slots();
    const all = panes();
    const space = spaces().find((s) => s.active);
    const shown = space?.tabs ?? [];
    const active = shown.findIndex((tab) => tab.active);
    if (shown[active]?.id !== this.selected) {
      this.selected = shown[active]?.id;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const stop = (_e, cx) => cx.stop_propagation();

    const button = (id, label, action) => div().id(id).h(24).min_w(24).px(6).flex_none().flex().items_center().justify_center().rounded(6)
      .border(2).border_color(OUTLINE).text_size(10).font_family(DISPLAY_FONT).text_color(t.muted)
      .hover((s) => s.bg(t.hover).text_color(t.accent).border_color(t.accent))
      .on_mouse_down("left", stop).on_click(action).child(label);

    const item = (c, i) => {
      const lead = all.find((p) => p.tab === c.id && p.status) ?? all.find((p) => p.tab === c.id);
      const who = lead?.status && lead.terminal ? identity(map[lead.terminal]) : null;
      const base = c.named ? c.name : who?.name ?? lead?.program?.name ?? "Terminal";
      const name = `${String(c.index).padStart(2, "0")}  ${base.toUpperCase()}${c.zoomed ? "  [Z]" : ""}`;
      const tone = c.status === "blocked" ? t.blocked : c.status === "done" ? t.done : c.status === "working" ? t.working : null;
      return h_flex().id(`tron-tab-${c.id}`).h(26).pl(7).pr(8).gap(7).flex_none().items_center().rounded(6)
        .text_size(10).font_family(DISPLAY_FONT)
        .border(2).border_color(c.active ? t.accent : OUTLINE)
        .bg(c.active ? t.selected : t.chrome).text_color(c.active ? t.foreground : t.muted)
        .hover((s) => s.bg(t.hover))
        .on_mouse_down("left", (e, cx) => { cx.stop_propagation(); this.pressed = i; if (e.click_count === 2) run("tab.rename", { id: c.id }); })
        .on_mouse_up("left", () => {
          const from = this.pressed; this.pressed = null;
          if (from !== null && from !== i && shown[from]) run("tab.move", { id: shown[from].id, index: c.index });
          else run("tab.select", { id: c.id });
        })
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .child(div().w(4).h(12).flex_none().rounded(2).bg(who?.color ?? (c.active ? t.accent : t.border)))
        .child(div().max_w(190).truncate().child(name))
        .when(Boolean(tone), (el) => el.child(div().size(6).flex_none().bg(tone)
          .when(c.status !== "done", (s) => s.loop("opacity", { from: 0.25, to: 1, period: c.status === "blocked" ? 600 : 1400 }))))
        .when(c.active, (el) => el.child(div().id(`tron-tab-x-${c.id}`).flex_none().text_color(t.dim).hover((s) => s.text_color(t.accent))
          .on_mouse_down("left", stop).on_mouse_up("left", stop)
          .on_click((_e, cx) => { cx.stop_propagation(); run("tab.close", { id: c.id }); })
          .child(svg("mods/pane/close.svg").size(11))));
    };

    const root = layout(), sidebar = find(root, "sidebar"), w = window();
    // Room for the macOS window buttons when the sidebar does not cover them.
    // The sidebar covers them only when it is the first (left) child of the root.
    const sideLeft = root?.children?.[0]?.id === "sidebar" && !sidebar?.hidden;
    const lights = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && root?.traffic_lights
      ? Math.max(10, (root.traffic_lights[0] + 64) / (settings()?.zoom || 1) - (sideLeft ? sidebar?.size?.px ?? 0 : 0))
      : 10;
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const chosen = shared("workspace.panels");
    const enabled = Array.isArray(chosen) ? chosen : ["files", "changes"];
    const panelButton = (id, label) => {
      const on = Boolean(panel) && !panel.hidden && body?.active === id;
      return button(`tron-panel-${id}`, label, () => {
        if (on) run("layout.hide", { id: "panel" });
        else { run("layout.select", { stack: "panel-body", child: id }); run("layout.show", { id: "panel" }); }
      }).when(on, (el) => el.border_color(t.accent).text_color(t.accent).bg(t.selected));
    };

    return h_flex().size_full().min_w(0).pr(10).pl(lights).gap(4).items_center().bg(t.chrome)
      .on_mouse_up("left", () => { this.pressed = null; })
      .on_scroll_wheel((e) => this.wheel(e))
      .child(h_flex().id("tron-tab-scroll").flex_1().min_w(0).h_full().items_center().gap(4).overflow_x_scrollbar().track_scroll(this.scroll)
        .children(shown.map(item)))
      .child(button("tron-tab-new", "+", () => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })))
      // The welcome screen sets which panels the person wants (shared "workspace.panels").
      .when(Boolean(panel) && enabled.includes("files"), (el) => el.child(panelButton("files", "FILES")))
      .when(Boolean(panel) && enabled.includes("changes"), (el) => el.child(panelButton("changes", "CHANGES")))
      .when(Boolean(w?.buttons), (el) => el
        .child(button("tron-win-min", "−", () => run("window.minimize")))
        .child(button("tron-win-max", "□", () => run("window.maximize")))
        .child(button("tron-win-close", "×", () => run("window.close"))));
  }
}
