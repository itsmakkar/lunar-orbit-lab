import React, { useState } from 'react';
import { Check, RotateCw } from 'lucide-react';
import { AudienceMode } from '../utils/lunarMath';

interface WhyItHappensViewProps {
  audienceMode: AudienceMode;
  onJumpToFullMoon: () => void;
}

const LAMP_STEPS = [
  {
    id: 'step1',
    title: 'Set up the "Sun"',
    detail: 'Place one lamp (shade off) or a bright flashlight at eye level in a dimmed room.',
  },
  {
    id: 'step2',
    title: 'Become "Earth"',
    detail: 'Have your child stand about 2 meters away facing the lamp. Their head is planet Earth!',
  },
  {
    id: 'step3',
    title: 'Hold the "Moon" at arm’s length',
    detail: 'Hold a white foam ball, tennis ball, or orange straight out toward the lamp. Look at the side facing their eyes: it’s completely dark—that’s a New Moon!',
  },
  {
    id: 'step4',
    title: 'Spin slowly to the left (counterclockwise)',
    detail: 'Turn 90° left: half of the ball facing them lights up (First Quarter!). Turn 180° away from the lamp and lift the ball slightly above their head’s shadow: FULL MOON!',
  },
  {
    id: 'step5',
    title: 'Try a Lunar Eclipse on purpose!',
    detail: 'At Full Moon, lower the ball right into the shadow of their own head—boom, that’s a real Lunar Eclipse, and it proves why phases are NOT caused by Earth’s shadow!',
  },
];

