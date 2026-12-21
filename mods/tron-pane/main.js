// Pane header for the Tron layout. Props from the app: { pane, terminal }.
// Shows the agent's identity (name and color from names.js) or the program
// name, the folder and branch, and the agent's status as a short word.
// Click: focus the pane. Hover: buttons to split, zoom and close.

import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, theme, home } from "herdr";
import { slots, identity, DISPLAY_FONT } from "./names.js";

const STATUS = { working: "RUNNING", blocked: "INPUT REQUIRED", done: "END OF LINE", idle: "STANDBY" };

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

export default class TronPane extends View {
  init() { this.hovered = false; }

  button(t, id, icon, command, args) {
    return div().id(id).p(3).text_color(t.dim)
      .hover((s) => s.bg(t.hover).text_color(t.accent))
      .on_click((_e, cx) => { cx.stop_propagation(); run(command, args); })
      .child(svg(`mods/pane/${icon}.svg`).size(13));
  }

  render() {
    const t = theme();
    const p = panes().find((x) => x.pane === props()?.pane);
    if (!p) return div();
    const pane = p.pane;
    const who = p.status && p.terminal ? identity(slots()[p.terminal]) : null;
    const program = p.program?.name || "shell";
    const name = (p.name || who?.name || ((p.program?.agent || p.program?.shell) && program) || p.title || program).toUpperCase();
    const mark = who?.color ?? (p.focused ? t.accent : t.dim);
    const st = p.status;
    const tone = st === "blocked" ? t.blocked : st === "done" ? t.done : st === "working" ? t.working : t.dim;

    // No background: the pane's glow shows through the header. No rule under the
    // header: the terminal has no outlines. All text is in the display font, in
    // capitals: the dot-matrix font is for the terminal only.
    return h_flex().id(`tron-pane-${pane}`).size_full().pl(12).pr(10).gap(10).items_center()
      .text_size(10).font_family(DISPLAY_FONT)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .child(div().w(4).h(12).flex_none().rounded(2).bg(mark))
      .child(div().flex_none().max_w(220).truncate().font_family(DISPLAY_FONT).text_color(p.focused ? t.foreground : t.muted).child(name))
      .when(Boolean(who), (el) => el.child(div().flex_none().text_color(t.dim).child(program.toUpperCase())))
      .child(div().flex_1().min_w(0).truncate().text_color(t.dim).child([folder(p.cwd), p.branch].filter(Boolean).join("  ·  ").toUpperCase()))
      .when(Boolean(st), (el) => el.child(div().flex_none().text_size(9.5).font_family(DISPLAY_FONT).text_color(tone)
        .when(st === "blocked", (s) => s.loop("opacity", { from: 0.3, to: 1, period: 600 }))
        .child(STATUS[st] ?? "")))
      .when(this.hovered, (el) => el
        .child(this.button(t, `tp-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(t, `tp-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(t, `tp-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(t, `tp-x-${pane}`, "close", "pane.close", { pane })));
  }
}
