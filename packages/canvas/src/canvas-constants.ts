export const CANVAS_DEFAULTS = {
  width: 1920,
  height: 1080,
  background: '#ffffff',
  strokeColor: '#000000',
  strokeWidth: 2,
  autosaveIntervalMs: 4000,
  snapshotIntervalMs: 90000,
} as const;

export const CANVAS_STROKE_WIDTHS = [1, 2, 4, 8, 16] as const;

export const CANVAS_DEFAULT_COLORS = [
  '#000000',
  '#ffffff',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
] as const;