export const WhyItHappensView: React.FC<WhyItHappensViewProps> = ({
  audienceMode,
  onJumpToFullMoon,
}) => {
  // Interactive Orbit Tilt state (0° flat vs real 5.1° tilt)
  const [orbitTiltDeg, setOrbitTiltDeg] = useState<number>(5.1);
  // Interactive Tidal Locking demo step (0..3 -> 0°, 90°, 180°, 270°)
  const [lockStep, setLockStep] = useState<number>(0);
  const [isTidallyLocked, setIsTidallyLocked] = useState<boolean>(true);
  // Home experiment checklist state
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Side-view eclipse geometry: at 0° tilt, Full Moon sits inside Earth's shadow cone
  const isInShadow = orbitTiltDeg < 1.3;
  // Vertical offset of Moon at Full Moon position (left side of side-view SVG)
  const fullMoonOffsetY = -(orbitTiltDeg / 6) * 44;
  const newMoonOffsetY = (orbitTiltDeg / 6) * 44;

  // Tidal locking SVG geometry
  const lockAngles = [0, 90, 180, 270];
  const currentLockAngle = lockAngles[lockStep];
  const lockRad = (currentLockAngle * Math.PI) / 180;
  const lx = 150 + 82 * Math.cos(lockRad);
  const ly = 120 - 82 * Math.sin(lockRad);
  // If tidally locked, the crater flag always points toward Earth (angle = currentLockAngle + 180°)
  // If NOT rotating at all, the flag stays pointing left (180°) the entire orbit!
  const flagAngleDeg = isTidallyLocked ? currentLockAngle + 180 : 180;
  const flagRad = (flagAngleDeg * Math.PI) / 180;

  return (
    <div className="space-y-8">
      {/* Big Question 1: Why isn't it Earth's Shadow? (Interactive Side-View Tilt) */}
      <section className="bg-[#0F1624] border border-slate-800 rounded-xl p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono text-amber-400">
              Big Question 01 · Myth Buster
            </div>
            <h2 className="text-2xl font-semibold text-slate-50 tracking-tight">
              Wait—why isn’t it Earth’s shadow?
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {audienceMode === 'kid'
                ? 'Almost everyone guesses Earth’s shadow causes the Moon’s phases—even grown-ups! Here’s the secret: the Moon’s orbit is tilted like a slightly crooked hula hoop (about 5°). So during most Full Moons, the Moon flies just above or below Earth’s shadow!'
                : 'A common misconception attributes lunar phases to Earth’s umbra. In reality, the Moon’s orbital plane is inclined 5.14° relative to the ecliptic, so at most oppositions the Moon clears Earth’s shadow cone entirely.'}
            </p>

            {/* Interactive Tilt Slider */}
            <div className="bg-[#0A101C] border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="tilt-slider" className="font-medium text-slate-200">
                  Moon’s Orbit Tilt (Side View)
                </label>
                <span className="font-mono tabular-nums font-semibold text-amber-300">
                  {orbitTiltDeg.toFixed(1)}°
                </span>
              </div>
              <input
                id="tilt-slider"
                type="range"
                min={0}
                max={6}
                step={0.1}
                value={orbitTiltDeg}
                onChange={(e) => setOrbitTiltDeg(parseFloat(e.target.value))}
                className="w-full lunar-slider"
              />
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setOrbitTiltDeg(0)}
                  className="text-slate-400 hover:text-slate-100 underline underline-offset-4 cursor-pointer"
                >
                  Flatten to 0° (Eclipse!)
                </button>
                <button
                  type="button"
                  onClick={() => setOrbitTiltDeg(5.1)}
                  className="text-amber-400 hover:text-amber-300 underline underline-offset-4 cursor-pointer"
                >
                  Real Orbit (5.1°)
                </button>
              </div>
              <p className="text-xs leading-relaxed pt-1 border-t border-slate-800/80 text-slate-300">
                {isInShadow ? (
                  <strong className="text-rose-400 font-medium">
                    Lunar Eclipse! At 0° tilt, the Full Moon passes straight into Earth’s shadow and glows coppery red.
                  </strong>
                ) : (
                  <strong className="text-emerald-400 font-medium">
                    No Eclipse! Because of the {orbitTiltDeg.toFixed(1)}° tilt, sunlight sails right past Earth and lights up the Full Moon.
                  </strong>
                )}
              </p>
            </div>
          </div>

          {/* Interactive Side-View SVG */}
          <div className="lg:col-span-7 bg-[#070B14] border border-slate-800 rounded-xl p-4">
            <svg
              viewBox="0 0 560 240"
              className="w-full h-auto block"
              role="img"
              aria-label="Side view showing how the 5.1 degree tilt of the Moon's orbit keeps the Full Moon outside Earth's shadow most months"
            >
              {/* Sunlight rays from right */}
              {[45, 85, 120, 155, 195].map((y) => (
                <line
                  key={y}
                  x1="540"
                  y1={y}
                  x2="25"
                  y2={y}
                  stroke="rgba(251, 191, 36, 0.16)"
                  strokeWidth="1.2"
                />
              ))}

              {/* Sun arc on right */}
              <circle cx="640" cy="120" r="105" fill="#FBBF24" />
              <text
                x="512"
                y="26"
                fill="#FDE68A"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                textAnchor="end"
              >
                SUNLIGHT ←
              </text>

              {/* Earth's Shadow Cone extending left */}
              <polygon
                points="280,96 40,104 40,136 280,144"
                fill="rgba(30, 41, 59, 0.72)"
                stroke="rgba(148, 163, 184, 0.35)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x="155"
                y="124"
                fill="#94A3B8"
                fontSize="10.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
                textAnchor="middle"
              >
                Earth’s Shadow Cone
              </text>

              {/* Tilted Moon Orbit Plane (edge-on line) */}
              <line
                x1="100"
                y1={120 + fullMoonOffsetY}
                x2="460"
                y2={120 + newMoonOffsetY}
                stroke="#38BDF8"
                strokeWidth="1.75"
                strokeDasharray="5 5"
              />

              {/* Earth in center */}
              <circle cx="280" cy="120" r="24" fill="#1D4ED8" stroke="#7DD3FC" strokeWidth="1.5" />
              <path d="M 280 96 A 24 24 0 0 0 280 144 Z" fill="rgba(7, 11, 20, 0.65)" />
              <text
                x="280"
                y="162"
                fill="#E2E8F0"
                fontSize="11.5"
                fontWeight="600"
                textAnchor="middle"
              >
                Earth
              </text>

              {/* Full Moon on Left */}
              <circle
                cx="100"
                cy={120 + fullMoonOffsetY}
                r="13"
                fill={isInShadow ? '#991B1B' : '#FEF3C7'}
                stroke={isInShadow ? '#F87171' : '#F59E0B'}
                strokeWidth="1.5"
              />
              <text
                x="100"
                y={120 + fullMoonOffsetY - 20}
                fill={isInShadow ? '#FCA5A5' : '#FEF3C7'}
                fontSize="11"
                fontWeight="600"
                textAnchor="middle"
              >
                {isInShadow ? 'Lunar Eclipse!' : 'Full Moon (In Sunlight)'}
              </text>

              {/* New Moon on Right */}
              <circle
                cx="460"
                cy={120 + newMoonOffsetY}
                r="13"
                fill="#1E293B"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
              <path
                d={`M 460 ${120 + newMoonOffsetY - 13} A 13 13 0 0 1 460 ${120 + newMoonOffsetY + 13} Z`}
                fill="#FEF3C7"
              />
              <text
                x="460"
                y={120 + newMoonOffsetY + 28}
                fill="#CBD5E1"
                fontSize="11"
                textAnchor="middle"
              >
                New Moon
              </text>
            </svg>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/70 text-xs text-slate-400">
              <span>Side-on view (not to scale — Earth &amp; Moon are enlarged for clarity)</span>
              <button
                type="button"
                onClick={onJumpToFullMoon}
                className="text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
              >
                Inspect Full Moon in Live Orbit →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Big Question 2 & 3 Split: Tidal Locking + Lamp & Ball Home Experiment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Big Question 2: Tidal Locking */}
        <section className="lg:col-span-6 bg-[#0F1624] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs font-mono text-sky-400">
              Big Question 02 · Tidal Locking
            </div>
            <h3 className="text-xl font-semibold text-slate-50">
              Why do we always see the same face of the Moon?
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {audienceMode === 'kid'
                ? 'The Moon actually DOES spin! It takes 27.3 days to spin once around—the exact same time it takes to orbit Earth once. Watch the orange flag below as you step around the orbit!'
                : 'Synchronous rotation (tidal locking) means the Moon’s sidereal rotation period matches its 27.32-day orbital period, keeping the near side permanently oriented toward Earth.'}
            </p>
          </div>

          <div className="bg-[#070B14] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <svg
              viewBox="0 0 300 240"
              className="w-56 h-44 shrink-0"
              role="img"
              aria-label="Diagram comparing tidally locked Moon rotation with a non-rotating Moon"
            >
              <circle
                cx="150"
                cy="120"
                r="82"
                fill="none"
                stroke="#334155"
                strokeDasharray="4 4"
                strokeWidth="1.5"
              />
              {/* Earth */}
              <circle cx="150" cy="120" r="22" fill="#1D4ED8" stroke="#7DD3FC" strokeWidth="1.5" />
              <text x="150" y="124" fill="#F8FAFC" fontSize="10" fontWeight="600" textAnchor="middle">
                Earth
              </text>

              {/* Moon */}
              <circle cx={lx} cy={ly} r="15" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              {/* Orange flag arrow on Moon surface */}
              <line
                x1={lx}
                y1={ly}
                x2={lx + Math.cos(flagRad) * 24}
                y2={ly - Math.sin(flagRad) * 24}
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx={lx + Math.cos(flagRad) * 24}
                cy={ly - Math.sin(flagRad) * 24}
                r="4"
                fill="#F59E0B"
              />
            </svg>

            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-1 p-1 bg-[#0F1624] border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setIsTidallyLocked(true)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    isTidallyLocked
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Real Moon (Spins)
                </button>
                <button
                  type="button"
                  onClick={() => setIsTidallyLocked(false)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    !isTidallyLocked
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  No Spin
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-300">
                {isTidallyLocked
                  ? 'Notice the orange flag ALWAYS points straight at Earth because the Moon rotates 90° each quarter-orbit!'
                  : 'If the Moon didn’t spin at all, the orange flag would face away from Earth half the month and we’d see the far side!'}
              </p>

              <button
                type="button"
                onClick={() => setLockStep((s) => (s + 1) % 4)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Move 1/4 Orbit ({currentLockAngle}°)</span>
              </button>
            </div>
          </div>
        </section>

        {/* Big Question 3: Hands-On Parent-Child Lamp & Ball Experiment */}
        <section className="lg:col-span-6 bg-[#0F1624] border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-amber-400">
              Try It Together · 2-Minute Living Room Lab
            </div>
            <h3 className="text-xl font-semibold text-slate-50">
              The Lamp &amp; Ball Experiment
            </h3>
            <p className="text-sm text-slate-400">
              Grab any lamp and a ball (or an orange!) and check off each step with your 10-year-old.
            </p>
          </div>

          <ol className="space-y-2.5">
            {LAMP_STEPS.map((step, index) => {
              const checked = !!completedSteps[step.id];
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                      checked
                        ? 'bg-emerald-950/25 border-emerald-700/50'
                        : 'bg-[#0A101C] border-slate-800/90 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 text-xs font-mono ${
                        checked
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {checked ? <Check className="w-3.5 h-3.5" /> : index + 1}
                    </span>
                    <span className="space-y-0.5">
                      <span
                        className={`block text-sm font-medium ${
                          checked ? 'text-emerald-200 line-through' : 'text-slate-100'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="block text-xs leading-relaxed text-slate-400">
                        {step.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
};
