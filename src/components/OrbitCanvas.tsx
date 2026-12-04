import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MOON_PHASES } from '../data/moonPhases';
import { normalizeAngle } from '../utils/lunarMath';

interface OrbitCanvasProps {
  angleDeg: number;
  onAngleChange: (angleDeg: number) => void;
  showSightline: boolean;
  showEarthShadow: boolean;
  showClockMarkers: boolean;
  audienceMode: 'kid' | 'adult';
  interactive?: boolean;
  showPhaseLabels?: boolean;
  hasInteracted?: boolean;
  onInteractStart?: () => void;
}

// Deterministic background starfield so stars never flicker on re-render
const STARS = Array.from({ length: 68 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 71.1) * 43758.5453;
  return {
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 0.6 + (s3 - Math.floor(s3)) * 1.1,
    alpha: 0.2 + (s3 - Math.floor(s3)) * 0.45,
  };
});

export const OrbitCanvas: React.FC<OrbitCanvasProps> = ({
  angleDeg,
  onAngleChange,
  showSightline,
  showEarthShadow,
  showClockMarkers,
  audienceMode,
  interactive = true,
  showPhaseLabels = true,
  hasInteracted = false,
  onInteractStart,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dims, setDims] = useState({ width: 640, height: 480 });
  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringMoon, setIsHoveringMoon] = useState(false);

  // Measure responsive container cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDims({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute orbit center & radius given canvas size
  const getGeometry = useCallback((w: number, h: number) => {
    // Shift Earth slightly left so the Sun and golden sunlight rays have proud breathing room on the right
    const sunBandWidth = Math.min(76, w * 0.14);
    const usableW = w - sunBandWidth;
    const cx = usableW * 0.51;
    const cy = h * 0.5;
    const orbitR = Math.max(76, Math.min(usableW * 0.36, h * 0.37));
    const earthR = Math.max(24, Math.min(34, orbitR * 0.21));
    const moonR = Math.max(15, Math.min(21, orbitR * 0.135));
    return { cx, cy, orbitR, earthR, moonR, sunBandWidth };
  }, []);

  const getMoonCenter = useCallback(
    (deg: number, w: number, h: number) => {
      const { cx, cy, orbitR } = getGeometry(w, h);
      const rad = (normalizeAngle(deg) * Math.PI) / 180;
      return {
        mx: cx + orbitR * Math.cos(rad),
        my: cy - orbitR * Math.sin(rad),
      };
    },
    [getGeometry]
  );

  // Convert pointer event to orbital angle (counterclockwise from +X)
  const updateAngleFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const { cx, cy } = getGeometry(rect.width, rect.height);
      const dx = x - cx;
      const dy = cy - y; // Invert Y so +90° is TOP
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      onAngleChange(normalizeAngle(rawDeg));
    },
    [getGeometry, onAngleChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    setIsDragging(true);
    onInteractStart?.();
    updateAngleFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDragging) {
      updateAngleFromPointer(e.clientX, e.clientY);
      return;
    }

    const { mx, my } = getMoonCenter(angleDeg, rect.width, rect.height);
    const dist = Math.hypot(x - mx, y - my);
    setIsHoveringMoon(dist < 38);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  // Main render loop on state change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = dims;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Deep space observatory backdrop
    ctx.fillStyle = '#070B14';
    ctx.fillRect(0, 0, w, h);

    // Subtle radial ambient depth behind Earth
    const { cx, cy, orbitR, earthR, moonR } = getGeometry(w, h);
    const bgGlow = ctx.createRadialGradient(w * 0.98, cy, 20, w * 0.85, cy, w * 0.72);
    bgGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
    bgGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.04)');
    bgGlow.addColorStop(1, 'rgba(7, 11, 20, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle starfield
    STARS.forEach((s) => {
      ctx.fillStyle = `rgba(226, 232, 240, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Parallel Golden Sunlight Rays (flowing right -> left across space)
    const rayCount = 7;
    for (let i = 0; i < rayCount; i++) {
      const t = (i + 0.5) / rayCount;
      const ry = h * (0.1 + t * 0.8);
      const rayGrad = ctx.createLinearGradient(w - 28, ry, 28, ry);
      rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
      rayGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.11)');
      rayGrad.addColorStop(1, 'rgba(251, 191, 36, 0.02)');
      ctx.strokeStyle = rayGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(w - 28, ry);
      ctx.lineTo(28, ry);
      ctx.stroke();

      // Directional arrowhead pointing left near right side
      const arrowX = w - 66;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.48)';
      ctx.beginPath();
      ctx.moveTo(arrowX - 7, ry);
      ctx.lineTo(arrowX + 1, ry - 3.5);
      ctx.lineTo(arrowX + 1, ry + 3.5);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing Sun edge arc on far right
    const sunR = h * 0.62;
    const sunCx = w + sunR - 22;
    const sunGlow = ctx.createRadialGradient(sunCx, cy, sunR * 0.92, sunCx, cy, sunR * 1.15);
    sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
    sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.32)');
    sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunCx, cy, sunR * 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(sunCx, cy, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Vertical "SUNLIGHT" label along right side
    ctx.save();
    ctx.translate(w - 36, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.textAlign = 'center';
    ctx.fillText('SUNLIGHT FROM THE SUN', 0, 0);
    ctx.restore();

    // 4. Optional Earth Shadow Cone (Myth-buster overlay!)
    if (showEarthShadow) {
      const shadowGrad = ctx.createLinearGradient(cx, cy, cx - orbitR * 1.38, cy);
      shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.85)');
      shadowGrad.addColorStop(0.7, 'rgba(30, 41, 59, 0.42)');
      shadowGrad.addColorStop(1, 'rgba(30, 41, 59, 0.08)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy - earthR);
      ctx.lineTo(cx - orbitR * 1.38, cy - earthR * 0.65);
      ctx.lineTo(cx - orbitR * 1.38, cy + earthR * 0.65);
      ctx.lineTo(cx, cy + earthR);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy - earthR);
      ctx.lineTo(cx - orbitR * 1.32, cy - earthR * 0.67);
      ctx.moveTo(cx, cy + earthR);
      ctx.lineTo(cx - orbitR * 1.32, cy + earthR * 0.67);
      ctx.stroke();
      ctx.setLineDash([]);

      // Clear annotation explaining 5.1° orbit tilt
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.textAlign = 'center';
      const labelX = Math.max(90, cx - orbitR * 0.72);
      ctx.fillText(
        audienceMode === 'kid' ? "Earth's shadow (Moon tilts above/below!)" : "Earth's umbra (5.1° orbital tilt misses most months)",
        labelX,
        cy + earthR + 22
      );
    }

    // 5. Moon Orbit Ring & Phase Station Waypoints
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Counterclockwise orbit direction arrows at 45°, 135°, 225°, 315°
    [45, 135, 225, 315].forEach((deg) => {
      const r = (deg * Math.PI) / 180;
      const ax = cx + orbitR * Math.cos(r);
      const ay = cy - orbitR * Math.sin(r);
      // Tangent counterclockwise in screen coords: (-sin r, -cos r)
      const angle = Math.atan2(-Math.cos(r), -Math.sin(r));
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-4, -3.5);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 8 Phase Waypoint dots and optional subtle labels
    MOON_PHASES.forEach((p) => {
      const r = (p.canonicalAngle * Math.PI) / 180;
      const px = cx + orbitR * Math.cos(r);
      const py = cy - orbitR * Math.sin(r);
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.fill();

      if (showPhaseLabels && (p.canonicalAngle % 90 === 0 || w >= 520)) {
        const labelOffset = p.canonicalAngle % 90 === 0 ? moonR + 20 : moonR + 18;
        const lx = cx + (orbitR + labelOffset) * Math.cos(r);
        const ly = cy - (orbitR + labelOffset) * Math.sin(r);
        ctx.font = p.canonicalAngle % 90 === 0
          ? '600 11.5px "Plus Jakarta Sans", sans-serif'
          : '400 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = p.canonicalAngle % 90 === 0 ? '#CBD5E1' : '#64748B';
        ctx.textAlign =
          Math.abs(Math.cos(r)) < 0.2 ? 'center' : Math.cos(r) > 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.shortName, lx, ly);
      }
    });

    const normAngle = normalizeAngle(angleDeg);
    const phi = (normAngle * Math.PI) / 180;
    const mx = cx + orbitR * Math.cos(phi);
    const my = cy - orbitR * Math.sin(phi);

    // 6. THE "AHA!" OVERLAY: Earth's Sightline Cone & Viewing Bisector on the Moon
    if (showSightline) {
      const ux = (mx - cx) / orbitR;
      const uy = (my - cy) / orbitR;
      // Perpendicular unit vector
      const px = -uy;
      const py = ux;

      // Translucent cyan viewing cone from Earth to Moon's limbs
      const coneGrad = ctx.createLinearGradient(cx, cy, mx, my);
      coneGrad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(mx + px * moonR, my + py * moonR);
      ctx.lineTo(mx - px * moonR, my - py * moonR);
      ctx.closePath();
      ctx.fill();

      // Dashed central sightline from Earth to Moon
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx + ux * (earthR + 3), cy + uy * (earthR + 3));
      ctx.lineTo(mx - ux * (moonR + 4), my - uy * (moonR + 4));
      ctx.stroke();
      ctx.setLineDash([]);

      // Angle arc showing elongation angle θ from Sun line (+X) to Moon
      if (normAngle > 6 && normAngle < 354) {
        ctx.beginPath();
        ctx.arc(cx, cy, earthR + 18, 0, -phi, true);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // 7. Earth at the Center (with Day/Night halves & subtle landmasses)
    // Atmospheric glow
    const earthGlow = ctx.createRadialGradient(cx, cy, earthR * 0.85, cx, cy, earthR * 1.45);
    earthGlow.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    earthGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = earthGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, earthR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Clip to Earth disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
    ctx.clip();

    // Base ocean
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(cx - earthR, cy - earthR, earthR * 2, earthR * 2);

    // Polar view stylized continents
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(cx - earthR * 0.25, cy - earthR * 0.35, earthR * 0.34, earthR * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + earthR * 0.32, cy + earthR * 0.12, earthR * 0.32, earthR * 0.28, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - earthR * 0.38, cy + earthR * 0.32, earthR * 0.22, earthR * 0.16, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // North Pole ice cap
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, earthR * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Earth Night Half (left half always dark away from Sun!)
    ctx.fillStyle = 'rgba(7, 11, 20, 0.68)';
    ctx.fillRect(cx - earthR - 2, cy - earthR - 2, earthR + 2, earthR * 2 + 4);

    // Subtle day-side sunlight sheen
    const daySheen = ctx.createLinearGradient(cx, cy, cx + earthR, cy);
    daySheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
    daySheen.addColorStop(1, 'rgba(254, 243, 199, 0.26)');
    ctx.fillStyle = daySheen;
    ctx.fillRect(cx, cy - earthR, earthR, earthR * 2);
    ctx.restore();

    // Earth border
    ctx.beginPath();
    ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Earth label
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Earth', cx, cy + earthR + 7);

    // Optional Local Solar Clock Markers around Earth (Noon, 6 PM, Midnight, 6 AM)
    if (showClockMarkers) {
      const clockR = earthR + 26;
      const markers = [
        { deg: 0, text: 'Noon' },
        { deg: 90, text: '6 PM' },
        { deg: 180, text: 'Midnight' },
        { deg: 270, text: '6 AM' },
      ];
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#94A3B8';
      markers.forEach((m) => {
        const r = (m.deg * Math.PI) / 180;
        const tx = cx + clockR * Math.cos(r);
        const ty = cy - clockR * Math.sin(r);
        ctx.textAlign = m.deg === 0 ? 'left' : m.deg === 180 ? 'right' : 'center';
        ctx.textBaseline = m.deg === 90 ? 'bottom' : m.deg === 270 ? 'top' : 'middle';
        ctx.fillText(m.text, tx, ty + (m.deg === 270 ? 12 : 0));
      });
    }

    // 8. THE DRAGGABLE MOON ON ORBIT
    // Always: RIGHT half sunlit (facing Sun), LEFT half dark!
    if (interactive && (isDragging || isHoveringMoon)) {
      ctx.beginPath();
      ctx.arc(mx, my, moonR + 10, 0, Math.PI * 2);
      ctx.fillStyle = isDragging ? 'rgba(245, 158, 11, 0.22)' : 'rgba(245, 158, 11, 0.13)';
      ctx.fill();
    }

    // Outer drag ring
    ctx.beginPath();
    ctx.arc(mx, my, moonR + 4, 0, Math.PI * 2);
    ctx.strokeStyle = isDragging
      ? 'rgba(251, 191, 36, 0.95)'
      : interactive
      ? 'rgba(251, 191, 36, 0.45)'
      : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = isDragging ? 2 : 1.25;
    ctx.stroke();

    // Moon dark base (LEFT half in shadow)
    ctx.beginPath();
    ctx.arc(mx, my, moonR, 0, Math.PI * 2);
    ctx.fillStyle = '#1E293B';
    ctx.fill();

    // Moon sunlit half (ALWAYS the RIGHT half facing the Sun!)
    ctx.beginPath();
    ctx.arc(mx, my, moonR, -Math.PI / 2, Math.PI / 2, false);
    ctx.closePath();
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();

    // Crisp golden sunlight rim on right hemisphere
    ctx.beginPath();
    ctx.arc(mx, my, moonR, -Math.PI / 2, Math.PI / 2, false);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Moon Sightline Bisector (shows WHICH half of the Moon Earth can see!)
    if (showSightline) {
      const ux = (mx - cx) / orbitR;
      const uy = (my - cy) / orbitR;
      const px = -uy;
      const py = ux;

      // Cyan dividing line across Moon perpendicular to Earth sightline
      const ext = moonR + 9;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - px * ext, my - py * ext);
      ctx.lineTo(mx + px * ext, my + py * ext);
      ctx.stroke();

      // Cyan arc highlighting the half facing Earth
      const toEarthAngle = Math.atan2(cy - my, cx - mx);
      ctx.beginPath();
      ctx.arc(mx, my, moonR + 1.5, toEarthAngle - Math.PI / 2, toEarthAngle + Math.PI / 2, false);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Tiny near-side marker dot facing Earth (demonstrates tidal locking!)
      const dotX = mx + Math.cos(toEarthAngle) * (moonR * 0.62);
      const dotY = my + Math.sin(toEarthAngle) * (moonR * 0.62);
      ctx.beginPath();
      ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0284C7';
      ctx.fill();
    }

    // Subtle "Drag me" prompt before first interaction
    if (interactive && !hasInteracted && !isDragging) {
      const tipX = mx;
      const tipY = my - moonR - 18;
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const txt = 'Drag Moon';
      const tw = ctx.measureText(txt).width;
      const bx = Math.max(8, Math.min(w - tw - 24, tipX - tw / 2 - 8));
      const by = Math.max(8, tipY - 12);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.92)';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw + 16, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#070B14';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, bx + 8, by + 11);
    }

    ctx.restore();
  }, [
    dims,
    angleDeg,
    showSightline,
    showEarthShadow,
    showClockMarkers,
    audienceMode,
    interactive,
    showPhaseLabels,
    hasInteracted,
    isDragging,
    isHoveringMoon,
    getGeometry,
  ]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[340px] sm:min-h-[420px]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ width: '100%', height: '100%', touchAction: 'none' }}
        className={`block rounded-xl ${
          interactive
            ? isDragging
              ? 'cursor-grabbing'
              : isHoveringMoon
              ? 'cursor-grab'
              : 'cursor-crosshair'
            : 'cursor-default'
        }`}
        aria-label="Interactive top-down view of the Moon orbiting Earth. Drag to move the Moon around its orbit."
      />
    </div>
  );
};
