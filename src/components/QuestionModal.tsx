import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Crosshair, XCircle } from 'lucide-react';
import type { ActiveQuestion, TurnResolution } from '../types/game';
import { formatCoord } from '../utils/battleship';
import {
  FunnySplashAnimation,
  PartialHitAnimation,
  ShipSunkAnimation,
  WrongSmileyAnimation,
} from './ReactionAnimations';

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
  const isSunkHit = resolution?.status === 'correct_hit' && Boolean(resolution.sunkShip);

  useEffect(() => {
    if (!isSunkHit) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    void confetti({
      particleCount: 55,
      spread: 75,
      origin: { y: 0.68 },
      colors: ['#FACC15', '#34D399', '#22D3EE', '#FB7185', '#FFFFFF'],
    });
  }, [isSunkHit]);

  useEffect(() => {
    if (!resolution) return;
    const delay =
      resolution.status === 'wrong' || isSunkHit ? 2700 : 2100;
    const timer = window.setTimeout(() => {
      onContinue();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [resolution, isSunkHit, onContinue]);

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
            {question.mode === 'collocation_to_definition'
              ? 'Match the collocation to fire'
              : 'Match the definition to fire'}
          </span>
        </div>

        {/* Prompt Card */}
        <div className="bg-[#0B315C] border border-sky-300/35 rounded-2xl p-5 sm:p-7">
          <p className="text-xs sm:text-sm font-bold text-yellow-300 mb-2">
            {question.mode === 'collocation_to_definition' ? 'Collocation' : 'Definition'}
          </p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
            {question.mode === 'collocation_to_definition'
              ? question.word.collocation
              : question.word.definition}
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
                <span
                  className={`flex-1 leading-snug ${
                    question.mode === 'collocation_to_definition'
                      ? 'text-base sm:text-lg font-semibold'
                      : 'text-lg sm:text-xl font-bold'
                  }`}
                >
                  {question.mode === 'collocation_to_definition'
                    ? option.definition
                    : option.collocation}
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

        {/* 4 Distinct Animated Result Banners */}
        {resolution && (
          <div
            className={`rounded-2xl p-4 sm:p-5 border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
              isSunkHit
                ? 'bg-gradient-to-r from-rose-600/45 via-amber-500/35 to-emerald-500/35 border-yellow-300 text-white'
                : resolution.status === 'correct_hit'
                  ? 'bg-rose-600/40 border-orange-300 text-white'
                  : resolution.status === 'correct_miss'
                    ? 'bg-cyan-600/40 border-cyan-300 text-white'
                    : 'bg-amber-500/30 border-yellow-300 text-white'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              {isSunkHit ? (
                <ShipSunkAnimation />
              ) : resolution.status === 'correct_hit' ? (
                <PartialHitAnimation />
              ) : resolution.status === 'correct_miss' ? (
                <FunnySplashAnimation />
              ) : (
                <WrongSmileyAnimation />
              )}

              <div>
                {isSunkHit && resolution.status === 'correct_hit' && resolution.sunkShip && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-yellow-200">
                      SHIP DESTROYED! {resolution.sunkShip.name} sunk!
                    </p>
                    <p className="text-sm sm:text-base text-white mt-0.5">
                      Amazing shot (+1 pt) · {activeTeamName} shoots again!
                    </p>
                  </>
                )}

                {!isSunkHit && resolution.status === 'correct_hit' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-yellow-200">
                      DIRECT HIT at {coordText}!
                    </p>
                    <p className="text-sm sm:text-base text-white mt-0.5">
                      Great job (+1 pt) · {activeTeamName} shoots again!
                    </p>
                  </>
                )}

                {resolution.status === 'correct_miss' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-cyan-100">
                      Correct, but SPLASH at {coordText}!
                    </p>
                    <p className="text-sm sm:text-base text-white mt-0.5">
                      +1 point · Turn passes to {otherTeamName}
                    </p>
                  </>
                )}

                {resolution.status === 'wrong' && (
                  <>
                    <p className="text-xl sm:text-2xl font-extrabold text-yellow-200">
                      {question.mode === 'collocation_to_definition'
                        ? `Whoops! It means “${resolution.correctWord.definition}”`
                        : `Whoops! It was “${resolution.correctWord.collocation}”`}
                    </p>
                    <p className="text-sm sm:text-base text-white mt-0.5">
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
