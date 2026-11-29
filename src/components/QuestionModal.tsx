import React, { useEffect } from 'react';
import { CheckCircle2, Crosshair, XCircle } from 'lucide-react';
import type { ActiveQuestion, TurnResolution } from '../types/game';
import { formatCoord } from '../utils/battleship';
import { ExplosionStarSvg, WaterSplashSvg } from './NavalArtwork';

interface QuestionModalProps {
  question: ActiveQuestion;
  activeTeamName: string;
  activeTeamId: 0 | 1;
  otherTeamName: string;
  resolution: TurnResolution | null;
  onSelectOption: (wordId: string) => void;
  onContinue: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export const QuestionModal: React.FC<QuestionModalProps> = ({
  question,
  activeTeamName,
  activeTeamId,
  otherTeamName,
  resolution,
  onSelectOption,
  onContinue,
}) => {
  const coordText = formatCoord(question.targetCoord);

  useEffect(() => {
    if (!resolution) return;
    const delay = resolution.status === 'wrong' ? 2400 : 1700;
    const timer = window.setTimeout(() => {
      onContinue();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [resolution, onContinue]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#082447]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
    >
      <div className="w-full max-w-3xl bg-[#10437A] border-2 border-cyan-300/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Top Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/25 pb-4">
          <div className="flex items-center gap-2.5">
            <Crosshair
              className={`w-6 h-6 ${activeTeamId === 0 ? 'text-cyan-300' : 'text-amber-300'}`}
            />
            <span
              id="question-modal-title"
              className="text-lg sm:text-xl font-bold text-white"
            >
              {activeTeamName}
            </span>
            <span className="text-sky-300" aria-hidden="true">·</span>
            <span className="text-sm sm:text-base font-semibold text-sky-100">
              Targeting{' '}
              <span className="font-mono-num text-yellow-300 font-bold">{coordText}</span>
            </span>
          </div>

          <span className="text-sm font-semibold text-cyan-200">
            Match the definition to fire
          </span>
        </div>

        {/* Definition Prompt */}
        <div className="bg-[#0B315C] border border-sky-300/35 rounded-2xl p-5 sm:p-7">
          <p className="text-xs sm:text-sm font-bold text-yellow-300 mb-2">
            Definition
          </p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
            {question.word.definition}
          </p>
        </div>

        {/* 4 Answer Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {question.options.map((option, idx) => {
            const isSelected = resolution?.selectedId === option.id;
            const isCorrectOption = option.id === question.word.id;

            let buttonStyle =
              'bg-[#175CA3] hover:bg-[#1E70C2] border-sky-300/50 text-white active:scale-95 cursor-pointer';

            if (resolution) {
              if (isCorrectOption) {
                buttonStyle =
                  'bg-emerald-500/35 border-emerald-300 text-white cursor-default';
              } else if (isSelected && resolution.status === 'wrong') {
                buttonStyle =
                  'bg-rose-500/35 border-rose-300 text-white cursor-default';
              } else {
                buttonStyle =
                  'bg-[#0D3868] border-sky-400/20 text-sky-200 opacity-65 cursor-default';
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={Boolean(resolution)}
                onClick={() => onSelectOption(option.id)}
                className={`min-h-[76px] sm:min-h-[88px] px-5 py-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all duration-150 ${buttonStyle}`}
              >
                <span className="w-10 h-10 rounded-xl bg-yellow-300 text-slate-950 flex items-center justify-center font-mono-num font-extrabold text-base shrink-0">
                  {OPTION_LABELS[idx]}
                </span>
                <span className="text-lg sm:text-xl font-bold leading-tight flex-1">
                  {option.collocation}
                </span>

                {resolution && isCorrectOption && (
                  <CheckCircle2 className="w-7 h-7 text-emerald-300 shrink-0" />
                )}
                {resolution && isSelected && resolution.status === 'wrong' && (
                  <XCircle className="w-7 h-7 text-rose-300 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Result Banner */}
        {resolution && (
          <div
            className={`rounded-2xl p-4 sm:p-5 border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
              resolution.status === 'correct_hit'
                ? 'bg-rose-600/35 border-yellow-300 text-white'
                : resolution.status === 'correct_miss'
                  ? 'bg-cyan-600/35 border-cyan-300 text-white'
                  : 'bg-amber-500/30 border-amber-300 text-white'
            }`}
          >
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              {resolution.status === 'correct_hit' ? (
                <ExplosionStarSvg sunk={Boolean(resolution.sunkShip)} className="w-11 h-11 shrink-0" />
              ) : resolution.status === 'correct_miss' ? (
                <WaterSplashSvg className="w-11 h-11 shrink-0" />
              ) : (
                <XCircle className="w-10 h-10 text-amber-200 shrink-0" />
              )}

              <div>
                {resolution.status === 'correct_hit' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-yellow-200">
                      {resolution.sunkShip
                        ? `SHIP SUNK! ${resolution.sunkShip.name} down!`
                        : `BOOM! HIT at ${coordText}!`}
                    </p>
                    <p className="text-sm sm:text-base text-white">
                      +1 point · {activeTeamName} shoots again!
                    </p>
                  </>
                )}

                {resolution.status === 'correct_miss' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-cyan-100">
                      Correct! Splash at {coordText} — MISS
                    </p>
                    <p className="text-sm sm:text-base text-white">
                      +1 point · Turn passes to {otherTeamName}
                    </p>
                  </>
                )}

                {resolution.status === 'wrong' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-amber-100">
                      Not quite — the answer is &ldquo;{resolution.correctWord.collocation}&rdquo;
                    </p>
                    <p className="text-sm sm:text-base text-white">
                      {coordText} stays unfired · Turn passes to {otherTeamName}
                    </p>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-extrabold text-base transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
