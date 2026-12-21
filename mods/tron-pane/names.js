// Agent identities for the Tron layout: a name and a color for each agent.
// The same file is in tron-grid, tron-tabs, tron-pane and tron-toast. Keep the copies equal.
//
// Each new agent takes the lowest slot that no live agent holds. The slot stays
// with the terminal address until another agent needs it, so names do not
// change when the agent list is briefly empty (start, a machine that reconnects).

import { agents, shared, setShared } from "herdr";

// A static weight-600 copy of Orbitron, in mods/tron-grid/fonts.
// font-tools/make_display.py makes other weights from Orbitron[wght].ttf.
export const DISPLAY_FONT = "Grid Display SemiBold";

export const ROSTER = ["Tron", "Clu", "Ram", "Flynn", "Yori", "Dumont", "Crom", "Bit", "Alan", "Lora", "Gibbs", "Sark"];

// One color for each name in ROSTER, so no two named agents share a color:
// blue, yellow, green, orange, violet, white, red, teal, pink, lime, indigo, peach.
export const COLORS = ["#4fc3ff", "#fdda53", "#59f0a0", "#f07a30", "#c78bff", "#e8fbff", "#ff4d5e", "#2fe0d0", "#ff6fd0", "#b8f03a", "#6f7dff", "#ffb38a"];

const KEY = "tron.names";
const MAX_STORED = 64;

/** Address -> slot for every live agent. Saves the map when it changes. */
export function slots() {
  const list = agents();
  const stored = shared(KEY);
  const map = stored && typeof stored === "object" && !Array.isArray(stored) ? { ...stored } : {};
  const live = new Set(list.map((a) => a.address));
  let changed = false;

  if (Object.keys(map).length > MAX_STORED) {
    for (const address of Object.keys(map)) {
      if (!live.has(address)) { delete map[address]; changed = true; }
    }
  }

  const used = new Set();
  for (const a of list) {
    if (Number.isInteger(map[a.address]) && !used.has(map[a.address])) used.add(map[a.address]);
    else delete map[a.address];
  }
  for (const a of list) {
    if (map[a.address] !== undefined) continue;
    let slot = 0;
    while (used.has(slot)) slot++;
    for (const address of Object.keys(map)) {
      if (map[address] === slot) delete map[address];
    }
    map[a.address] = slot;
    used.add(slot);
    changed = true;
  }

  if (changed) setShared(KEY, map);
  return map;
}

/** The name and color for a slot. */
export function identity(slot) {
  if (!Number.isInteger(slot)) return null;
  return {
    name: ROSTER[slot] ?? `Unit ${slot + 1}`,
    color: COLORS[slot % COLORS.length],
  };
}
