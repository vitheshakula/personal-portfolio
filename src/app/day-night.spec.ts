import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DayNight } from './day-night';
import { Lighting, PHASES, lightWall } from './lighting';

const root = document.documentElement;
const keys = Object.keys(PHASES['dawn']) as (keyof Lighting)[];
const numbers = (light: Lighting) => keys.flatMap((key) => light[key]);
const shown = () => keys.flatMap((key) => root.style.getPropertyValue('--' + key).split(' ').map(Number));
const hands = () => ['--clock-hour', '--clock-minute'].map((k) => +root.style.getPropertyValue(k));
const at = (hour: number, minute = 0) => {
  lightWall(root, PHASES, new Date(2026, 0, 1, hour, minute));
  return shown();
};

describe('lightWall', () => {
  const states = Object.values(PHASES);

  it.each(Object.keys(PHASES).map((name, i) => [name, i * 4 + 2]))(
    '%s is exact at %i:00',
    (name, hour) => expect(at(hour as number)).toEqual(numbers(PHASES[name])),
  );

  it.each([0, 4, 8, 12, 16, 20])('%i:00 is half-way between its neighbours', (hour) => {
    const before = numbers(states[(hour / 4 + 5) % 6]);
    const after = numbers(states[hour / 4]);
    at(hour).forEach((v, i) => expect(v).toBeCloseTo((before[i] + after[i]) / 2, 2));
  });

  it('never jumps from one minute to the next, midnight included', () => {
    const all = states.map(numbers);
    const range = all[0].map((_, i) => Math.max(...all.map((s) => s[i])) - Math.min(...all.map((s) => s[i])));
    let last = at(23, 59);
    for (let minute = 0; minute < 1440; minute++) {
      const now = at(Math.floor(minute / 60), minute % 60);
      now.forEach((v, i) => expect(Math.abs(v - last[i])).toBeLessThanOrEqual(range[i] / 240 + 0.002));
      last = now;
    }
  });
});

describe('DayNight', () => {
  let hidden = false;

  beforeEach(() => {
    hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 14));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('is night for a visitor at night, whatever an old visit saved, and turns to morning by itself', () => {
    localStorage.setItem('wall-light', 'day');
    vi.setSystemTime(new Date(2026, 0, 1, 22));
    TestBed.inject(DayNight);
    TestBed.tick();
    localStorage.clear();
    expect(shown()).toEqual(numbers(PHASES['night']));
    expect(root.dataset['time']).toBe('night');

    vi.advanceTimersByTime(12 * 3_600_000);
    expect(shown()).toEqual(numbers(PHASES['morning']));
    expect(root.dataset['time']).toBe('day');
  });

  it('leaves the lamp as it was switched while the room goes on by the clock', () => {
    const lamp = () => root.style.getPropertyValue('--lamp');
    const night = () => root.style.getPropertyValue('--night');
    const service = TestBed.inject(DayNight);
    TestBed.tick();

    service.switchLamp();
    expect([lamp(), night()]).toEqual(['1', '0']);
    service.switchLamp();
    vi.advanceTimersByTime(8 * 3_600_000);
    expect([lamp(), night()]).toEqual(['0', '1']);
  });

  it('follows the clock while visible, rests while hidden, and catches up on return', () => {
    vi.setSystemTime(new Date(2026, 0, 1, 14, 0, 45));
    TestBed.inject(DayNight);
    TestBed.tick();
    expect(hands()).toEqual([60, 0]);
    vi.advanceTimersByTime(15_000);
    expect(hands()).toEqual([60.5, 6]); // On the minute, not a minute after loading.
    vi.advanceTimersByTime(29 * 60_000);
    expect(hands()).toEqual([75, 180]);
    expect(shown()).not.toEqual(numbers(PHASES['afternoon']));

    hidden = true;
    vi.advanceTimersByTime(60_000);
    const resting = shown();
    vi.advanceTimersByTime(3_600_000);
    expect(shown()).toEqual(resting);

    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(shown()).not.toEqual(resting);
    expect(hands()).toEqual([105.5, 186]); // 15:31
  });
});
