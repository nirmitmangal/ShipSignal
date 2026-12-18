import { Easing } from 'remotion';

export const TOKENS = {
  bgCanvas: '#0f141b',
  bgSurface: '#171f2b',
  bgElevated: '#1f2937',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  inkPrimary: '#f4f6f8',
  inkSecondary: '#b3b9c4',
  inkMuted: '#7a869a',
  accent: '#0c66e4',
  accentSoft: '#388bff',
  blocked: '#c9372c',
  caution: '#e28743',
  ready: '#2abb7f',
  fontSans: "'Plus Jakarta Sans', 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace",
  easeEditorial: Easing.bezier(0.2, 0, 0, 1),
  easeInOut: Easing.bezier(0.4, 0, 0.2, 1),
} as const;
