import { describe, expect, it } from 'vitest';
import { displacement, scheduleProgress, tasks } from '../../src/lib/concept-figures';
import { isThemePreference } from '../../src/lib/theme';

describe('standing wave model', () => {
  it.each([0, 0.2, 1.5, 4.1])('keeps both endpoints fixed at time %s', (time) => {
    expect(displacement(0, time)).toBe(0);
    expect(displacement(1, time)).toBeCloseTo(0, 12);
  });

  it('repeats after one period of the fundamental', () => {
    expect(displacement(0.42, 0.8 + 2 * Math.PI)).toBeCloseTo(displacement(0.42, 0.8), 12);
  });
});

describe('worker schedule', () => {
  it('starts tasks only after their dependencies finish', () => {
    for (const task of tasks) {
      for (const id of task.dependencies) {
        const dependency = tasks.find((entry) => entry.id === id);
        expect(dependency).toBeDefined();
        expect(dependency!.end).toBeLessThanOrEqual(task.start);
      }
    }
  });

  it('runs at most one task on a worker', () => {
    for (const task of tasks) {
      const conflicts = tasks.filter((entry) =>
        entry.id !== task.id && entry.worker === task.worker && entry.start < task.end && entry.end > task.start
      );
      expect(conflicts).toEqual([]);
    }
  });

  it('repeats the schedule after the end and a short dwell', () => {
    expect(scheduleProgress(7)).toBe(7);
    expect(scheduleProgress(8.2)).toBe(0);
    expect(scheduleProgress(9.2)).toBeCloseTo(1);
  });
});

it('only accepts supported theme modes', () => {
  expect(['light', 'dark', 'system'].every(isThemePreference)).toBe(true);
  expect(isThemePreference('')).toBe(false);
  expect(isThemePreference('contrast')).toBe(false);
});
