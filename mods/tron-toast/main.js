// Notifications for the Tron layout. The layout's root names this mod in
// "toast", so it draws Herdr's own notifications and every notify().
// It does the same as the shipped toast mod: a click runs the notification's
// action and closes it, and a "needs login" notification has a Copy button.
//
// The look follows the layout's rules: one 2 px rounded line in the outline
// blue (a small element has one line; a panel has two), the title in the
// display font in capitals, and a color bar on the left, as on the tabs.
//
// A notification about an agent ("Claude Code finished") is shown as on the
// tabs: the agent's roster name in the title, the bar in its identity color,
// and a square on the right in its status color (it flashes for "blocked").
// The agent is found from the notification's action. If it is not found, the
// title stays as Herdr wrote it and the bar has the color of the level.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, run, theme, agents, panes } from "herdr";
import { slots, identity, DISPLAY_FONT } from "./names.js";

const OUTLINE = "#1f77c4"; // the film's outline blue
// Level -> theme color name, as in the shipped toast mod.
const TONE = { error: "blocked", warning: "working", success: "done", info: "accent" };
// Agent status -> theme color name. An idle agent has no square.
const STATUS = { blocked: "blocked", done: "done", working: "working" };

/** The agent that a notification's action goes to, or null. */
function agentFor(action) {
  const args = action?.args;
  if (!args || typeof args !== "object") return null;
  const list = agents();
  const byTerminal = (address) => (typeof address === "string" ? list.find((a) => a.address === address) : null);
  let found = byTerminal(args.terminal);
  if (!found && typeof args.pane === "string") {
    found = list.find((a) => a.pane === args.pane) ?? byTerminal(panes().find((p) => p.pane === args.pane)?.terminal);
  }
  if (!found) {
    const tab = typeof args.tab === "string" ? args.tab : typeof args.id === "string" ? args.id : null;
    const inTab = tab ? list.filter((a) => a.tab === tab) : [];
    // The agent that needs the person, if the tab has more than one.
    found = inTab.find((a) => a.status === "blocked") ?? inTab.find((a) => a.status === "done") ?? inTab[0];
  }
  return found ?? null;
}

export default class TronToast extends View {
  render() {
    const t = theme();
    const p = props() ?? {};
    const login = /^([a-z0-9][a-z0-9_.-]{0,31}) needs login; run hc machine login \1$/.exec(p.body ?? "");
    const command = login ? `hc machine login ${login[1]}` : null;
    const caps = (value) => (typeof value === "string" ? value.toUpperCase() : value);
    // One line of text, or all of it when the notification sets its own height.
    const text = (value) => p.fitHeight
      ? div().child(caps(value))
      : div().truncate().child(typeof value === "string" ? caps(value.split("\n", 1)[0]) : value);

    // The agent's identity and its status when the notification came. The
    // status is kept: a "done" agent becomes "idle" when the person looks at
    // it, and the notification must not change then.
    const agent = agentFor(p.action);
    const who = agent ? identity(slots()[agent.address]) : null;
    if (who && !this.about) this.about = { who, status: agent.status, program: agent.program?.name ?? "" };
    const about = this.about ?? null;

    let title = login ? `${login[1]} needs a login: run` : p.title ?? "";
    if (about && !login) {
      // "Claude Code finished" -> "Clu finished"; other titles get the name in front.
      const program = about.program;
      title = program && title.toLowerCase().startsWith(program.toLowerCase())
        ? about.who.name + title.slice(program.length)
        : `${about.who.name}: ${title}`;
    }

    const level = t[TONE[p.level] ?? "accent"];
    const mark = p.icon
      ? image(p.icon).w(16).h(16).flex_none()
      : div().w(4).h(12).flex_none().rounded(2).bg(about ? about.who.color : level)
        .when(!about && p.level === "error", (el) => el.loop("opacity", { from: 0.3, to: 1, period: 600 }));
    const tone = about ? t[STATUS[about.status]] : null;

    const words = v_flex().flex_1().min_w(0).gap(3).overflow_hidden()
      .child(text(title).font_family(DISPLAY_FONT).text_size(11).text_color(t.foreground))
      .when(!login && Boolean(p.body), (el) => el.child(text(p.body).text_size(11).text_color(t.muted)))
      .when(Boolean(login), (el) => el.child(h_flex().gap(8).items_center()
        // The command keeps its case: the person copies or types it as shown.
        .child(div().flex_1().min_w(0).truncate().tooltip(command).text_size(11).text_color(t.muted).child(command))
        .child(div().id("tron-toast-copy").flex_none().h(20).px(6).flex().items_center().rounded(5)
          .border(2).border_color(OUTLINE)
          .font_family(DISPLAY_FONT).text_size(10).text_color(t.muted).cursor_pointer()
          .hover((s) => s.bg(t.hover).text_color(t.accent).border_color(t.accent))
          .on_click((_e, cx) => { cx.stop_propagation(); cx.write_to_clipboard(command); this.copied = true; cx.notify(); })
          .child(this.copied ? "COPIED" : "COPY"))));

    return div()
      .id("tron-toast")
      .relative()
      .when(p.fitHeight, (el) => el.w_full().min_h(70).flex_none())
      .when(!p.fitHeight, (el) => el.size_full())
      .bg(t.popover)
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        closeOverlay(p.overlay);
      })
      .child(div().absolute().top(3).left(3).right(3).bottom(3).rounded(7).border(2).border_color(OUTLINE))
      .child(h_flex().relative()
        .when(p.fitHeight, (el) => el.w_full().min_h(70).py(14))
        .when(!p.fitHeight, (el) => el.size_full())
        .px(16).gap(10).items_center()
        .child(mark)
        .child(words)
        .when(Boolean(tone), (el) => el.child(div().size(6).flex_none().bg(tone)
          .when(about.status === "blocked", (s) => s.loop("opacity", { from: 0.25, to: 1, period: 600 })))));
  }
}
