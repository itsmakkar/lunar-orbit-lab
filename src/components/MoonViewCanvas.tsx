import React, { useEffect, useRef } from 'react';
import { LUNAR_LANDMARKS } from '../data/moonPhases';
import { getLunarSurfaceMap } from '../utils/lunarTexture';
import { getIlluminationFraction, Hemisphere, normalizeAngle } from '../utils/lunarMath';

interface MoonViewCanvasProps {
  angleDeg: number;
  hemisphere: Hemisphere;
  showLandmarks?: boolean;
  audienceMode?: 'kid' | 'adult';
  size?: number;
  className?: string;
}

export const MoonViewCanvas: React.FC<MoonViewCanvasProps> = ({
  angleDeg,
  hemisphere,
  showLandmarks = false,
  audienceMode = 'kid',
  size = 240,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvasPx = Math.round(size * dpr);
    if (canvas.width !== canvasPx || canvas.height !== canvasPx) {
      canvas.width = canvasPx;
      canvas.height = canvasPx;
    }

    const mapSize = 240;
    const surface = getLunarSurfaceMap(mapSize);
    const offscreen = document.createElement('canvas');
    offscreen.width = mapSize;
    offscreen.height = mapSize;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    const imgData = octx.createImageData(mapSize, mapSize);
    const data = imgData.data;

    const normAngle = normalizeAngle(angleDeg);
    const phi = (normAngle * Math.PI) / 180;
    // Northern hemisphere sun vector in Moon-view space:
    // 0° (New): behind Moon (0, 0, -1)
    // 90° (First Quarter): right (+1, 0, 0)
    // 180° (Full): behind observer (0, 0, +1)
    // 270° (Third Quarter): left (-1, 0, 0)
    const flip = hemisphere === 'south' ? -1 : 1;
    const lx = Math.sin(phi) * flip;
    const ly = 0.04 * flip; // Tiny realistic libration tilt
    const lz = -Math.cos(phi);

    // Subtle bluish Earthshine is strongest during crescent phases when Earth looks "Full" from the Moon
    const illum = getIlluminationFraction(normAngle);
    const earthshineStrength = 0.065 + (1 - illum) * 0.065;

    for (let py = 0; py < mapSize; py++) {
      const vScreen = 1 - ((py + 0.5) / mapSize) * 2;
      for (let px = 0; px < mapSize; px++) {
        const uScreen = ((px + 0.5) / mapSize) * 2 - 1;
        const r2 = uScreen * uScreen + vScreen * vScreen;
        const outIdx = (py * mapSize + px) * 4;

        if (r2 > 1.0) {
          data[outIdx + 3] = 0;
          continue;
        }

        // Anti-alias limb edge smoothly
        const dist = Math.sqrt(r2);
        const edgeAlpha = dist > 0.985 ? Math.max(0, (1 - dist) / 0.015) : 1;

        // Flip texture 180° in Southern Hemisphere (authentic upside-down view!)
        const samplePx = hemisphere === 'south' ? mapSize - 1 - px : px;
        const samplePy = hemisphere === 'south' ? mapSize - 1 - py : py;
        const sampleIdx = samplePy * mapSize + samplePx;

        const alb = surface.albedo[sampleIdx];
        const bx = surface.normalBumpX[sampleIdx] * flip;
        const by = surface.normalBumpY[sampleIdx] * flip;

        const w = Math.sqrt(Math.max(0, 1 - r2));
        // Perturbed surface normal for crisp terminator crater relief
        let nx = uScreen + bx * 0.35;
        let ny = vScreen + by * 0.35;
        let nz = w;
        const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        const ndotl = nx * lx + ny * ly + nz * lz;

        // Physically inspired Lommel-Seeliger + Lambertian blend for powdery lunar regolith
        // Gives the authentic bright limb and dramatic shadowed terminator
        const mu0 = Math.max(0, ndotl);
        const mu = Math.max(0.08, w);
        const lommel = mu0 / (mu0 + mu);
        const lambert = mu0;
        const softTerminator =
          ndotl <= -0.035
            ? 0
            : ndotl >= 0.055
            ? 1
            : ((ndotl + 0.035) / 0.09) * ((ndotl + 0.035) / 0.09) * (3 - 2 * ((ndotl + 0.035) / 0.09));

        const sunlit = softTerminator * (0.68 * lommel * 1.85 + 0.32 * lambert * 1.15);
        // Slight warm-silver sunlight tint
        const litR = alb * sunlit * 252;
        const litG = alb * sunlit * 246;
        const litB = alb * sunlit * 234;

        // Cool slate-blue Earthshine on the dark side
        const es = earthshineStrength * alb * (0.55 + 0.45 * w);
        const esR = es * 145;
        const esG = es * 175;
        const esB = es * 225;

        data[outIdx] = Math.min(255, Math.round(litR + esR));
        data[outIdx + 1] = Math.min(255, Math.round(litG + esG));
        data[outIdx + 2] = Math.min(255, Math.round(litB + esB));
        data[outIdx + 3] = Math.round(edgeAlpha * 255);
      }
    }

    octx.putImageData(imgData, 0, 0);

    // Draw onto main HiDPI canvas with subtle moonlight glow
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const moonRadius = size * 0.39;

    // Atmospheric moonlight halo proportional to illumination
    if (illum > 0.03) {
      const glow = ctx.createRadialGradient(
        cx + lx * moonRadius * 0.15,
        cy,
        moonRadius * 0.82,
        cx,
        cy,
        moonRadius * 1.28
      );
      glow.addColorStop(0, `rgba(248, 240, 218, ${0.06 + illum * 0.16})`);
      glow.addColorStop(0.55, `rgba(186, 210, 245, ${0.02 + illum * 0.06})`);
      glow.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, moonRadius * 1.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle crisp disc outline so New Moon edge stays legible
    ctx.beginPath();
    ctx.arc(cx, cy, moonRadius + 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw shaded lunar sphere
    ctx.drawImage(
      offscreen,
      cx - moonRadius,
      cy - moonRadius,
      moonRadius * 2,
      moonRadius * 2
    );

    // Optional lunar landmarks overlay (proving tidal locking!)
    if (showLandmarks) {
      ctx.font = '500 10.5px "Plus Jakarta Sans", sans-serif';
      LUNAR_LANDMARKS.forEach((lm) => {
        const u = lm.u * flip;
        const v = lm.v * flip;
        const x = cx + u * moonRadius;
        const y = cy - v * moonRadius;

        // Check if landmark is currently sunlit
        const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const isLit = u * lx + v * ly + w * lz > -0.02;

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = isLit ? '#F59E0B' : 'rgba(148, 163, 184, 0.55)';
        ctx.fill();
        ctx.strokeStyle = '#070B14';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const label = audienceMode === 'kid' ? lm.kidName : lm.name;
        const textWidth = ctx.measureText(label).width;
        const offsetX = u >= 0 ? 7 : -textWidth - 7;
        const offsetY = v >= 0 ? -6 : 13;
        const clampedX = Math.max(4, Math.min(size - textWidth - 4, x + offsetX));
        const clampedY = Math.max(12, Math.min(size - 6, y + offsetY));

        // Dark readability pill behind label text
        ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
        ctx.fillRect(clampedX - 3, clampedY - 9.5, textWidth + 6, 13);

        ctx.fillStyle = isLit ? '#FEF3C7' : '#94A3B8';
        ctx.fillText(label, clampedX, clampedY);
      });
    }

    ctx.restore();
  }, [angleDeg, hemisphere, showLandmarks, audienceMode, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`block select-none ${className}`}
      aria-label={`View of the Moon from Earth in the ${hemisphere}ern hemisphere at ${Math.round(normalizeAngle(angleDeg))} degrees orbit`}
    />
  );
};

interface MiniMoonSvgProps {
  angleDeg: number;
  hemisphere: Hemisphere;
  size?: number;
  className?: string;
}

/**
 * Crisp lightweight SVG Moon phase disc for phase strips, buttons, and gallery cards.
 */
export const MiniMoonSvg: React.FC<MiniMoonSvgProps> = ({
  angleDeg,
  hemisphere,
  size = 36,
  className = '',
}) => {
  const a = normalizeAngle(angleDeg);
  const rad = (a * Math.PI) / 180;
  const r = 16;
  const cx = 18;
  const cy = 18;

  // Northern hemisphere: 0-180° waxing (right lit), 180-360° waning (left lit)
  // Southern hemisphere flips horizontally
  const isRightLit = hemisphere === 'north' ? a > 0 && a < 180 : a > 180 && a < 360;
  const rx = Math.abs(Math.cos(rad)) * r;

  // Build exact geometric terminator path for lit region
  let litPath = '';
  if (a < 1 || a > 359) {
    litPath = '';
  } else if (Math.abs(a - 180) < 1) {
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  } else {
    const illum = (1 - Math.cos(rad)) / 2;
    const isGibbous = illum > 0.5;
    if (isRightLit) {
      // Outer right semicircle from top to bottom (sweep 1)
      // Inner terminator from bottom to top: if gibbous sweep 1 (bulges left), if crescent sweep 0 (curves right)
      const innerSweep = isGibbous ? 1 : 0;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
    } else {
      // Outer left semicircle from top to bottom (sweep 0)
      // Inner terminator from bottom to top: if gibbous sweep 0 (bulges right), if crescent sweep 1 (curves left)
      const innerSweep = isGibbous ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx={cx} cy={cy} r={r} fill="#141C2E" stroke="#334155" strokeWidth="1" />
      {litPath && <path d={litPath} fill="#F3EBD8" />}
      {/* Subtle maria hints on lit portion */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.75" />
    </svg>
  );
};
