import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MOON_PHASES } from '../data/moonPhases';
import {
  AudienceMode,
  getIlluminationFraction,
  getSkySchedule,
  Hemisphere,
} from '../utils/lunarMath';
import { MiniMoonSvg } from './MoonViewCanvas';

interface AllPhasesViewProps {
  currentPhaseId: string;
  hemisphere: Hemisphere;
  audienceMode: AudienceMode;
  onSelectPhase: (angleDeg: number) => void;
}

export const AllPhasesView: React.FC<AllPhasesViewProps> = ({
  currentPhaseId,
  hemisphere,
  audienceMode,
  onSelectPhase,
}) => {
  return (
    <div className="space-y-8">
      {/* Memory Trick Banner */}
      <section className="bg-[#0F1624] border border-slate-800 rounded-xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-2xl font-semibold text-slate-50 tracking-tight">
              The 29.5-Day Lunar Cycle at a Glance
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 max-w-2xl">
              {audienceMode === 'kid'
                ? 'Every month, the Moon loops around Earth through these 8 shapes in the exact same order. Click any Moon below to jump straight to that spot in space!'
                : 'One synodic month spans 29.53 days as the Moon completes 360° of solar elongation. Select any phase below to inspect its orbital geometry and local sky schedule.'}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#0A101C] border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-400">
              {hemisphere === 'north'
                ? 'Easy Memory Trick: The "D-O-C" Rule (Northern Hemisphere)'
                : 'Easy Memory Trick: The "C-O-D" Rule (Southern Hemisphere)'}
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {hemisphere === 'north' ? (
                <>
                  Shaped like a <strong className="text-slate-100">D</strong> (lit on right) = <strong className="text-amber-300">Waxing</strong> (growing).
                  Full circle <strong className="text-slate-100">O</strong> = <strong className="text-amber-300">Full</strong>.
                  Shaped like a <strong className="text-slate-100">C</strong> (lit on left) = <strong className="text-sky-300">Waning</strong> (shrinking).
                </>
              ) : (
                <>
                  Shaped like a <strong className="text-slate-100">C</strong> (lit on left) = <strong className="text-amber-300">Waxing</strong> (growing).
                  Full circle <strong className="text-slate-100">O</strong> = <strong className="text-amber-300">Full</strong>.
                  Shaped like a <strong className="text-slate-100">D</strong> (lit on right) = <strong className="text-sky-300">Waning</strong> (shrinking).
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 8-Phase Responsive Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {MOON_PHASES.map((phase, idx) => {
          const illumPct = Math.round(getIlluminationFraction(phase.canonicalAngle) * 100);
          const schedule = getSkySchedule(phase.canonicalAngle);
          const isCurrent = phase.id === currentPhaseId;

          return (
            <article
              key={phase.id}
              className={`bg-[#0F1624] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                isCurrent
                  ? 'border-amber-400/70 bg-[#131C2E]'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono tabular-nums text-slate-400">
                      0{idx + 1}. {phase.dayRange} · {illumPct}% lit
                    </div>
                    <h3 className="text-lg font-semibold text-slate-50 mt-0.5">
                      {phase.name}
                    </h3>
                  </div>
                  <MiniMoonSvg
                    angleDeg={phase.canonicalAngle}
                    hemisphere={hemisphere}
                    size={48}
                  />
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  {audienceMode === 'kid' ? phase.kidSummary : phase.adultSummary}
                </p>

                <div className="text-xs text-slate-400 pt-2 border-t border-slate-800/80 space-y-1">
                  <div>
                    <span className="text-slate-500">Best seen: </span>
                    <span className="text-slate-300">{schedule.bestViewingWindow}</span>
                  </div>
                  <div className="font-mono tabular-nums text-slate-400">
                    Rise {schedule.rise} · Set {schedule.set}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPhase(phase.canonicalAngle)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0A101C] border border-slate-700 text-slate-100 hover:border-amber-400/70 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open in Live Orbit</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
};
