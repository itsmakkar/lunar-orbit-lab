import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { MOON_PHASES, PHASE_MAP } from './data/moonPhases';
import {
  angleToDay,
  AudienceMode,
  dayToAngle,
  getIlluminationFraction,
  getPhaseIdFromAngle,
  getSkySchedule,
  getTodaysMoonAngle,
  Hemisphere,
  normalizeAngle,
  SYNODIC_MONTH_DAYS,
} from './utils/lunarMath';
import { OrbitCanvas } from './components/OrbitCanvas';
import { MiniMoonSvg, MoonViewCanvas } from './components/MoonViewCanvas';
import { PhaseExplainer } from './components/PhaseExplainer';
import { AllPhasesView } from './components/AllPhasesView';
import { WhyItHappensView } from './components/WhyItHappensView';
import { MoonQuizView } from './components/MoonQuizView';

type ActiveTab = 'explore' | 'phases' | 'why' | 'quiz';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'explore', label: 'Explore' },
  { id: 'phases', label: 'All 8 Phases' },
  { id: 'why', label: 'Why It Happens' },
  { id: 'quiz', label: 'Moon Missions' },
];

const PLAYBACK_SPEEDS = [
  { label: '0.5×', degPerSec: 12 },
  { label: '1×', degPerSec: 26 },
  { label: '2×', degPerSec: 54 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('kid');
  const [hemisphere, setHemisphere] = useState<Hemisphere>('north');

  // Start at a friendly, visually clear Waxing Gibbous / First Quarter-ish angle (~115°)
  // or today's real moon angle — let's default to 118° if today is near New Moon so the first screen immediately pops!
  const [angleDeg, setAngleDeg] = useState<number>(() => {
    const today = getTodaysMoonAngle();
    // If today happens to be very dark (New Moon), still honor today's real phase!
    return today;
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Interactive visualiser overlay toggles
  const [showSightline, setShowSightline] = useState(true);
  const [showEarthShadow, setShowEarthShadow] = useState(false);
  const [showClockMarkers, setShowClockMarkers] = useState(false);
  const [showLandmarks, setShowLandmarks] = useState(false);

  const [todayNotice, setTodayNotice] = useState<string | null>(null);

  // Smooth orbit playback animation loop
  const lastFrameRef = useRef<number | null>(null);
  const speedDegPerSec = PLAYBACK_SPEEDS[speedIdx].degPerSec;

  useEffect(() => {
    if (!isPlaying || activeTab !== 'explore') {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
        setAngleDeg((prev) => normalizeAngle(prev + speedDegPerSec * dt));
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speedDegPerSec, activeTab]);

  // Smooth jump helper when clicking a phase or "Today's Moon"
  const animateToAngle = useCallback((targetDeg: number) => {
    setIsPlaying(false);
    setHasInteracted(true);
    setAngleDeg(normalizeAngle(targetDeg));
  }, []);

  const handleJumpToToday = useCallback(() => {
    const todayAngle = getTodaysMoonAngle();
    setActiveTab('explore');
    animateToAngle(todayAngle);
    const todayPhase = PHASE_MAP[getPhaseIdFromAngle(todayAngle)];
    const formattedDate = new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    setTodayNotice(`Showing today (${formattedDate}): ${todayPhase.name}`);
  }, [animateToAngle]);

  // Clear today notice after user drags or changes angle manually
  const handleManualAngleChange = useCallback((deg: number) => {
    setIsPlaying(false);
    setHasInteracted(true);
    setTodayNotice(null);
    setAngleDeg(normalizeAngle(deg));
  }, []);

  const stepByDays = useCallback((daysDelta: number) => {
    setIsPlaying(false);
    setHasInteracted(true);
    setTodayNotice(null);
    setAngleDeg((prev) => {
      const currentDay = angleToDay(prev);
      const nextDay = (currentDay + daysDelta + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
      return dayToAngle(nextDay);
    });
  }, []);

  // Keyboard shortcuts for smooth desktop exploration
  useEffect(() => {
    if (activeTab !== 'explore') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
        setHasInteracted(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepByDays(e.shiftKey ? 3 : 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepByDays(e.shiftKey ? -3 : -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, stepByDays]);

  const currentPhaseId = useMemo(() => getPhaseIdFromAngle(angleDeg), [angleDeg]);
  const currentPhase = PHASE_MAP[currentPhaseId];
  const dayInCycle = useMemo(() => angleToDay(angleDeg), [angleDeg]);
  const illuminationPct = useMemo(() => getIlluminationFraction(angleDeg) * 100, [angleDeg]);
  const schedule = useMemo(() => getSkySchedule(angleDeg), [angleDeg]);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 1 row, 3 zones (Brand — 4 Nav Links — 1 Primary Action) */}
      <header className="border-b border-slate-800/90 bg-[#070B14]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="font-display text-lg font-bold tracking-tight text-slate-50 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lunar Orbit Lab
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-amber-400 text-slate-50'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleJumpToToday}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Today’s Moon
            </button>
          </div>
        </div>

        {/* Mobile navigation row (clean single-line scrollable strip under 768px) */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-800/80 px-4 flex items-center gap-5 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-amber-400 text-slate-50'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Workspace Toolbar: Audience Mode + Hemisphere + Live Context */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-800/70">
          <div className="flex flex-wrap items-center gap-3">
            {/* Audience Mode Segmented Control */}
            <div
              role="group"
              aria-label="Explanation style"
              className="inline-flex items-center p-1 bg-[#0F1624] border border-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setAudienceMode('kid')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  audienceMode === 'kid'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Kid Guide (Age 10)
              </button>
              <button
                type="button"
                onClick={() => setAudienceMode('adult')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  audienceMode === 'adult'
                    ? 'bg-slate-200 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Deep Astronomy
              </button>
            </div>

            {/* Hemisphere Segmented Control */}
            <div
              role="group"
              aria-label="Observer hemisphere"
              className="inline-flex items-center p-1 bg-[#0F1624] border border-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setHemisphere('north')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hemisphere === 'north'
                    ? 'bg-slate-800 text-slate-100 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Northern Sky
              </button>
              <button
                type="button"
                onClick={() => setHemisphere('south')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hemisphere === 'south'
                    ? 'bg-slate-800 text-slate-100 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Southern Sky
              </button>
            </div>
          </div>

          {/* Clean Unboxed Status Metadata */}
          <div className="text-xs font-mono tabular-nums text-slate-400 flex items-center gap-2">
            {todayNotice ? (
              <span className="text-amber-300 font-sans font-medium">{todayNotice}</span>
            ) : (
              <>
                <span className="text-slate-200 font-sans font-medium">{currentPhase.name}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Day {dayInCycle.toFixed(1)} of 29.5</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-amber-300">{Math.round(illuminationPct)}% lit</span>
              </>
            )}
          </div>
        </div>

        {/* Active View Content */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            {/* Two-Zone Interactive Sandbox Stage */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Zone (7 cols): Interactive Space View Orbit Canvas */}
              <div className="lg:col-span-7 bg-[#0F1624] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h1 className="text-lg sm:text-xl font-semibold text-slate-50 tracking-tight">
                      Space View — Drag the Moon Around Earth
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {audienceMode === 'kid'
                        ? 'Notice the Sun ALWAYS lights up the right half of the Moon. The blue line shows the half we can see from Earth!'
                        : 'Top-down north ecliptic pole projection. Sunlight illuminates the sunward hemisphere continuously; phase depends strictly on viewing angle.'}
                    </p>
                  </div>
                </div>

                {/* Canvas Container */}
                <div className="flex-1 min-h-[360px] sm:min-h-[430px] rounded-xl overflow-hidden border border-slate-800/80 bg-[#070B14]">
                  <OrbitCanvas
                    angleDeg={angleDeg}
                    onAngleChange={handleManualAngleChange}
                    showSightline={showSightline}
                    showEarthShadow={showEarthShadow}
                    showClockMarkers={showClockMarkers}
                    audienceMode={audienceMode}
                    hasInteracted={hasInteracted}
                    onInteractStart={() => setHasInteracted(true)}
                  />
                </div>

                {/* Visual Layer Toggles */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSightline((v) => !v)}
                      aria-pressed={showSightline}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        showSightline
                          ? 'bg-sky-950/50 border-sky-500/60 text-sky-200'
                          : 'bg-[#0A101C] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Earth’s Sightline: {showSightline ? 'On' : 'Off'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowEarthShadow((v) => !v)}
                      aria-pressed={showEarthShadow}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        showEarthShadow
                          ? 'bg-slate-800 border-slate-600 text-slate-100'
                          : 'bg-[#0A101C] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Earth’s Shadow: {showEarthShadow ? 'On' : 'Off'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowClockMarkers((v) => !v)}
                      aria-pressed={showClockMarkers}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        showClockMarkers
                          ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                          : 'bg-[#0A101C] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Earth Clock: {showClockMarkers ? 'On' : 'Off'}
                    </button>
                  </div>

                  <span className="text-xs text-slate-500 hidden sm:inline">
                    Tip: Use ← / → arrow keys or Space to play
                  </span>
                </div>
              </div>

              {/* Right Zone (5 cols): Live View from Earth + Playback Controls */}
              <div className="lg:col-span-5 bg-[#0F1624] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-slate-50 tracking-tight">
                      View from Earth
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {hemisphere === 'north'
                        ? 'Looking south from the Northern Hemisphere'
                        : 'Looking north from the Southern Hemisphere'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLandmarks((v) => !v)}
                    aria-pressed={showLandmarks}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showLandmarks
                        ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                        : 'bg-[#0A101C] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Craters &amp; Seas
                  </button>
                </div>

                {/* Live Photorealistic Shaded Moon Disc */}
                <div className="flex flex-col items-center justify-center py-2">
                  <MoonViewCanvas
                    angleDeg={angleDeg}
                    hemisphere={hemisphere}
                    showLandmarks={showLandmarks}
                    audienceMode={audienceMode}
                    size={238}
                  />
                  <div className="text-center mt-2 space-y-1">
                    <div className="text-2xl font-display font-semibold text-slate-50 tracking-tight">
                      {currentPhase.name}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-400">
                      <span className="text-amber-300 font-medium">
                        {Math.round(illuminationPct)}% illuminated
                      </span>
                      <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
                      <span>Day {dayInCycle.toFixed(1)} of 29.5</span>
                    </div>
                  </div>
                </div>

                {/* Orbit Scrubber & Playback Deck */}
                <div className="bg-[#0A101C] border border-slate-800/90 rounded-xl p-4 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="lunar-day-slider" className="font-medium text-slate-300">
                        Moon Cycle Timeline
                      </label>
                      <span className="font-mono tabular-nums text-amber-300">
                        Day {dayInCycle.toFixed(1)} / 29.5 days
                      </span>
                    </div>
                    <input
                      id="lunar-day-slider"
                      type="range"
                      min={0}
                      max={SYNODIC_MONTH_DAYS}
                      step={0.05}
                      value={dayInCycle}
                      onChange={(e) => handleManualAngleChange(dayToAngle(parseFloat(e.target.value)))}
                      className="w-full lunar-slider"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500">
                      <span>New</span>
                      <span>1st Qtr</span>
                      <span>Full</span>
                      <span>3rd Qtr</span>
                      <span>New</span>
                    </div>
                  </div>

                  {/* Playback Transport Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepByDays(-1)}
                        aria-label="Step back 1 day"
                        className="p-2 rounded-lg bg-[#0F1624] border border-slate-800 text-slate-300 hover:text-slate-50 hover:border-slate-600 transition-colors cursor-pointer"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying((p) => !p);
                          setHasInteracted(true);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            <span>Pause Orbit</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Play Orbit</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => stepByDays(1)}
                        aria-label="Step forward 1 day"
                        className="p-2 rounded-lg bg-[#0F1624] border border-slate-800 text-slate-300 hover:text-slate-50 hover:border-slate-600 transition-colors cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Speed Selector */}
                    <div
                      role="group"
                      aria-label="Orbit playback speed"
                      className="inline-flex items-center p-0.5 bg-[#0F1624] border border-slate-800 rounded-lg"
                    >
                      {PLAYBACK_SPEEDS.map((sp, i) => (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => setSpeedIdx(i)}
                          className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                            speedIdx === i
                              ? 'bg-slate-800 text-amber-300 font-semibold'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-Width 8-Phase Quick-Jump Strip */}
            <section
              aria-label="Jump to any of the 8 moon phases"
              className="bg-[#0F1624] border border-slate-800 rounded-xl p-3"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {MOON_PHASES.map((phase) => {
                  const isActive = phase.id === currentPhaseId;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => animateToAngle(phase.canonicalAngle)}
                      className={`flex items-center lg:flex-col lg:justify-center gap-2.5 lg:gap-1.5 px-3 py-2.5 rounded-lg border text-left lg:text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/12 border-amber-400/70 text-amber-200'
                          : 'bg-[#0A101C] border-slate-800/80 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                      }`}
                    >
                      <MiniMoonSvg
                        angleDeg={phase.canonicalAngle}
                        hemisphere={hemisphere}
                        size={30}
                      />
                      <span className="text-xs font-medium leading-tight whitespace-nowrap truncate max-w-full">
                        {phase.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dual-Audience Live Explanation & Sky Times Deck */}
            <PhaseExplainer
              phase={currentPhase}
              audienceMode={audienceMode}
              hemisphere={hemisphere}
              angleDeg={angleDeg}
              dayInCycle={dayInCycle}
              illuminationPct={illuminationPct}
              schedule={schedule}
            />
          </div>
        )}

        {activeTab === 'phases' && (
          <AllPhasesView
            currentPhaseId={currentPhaseId}
            hemisphere={hemisphere}
            audienceMode={audienceMode}
            onSelectPhase={(deg) => {
              setActiveTab('explore');
              animateToAngle(deg);
            }}
          />
        )}

        {activeTab === 'why' && (
          <WhyItHappensView
            audienceMode={audienceMode}
            onJumpToFullMoon={() => {
              setActiveTab('explore');
              setShowEarthShadow(true);
              animateToAngle(180);
            }}
          />
        )}

        {activeTab === 'quiz' && (
          <MoonQuizView
            hemisphere={hemisphere}
            audienceMode={audienceMode}
          />
        )}
      </main>

      {/* Quiet, Clean Footer */}
      <footer className="border-t border-slate-800/80 mt-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Lunar Orbit Lab · Synodic cycle: 29.53 days · Scale exaggerated for orbital clarity
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('why')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Lamp &amp; Ball Home Lab
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Moon Missions Quiz
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
