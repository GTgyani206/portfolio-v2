import { APPS, type AppId } from "./apps";

export type Rect = { x: number; y: number; w: number; h: number };
export type Bounds = { top: number; left: number; right: number; bottom: number };

export type Win = { id: AppId; rect: Rect; minimized: boolean; maximized: boolean };

/** Windows in stacking order: the last entry is on top. */
export type WMState = { wins: Win[] };

export type WMAction =
  | { type: "open"; id: AppId; bounds: Bounds }
  | { type: "close"; id: AppId }
  | { type: "focus"; id: AppId }
  | { type: "minimize"; id: AppId }
  | { type: "toggleMax"; id: AppId }
  | { type: "rect"; id: AppId; rect: Rect };

export const MIN_W = 340;
export const MIN_H = 240;
/** Width reserved for the desktop icon column on wide screens. */
const ICON_COLUMN = 112;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function boundsRect(b: Bounds): Rect {
  return { x: b.left, y: b.top, w: b.right - b.left, h: b.bottom - b.top };
}

/** Keeps a window reachable: its title bar always stays on screen. */
export function clampRect(r: Rect, b: Bounds): Rect {
  const w = clamp(r.w, Math.min(MIN_W, b.right - b.left), b.right - b.left);
  const h = clamp(r.h, Math.min(MIN_H, b.bottom - b.top), b.bottom - b.top);
  return {
    w,
    h,
    x: clamp(r.x, b.left - w + 120, b.right - 120),
    y: clamp(r.y, b.top, b.bottom - 48),
  };
}

function defaultRect(id: AppId, b: Bounds, open: Win[]): Rect {
  const availW = b.right - b.left;
  const availH = b.bottom - b.top;
  const w = Math.min(APPS[id].size.w, availW - 24);
  const h = Math.min(APPS[id].size.h, availH - 12);
  let x: number;
  let y: number;
  if (id === "about") {
    x = b.left + (availW > 1100 ? ICON_COLUMN : (availW - w) / 2);
    y = b.top + 8;
  } else if (id === "terminal") {
    x = b.right - w - 24;
    y = b.top + Math.min(64, availH - h);
  } else {
    x = b.left + (availW - w) / 2;
    y = b.top + Math.max(0, (availH - h) / 2 - 12);
  }
  // Cascade so a new window never lands exactly on top of another.
  while (open.some((o) => Math.abs(o.rect.x - x) < 10 && Math.abs(o.rect.y - y) < 10)) {
    x += 28;
    y += 28;
  }
  return clampRect({ x: Math.round(x), y: Math.round(y), w, h }, b);
}

function raise(wins: Win[], id: AppId, patch: Partial<Win> = {}): Win[] {
  const win = wins.find((w) => w.id === id);
  if (!win) return wins;
  return [...wins.filter((w) => w.id !== id), { ...win, ...patch }];
}

export function wmReducer(state: WMState, action: WMAction): WMState {
  switch (action.type) {
    case "open": {
      if (state.wins.some((w) => w.id === action.id)) {
        return { wins: raise(state.wins, action.id, { minimized: false }) };
      }
      const rect = defaultRect(action.id, action.bounds, state.wins);
      return { wins: [...state.wins, { id: action.id, rect, minimized: false, maximized: false }] };
    }
    case "close":
      return { wins: state.wins.filter((w) => w.id !== action.id) };
    case "focus": {
      const top = state.wins[state.wins.length - 1];
      if (top?.id === action.id && !top.minimized) return state;
      return { wins: raise(state.wins, action.id, { minimized: false }) };
    }
    case "minimize": {
      // Send to the bottom of the stack so focus falls to the next window.
      const win = state.wins.find((w) => w.id === action.id);
      if (!win) return state;
      return { wins: [{ ...win, minimized: true }, ...state.wins.filter((w) => w.id !== action.id)] };
    }
    case "toggleMax":
      return {
        wins: state.wins.map((w) => (w.id === action.id ? { ...w, maximized: !w.maximized } : w)),
      };
    case "rect":
      return {
        wins: state.wins.map((w) => (w.id === action.id ? { ...w, rect: action.rect, maximized: false } : w)),
      };
  }
}

export function focusedId(state: WMState): AppId | null {
  for (let i = state.wins.length - 1; i >= 0; i--) {
    if (!state.wins[i].minimized) return state.wins[i].id;
  }
  return null;
}
