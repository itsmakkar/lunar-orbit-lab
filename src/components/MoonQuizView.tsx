import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { PHASE_MAP, QUIZ_QUESTIONS } from '../data/moonPhases';
import {
  angularDistance,
  AudienceMode,
  getIlluminationFraction,
  getPhaseIdFromAngle,
  Hemisphere,
} from '../utils/lunarMath';
import { OrbitCanvas } from './OrbitCanvas';
import { MoonViewCanvas } from './MoonViewCanvas';

interface MoonQuizViewProps {
  hemisphere: Hemisphere;
  audienceMode: AudienceMode;
}

export const MoonQuizView: React.FC<MoonQuizViewProps> = ({
  hemisphere,
  audienceMode,
}) => {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [quizAngle, setQuizAngle] = useState(35);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null);
  const [hintText, setHintText] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[questionIdx];
  const displayAngle = q.type === 'multiple-choice' && q.setupAngle !== undefined ? q.setupAngle : quizAngle;
  const currentPhase = PHASE_MAP[getPhaseIdFromAngle(displayAngle)];
  const illumPct = Math.round(getIlluminationFraction(displayAngle) * 100);

  const handleCheckDrag = () => {
    if (q.targetAngle === undefined || q.toleranceDeg === undefined) return;
    const dist = angularDistance(quizAngle, q.targetAngle);
    const matchedPhase = q.targetPhaseId && getPhaseIdFromAngle(quizAngle) === q.targetPhaseId;

    if (dist <= q.toleranceDeg || matchedPhase) {
      if (!solvedCurrent) {
        setScore((s) => s + 1);
        setSolvedCurrent(true);
      }
      setFeedback('correct');
      setHintText(null);
    } else {
      setFeedback('try-again');
      // Give helpful directional coaching!
      const delta = ((q.targetAngle - quizAngle + 540) % 360) - 180;
      if (delta > 0) {
        setHintText(
          audienceMode === 'kid'
            ? `Not quite yet! Right now you made a ${currentPhase.name}. Try dragging the Moon further counterclockwise (follow the orbit arrows)!`
            : `Currently at ${Math.round(quizAngle)}° (${currentPhase.name}). Advance counterclockwise toward ${q.targetAngle}°.`,
        );
      } else {
        setHintText(
          audienceMode === 'kid'
            ? `Almost! Right now you made a ${currentPhase.name}. Drag the Moon back a little bit clockwise!`
            : `Currently at ${Math.round(quizAngle)}° (${currentPhase.name}). Move slightly clockwise toward ${q.targetAngle}°.`,
        );
      }
    }
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedOption(optionId);
    if (optionId === q.correctOptionId) {
      if (!solvedCurrent) {
        setScore((s) => s + 1);
        setSolvedCurrent(true);
      }
      setFeedback('correct');
      setHintText(null);
    } else {
      setFeedback('try-again');
      setHintText(
        audienceMode === 'kid'
          ? 'Good guess! Look closely at the sunlight rays in the Space View and try another choice.'
          : 'Not quite—check the Earth–Moon–Sun alignment in the diagram and try again.',
      );
    }
  };

  const handleNext = () => {
    if (questionIdx + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
      return;
    }
    const nextIdx = questionIdx + 1;
    setQuestionIdx(nextIdx);
    // Start next drag question away from the answer so the user actually drags it!
    const nextQ = QUIZ_QUESTIONS[nextIdx];
    setQuizAngle(nextQ.targetAngle === 180 ? 45 : nextQ.targetAngle === 90 ? 220 : 15);
    setSelectedOption(null);
    setFeedback(null);
    setHintText(null);
    setSolvedCurrent(false);
  };

  const handleRestart = () => {
    setQuestionIdx(0);
    setQuizAngle(35);
    setSelectedOption(null);
    setFeedback(null);
    setHintText(null);
    setScore(0);
    setSolvedCurrent(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <section className="max-w-2xl mx-auto bg-[#0F1624] border border-slate-800 rounded-xl p-8 text-center space-y-6">
        <div className="text-xs font-mono text-amber-400">
          Mission Debrief · {score} of {QUIZ_QUESTIONS.length} Completed
        </div>
        <h2 className="text-3xl font-semibold text-slate-50">
          {score === QUIZ_QUESTIONS.length
            ? 'Certified Moon Navigator!'
            : 'Great Orbit Practice!'}
        </h2>
        <p className="text-base text-slate-300 leading-relaxed max-w-lg mx-auto">
          {audienceMode === 'kid'
            ? 'You proved that you understand how sunlight and the Moon’s orbit work together to create every single shape we see in the night (and daytime!) sky.'
            : 'You have completed all orbital geometry and phase recognition challenges across the synodic cycle.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Missions Again</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0F1624] border border-slate-800 rounded-xl px-6 py-4">
        <div className="space-y-1">
          <div className="text-xs font-mono tabular-nums text-slate-400">
            Mission {questionIdx + 1} of {QUIZ_QUESTIONS.length} · Score {score}/{QUIZ_QUESTIONS.length}
          </div>
          <h2 className="text-xl font-semibold text-slate-50">
            {audienceMode === 'kid' ? q.promptKid : q.promptAdult}
          </h2>
        </div>
        {feedback === 'correct' && (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{questionIdx + 1 === QUIZ_QUESTIONS.length ? 'Finish Missions' : 'Next Mission'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Mission Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Space Stage */}
        <div className="lg:col-span-7 bg-[#0F1624] border border-slate-800 rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between text-xs text-slate-400 pb-2">
            <span>
              {q.type === 'drag-orbit'
                ? 'Drag the Moon around Earth to match the target phase'
                : 'Use the Space View below as a clue'}
            </span>
            <span className="font-mono tabular-nums text-slate-300">
              {Math.round(displayAngle)}°
            </span>
          </div>
          <div className="flex-1 min-h-[340px]">
            <OrbitCanvas
              angleDeg={displayAngle}
              onAngleChange={(deg) => {
                setQuizAngle(deg);
                if (feedback === 'try-again') setFeedback(null);
              }}
              showSightline={true}
              showEarthShadow={false}
              showClockMarkers={q.id === 'q5-daytime'}
              audienceMode={audienceMode}
              interactive={q.type === 'drag-orbit'}
              showPhaseLabels={false}
              hasInteracted={true}
            />
          </div>
        </div>

        {/* Right panel: Live Earth View + Controls / Options */}
        <div className="lg:col-span-5 bg-[#0F1624] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col items-center text-center gap-3 pb-4 border-b border-slate-800/80">
            <div className="text-xs text-slate-400">
              Live View from Earth ({hemisphere === 'north' ? 'Northern' : 'Southern'} Hemisphere)
            </div>
            <MoonViewCanvas
              angleDeg={displayAngle}
              hemisphere={hemisphere}
              size={180}
            />
            <div className="text-xs font-mono tabular-nums text-slate-300">
              {illumPct}% illuminated
            </div>
          </div>

          {q.type === 'drag-orbit' ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={handleCheckDrag}
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
              >
                Check My Orbit
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {q.options?.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isRight = feedback === 'correct' && opt.id === q.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full text-left px-4 py-3 text-sm rounded-lg border transition-colors cursor-pointer ${
                      isRight
                        ? 'bg-emerald-950/40 border-emerald-500 text-emerald-100 font-medium'
                        : isSelected && feedback === 'try-again'
                        ? 'bg-rose-950/35 border-rose-500/70 text-rose-100'
                        : 'bg-[#0A101C] border-slate-800 text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback area */}
          {feedback && (
            <div
              className={`rounded-lg p-4 border text-sm leading-relaxed flex items-start gap-3 ${
                feedback === 'correct'
                  ? 'bg-emerald-950/30 border-emerald-700/60 text-emerald-100'
                  : 'bg-amber-950/30 border-amber-700/60 text-amber-100'
              }`}
            >
              {feedback === 'correct' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2">
                <p>
                  {feedback === 'correct'
                    ? audienceMode === 'kid'
                      ? q.explanationKid
                      : q.explanationAdult
                    : hintText}
                </p>
                {feedback === 'correct' && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <span>{questionIdx + 1 === QUIZ_QUESTIONS.length ? 'See Final Score' : 'Continue to Next Mission'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
