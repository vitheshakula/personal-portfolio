type RGB = [number, number, number];

/** One state of the room's light. Each key becomes a CSS custom property of the same name. */
export interface Lighting {
  /** Ambient brightness of the surfaces: 0 is a daylit wall, 1 is a dark one. */
  night: number;
  /** What unlit corners look like. Everything is multiplied by it, so it limits legibility. */
  ambient: RGB;
  /** Colour temperature of the light itself. */
  light: RGB;
  /** Where it comes from: % across the wall, then tenths of a % down it. */
  'light-x': number;
  'light-y': number;
  /** Sunlight or moonlight through the window: intensity 0 to 1, position, and slant in degrees. */
  beam: number;
  'beam-x': number;
  'beam-slant': number;
  /** The two lights on the desk, 0 to 1: the lamp, and the soft strip behind the back edge. */
  lamp: number;
  backlight: number;
  /** Shadows: colour, direction and length per unit of height, softness, and strength. */
  shadow: RGB;
  'shadow-x': number;
  'shadow-y': number;
  'shadow-blur': number;
  'shadow-strength': number;
}

/** In order from midnight, four hours each. Each is exact at the middle of its phase. */
export const PHASES: Record<string, Lighting> = {
  deepNight: {
    night: 1,
    ambient: [154, 165, 192],
    light: [186, 202, 230],
    'light-x': 22,
    'light-y': 200,
    beam: 0.24,
    'beam-x': 240,
    'beam-slant': 32,
    lamp: 0.12,
    backlight: 1,
    shadow: [3, 6, 14],
    'shadow-x': 0.35,
    'shadow-y': 0.9,
    'shadow-blur': 2.6,
    'shadow-strength': 0.8,
  },
  dawn: {
    night: 0.35,
    ambient: [198, 181, 176],
    light: [255, 224, 190],
    'light-x': 4,
    'light-y': 420,
    beam: 0.5,
    'beam-x': 40,
    'beam-slant': 46,
    lamp: 0,
    backlight: 0.15,
    shadow: [48, 34, 30],
    'shadow-x': 1.25,
    'shadow-y': 0.75,
    'shadow-blur': 2.4,
    'shadow-strength': 0.75,
  },
  morning: {
    night: 0,
    ambient: [216, 202, 177],
    light: [240, 231, 214],
    'light-x': 26,
    'light-y': 200,
    beam: 1,
    'beam-x': 330,
    'beam-slant': 26,
    lamp: 0,
    backlight: 0,
    shadow: [62, 42, 16],
    'shadow-x': 0.8,
    'shadow-y': 1.05,
    'shadow-blur': 1.4,
    'shadow-strength': 1.15,
  },
  afternoon: {
    night: 0,
    ambient: [226, 218, 203],
    light: [250, 246, 238],
    'light-x': 50,
    'light-y': 60,
    beam: 0.35,
    'beam-x': 560,
    'beam-slant': 4,
    lamp: 0,
    backlight: 0,
    shadow: [58, 46, 28],
    'shadow-x': 0.08,
    'shadow-y': 0.6,
    'shadow-blur': 2.4,
    'shadow-strength': 0.75,
  },
  evening: {
    night: 0.25,
    ambient: [214, 183, 149],
    light: [255, 216, 156],
    'light-x': 96,
    'light-y': 420,
    beam: 0.85,
    'beam-x': 1000,
    'beam-slant': -46,
    lamp: 0.65,
    backlight: 0.1,
    shadow: [52, 28, 14],
    'shadow-x': -1.5,
    'shadow-y': 0.85,
    'shadow-blur': 1.7,
    'shadow-strength': 1,
  },
  night: {
    night: 1,
    ambient: [157, 166, 186],
    light: [244, 223, 190],
    'light-x': 47,
    'light-y': 120,
    beam: 0,
    'beam-x': 1000,
    'beam-slant': -46,
    lamp: 1,
    backlight: 0.4,
    shadow: [4, 7, 14],
    'shadow-x': 0,
    'shadow-y': 1.1,
    'shadow-blur': 2.1,
    'shadow-strength': 1,
  },
};

/**
 * Sets the light, and the hands of the desk clock, for a moment of the day.
 *
 * The prerendered page carries this function as text and runs it before the
 * first paint (app.config.server.ts), so it must not refer to anything outside itself.
 */
export function lightWall(
  root: HTMLElement,
  phases: Record<string, Lighting>,
  now: Date,
) {
  const hour = now.getHours() + now.getMinutes() / 60;
  const states = Object.values(phases);
  const at = ((hour + 22) % 24) / 4; // The first phase is centred on 02:00.
  const from = states[Math.floor(at)];
  const to = states[(Math.floor(at) + 1) % states.length];
  for (const key of Object.keys(from) as (keyof Lighting)[]) {
    const end = [to[key]].flat();
    const value = [from[key]].flat().map((v, i) => +(v + (end[i] - v) * (at % 1)).toFixed(3));
    root.style.setProperty('--' + key, value.join(' '));
  }
  root.style.setProperty('--clock-hour', String((now.getHours() % 12) * 30 + now.getMinutes() / 2));
  root.style.setProperty('--clock-minute', String(now.getMinutes() * 6));
  const night = from.night + (to.night - from.night) * (at % 1);
  root.setAttribute('data-time', night < 0.5 ? 'day' : 'night'); // The prerenderer has no dataset.
}
