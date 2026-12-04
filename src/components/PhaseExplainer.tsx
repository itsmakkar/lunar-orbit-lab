import React from 'react';
import { MoonPhaseInfo } from '../data/moonPhases';
import { AudienceMode, Hemisphere, SkySchedule } from '../utils/lunarMath';

interface PhaseExplainerProps {
  phase: MoonPhaseInfo;
  audienceMode: AudienceMode;
  hemisphere: Hemisphere;
  angleDeg: number;
  dayInCycle: number;
  illuminationPct: number;
  schedule: SkySchedule;
}

export const PhaseExplainer: React.FC<PhaseExplainerProps> = ({
  phase,
  audienceMode,
  hemisphere,
  angleDeg,
  dayInCycle,
  illuminationPct,
  schedule,
}) => {
  const shapeCue = hemisphere === 'north' ? phase.shapeCueNorth : phase.shapeCueSouth;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Primary explanation panel */}
      <div className="lg:col-span-7 bg-[#0F1624] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800/80 pb-4">
            <h2 className="text-2xl font-semibold text-slate-50 tracking-tight">
              {phase.name}
            </h2>
            <p className="text-xs font-mono tabular-nums text-slate-400">
              <span>{phase.dayRange}</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
              <span>{phase.directionLabel}</span>
            </p>
          </div>

          {audienceMode === 'kid' ? (
            <div className="space-y-5">
              <p className="text-base leading-relaxed text-slate-200">
                {phase.kidSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="bg-[#0A101C] border border-slate-800/90 rounded-lg p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold text-amber-400">
                    Picture It Like This
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {phase.kidAnalogy}
                  </p>
                </div>

                <div className="bg-[#0A101C] border border-slate-800/90 rounded-lg p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold text-sky-400">
                    Parent Conversation Prompt
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {phase.kidParentTip}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-slate-200">
                {phase.adultSummary}
              </p>
              <p className="text-sm leading-relaxed text-slate-400">
                {phase.adultMechanics}
              </p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            <strong className="font-medium text-slate-200">Did you know?</strong>{' '}
            {phase.funFact}
          </span>
        </div>
      </div>

      {/* Live sky schedule & quantitative telemetry */}
      <div className="lg:col-span-5 bg-[#0F1624] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-4">
            <h3 className="text-lg font-semibold text-slate-100">
              {audienceMode === 'kid' ? 'When Can You Spot It?' : 'Orbital Geometry & Sky Times'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {shapeCue}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#0A101C] border border-slate-800/90 rounded-lg p-3.5">
              <div className="text-xs text-slate-400">Moonrise</div>
              <div className="text-base font-mono font-semibold tabular-nums text-slate-100 mt-1">
                {schedule.rise}
              </div>
            </div>
            <div className="bg-[#0A101C] border border-slate-800/90 rounded-lg p-3.5">
              <div className="text-xs text-slate-400">Highest</div>
              <div className="text-base font-mono font-semibold tabular-nums text-amber-300 mt-1">
                {schedule.highest}
              </div>
            </div>
            <div className="bg-[#0A101C] border border-slate-800/90 rounded-lg p-3.5">
              <div className="text-xs text-slate-400">Moonset</div>
              <div className="text-base font-mono font-semibold tabular-nums text-slate-100 mt-1">
                {schedule.set}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-400">Best Viewing Window</div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {schedule.bestViewingWindow}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-3 text-xs">
          <div>
            <div className="text-slate-500">Orbit Angle</div>
            <div className="font-mono tabular-nums text-slate-200 font-medium mt-0.5">
              {Math.round(angleDeg)}°
            </div>
          </div>
          <div>
            <div className="text-slate-500">Cycle Age</div>
            <div className="font-mono tabular-nums text-slate-200 font-medium mt-0.5">
              Day {dayInCycle.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Lit Surface</div>
            <div className="font-mono tabular-nums text-amber-300 font-medium mt-0.5">
              {Math.round(illuminationPct)}%
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
