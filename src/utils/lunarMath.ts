export const SYNODIC_MONTH_DAYS = 29.530588853;
const SYNODIC_MONTH_MS = SYNODIC_MONTH_DAYS * 86_400_000;
// Astronomical New Moon reference epoch: Jan 11, 2024, 11:57 UTC
const NEW_MOON_EPOCH_MS = Date.UTC(2024, 0, 11, 11, 57, 0);

export type Hemisphere = 'north' | 'south';
export type AudienceMode = 'kid' | 'adult';

export type PhaseId =
  | 'new-moon'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full-moon'
  | 'waning-gibbous'
  | 'third-quarter'
  | 'waning-crescent';

export function normalizeAngle(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function angleToDay(angleDeg: number): number {
  return (normalizeAngle(angleDeg) / 360) * SYNODIC_MONTH_DAYS;
}

export function dayToAngle(day: number): number {
  return normalizeAngle((day / SYNODIC_MONTH_DAYS) * 360);
}

/**
 * Fraction of the lunar disc illuminated as seen from Earth (0 to 1).
 * angleDeg = 0° (New Moon) -> 0.0
 * angleDeg = 90° (First Quarter) -> 0.5
 * angleDeg = 180° (Full Moon) -> 1.0
 * angleDeg = 270° (Third Quarter) -> 0.5
 */
export function getIlluminationFraction(angleDeg: number): number {
  const rad = (normalizeAngle(angleDeg) * Math.PI) / 180;
  return (1 - Math.cos(rad)) / 2;
}

export function getPhaseIdFromAngle(angleDeg: number): PhaseId {
  const a = normalizeAngle(angleDeg);
  if (a < 9 || a >= 351) return 'new-moon';
  if (a < 81) return 'waxing-crescent';
  if (a < 99) return 'first-quarter';
  if (a < 171) return 'waxing-gibbous';
  if (a < 189) return 'full-moon';
  if (a < 261) return 'waning-gibbous';
  if (a < 279) return 'third-quarter';
  return 'waning-crescent';
}

export function getTodaysMoonAngle(date: Date = new Date()): number {
  const diff = date.getTime() - NEW_MOON_EPOCH_MS;
  const cyclePos = ((diff % SYNODIC_MONTH_MS) + SYNODIC_MONTH_MS) % SYNODIC_MONTH_MS;
  return (cyclePos / SYNODIC_MONTH_MS) * 360;
}

export function formatClockHour(hour24: number): string {
  const normalized = ((hour24 % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60) % (24 * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
}

export interface SkySchedule {
  rise: string;
  highest: string;
  set: string;
  bestViewingWindow: string;
  visibleInDaytime: boolean;
}

/**
 * Computes approximate local solar times for moonrise, culmination (highest in sky), and moonset.
 * At angle 0° (New Moon), Moon transits at 12:00 PM (Noon).
 * Every 15° counterclockwise advances transit by 1 hour.
 */
export function getSkySchedule(angleDeg: number): SkySchedule {
  const a = normalizeAngle(angleDeg);
  const transitHour = (12 + (a / 360) * 24) % 24;
  const riseHour = (transitHour - 6 + 24) % 24;
  const setHour = (transitHour + 6) % 24;

  let bestViewingWindow = 'Evening sky after sunset';
  let visibleInDaytime = false;

  if (a < 12 || a >= 348) {
    bestViewingWindow = 'Near the Sun (too close to sunlight to see)';
    visibleInDaytime = false;
  } else if (a < 80) {
    bestViewingWindow = 'Low in the western sky right after sunset';
    visibleInDaytime = true;
  } else if (a < 105) {
    bestViewingWindow = 'Afternoon daytime sky & early evening';
    visibleInDaytime = true;
  } else if (a < 168) {
    bestViewingWindow = 'Late afternoon through most of the night';
    visibleInDaytime = true;
  } else if (a < 192) {
    bestViewingWindow = 'All night long — rises at sunset, sets at sunrise';
    visibleInDaytime = false;
  } else if (a < 258) {
    bestViewingWindow = 'Late night & early morning sky';
    visibleInDaytime = true;
  } else if (a < 285) {
    bestViewingWindow = 'Before school in the morning daytime sky';
    visibleInDaytime = true;
  } else {
    bestViewingWindow = 'Low in the eastern sky just before sunrise';
    visibleInDaytime = true;
  }

  return {
    rise: formatClockHour(riseHour),
    highest: formatClockHour(transitHour),
    set: formatClockHour(setHour),
    bestViewingWindow,
    visibleInDaytime,
  };
}

/**
 * Shortest angular distance in degrees between two angles (0 to 180).
 */
export function angularDistance(a: number, b: number): number {
  const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return diff > 180 ? 360 - diff : diff;
}
