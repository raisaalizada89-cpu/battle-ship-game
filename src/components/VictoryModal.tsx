import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Settings2, Trophy } from 'lucide-react';
import type { TeamState } from '../types/game';
import { NavalMascotLogo } from './NavalArtwork';

interface VictoryModalProps {
  teams: [TeamState, TeamState];
  winningTeamId: 0 | 1 | 'tie';
  reason: 'all_sunk' | 'words_exhausted' | 'manual_end';
  onPlayAgain: () => void;
  onNewSetup: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  teams,
  winningTeamId,
  reason,
  onPlayAgain,
  onNewSetup,
}) => {
  const [team1, team2] = teams;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const end = Date.now() + 2000;
    const colors = ['#22D3EE', '#FBBF24', '#34D399', '#FB7185', '#FFFFFF'];

    const frame = () => {
      void confetti({
        particleCount: 5,
        angle: 60,
        spread: 65,
        origin: { x: 0.1, y: 0.65 },
        colors,
      });
      void confetti({
        particleCount: 5,
        angle: 120,
        spread: 65,
        origin: { x: 0.9, y: 0.65 },
        colors,
      });
      if (Date.now() < end) {
        window.requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  const headline =
    winningTeamId === 'tie'
      ? "It's a Tie!"
      : `${teams[winningTeamId].name} Win!`;

  const subtitle =
    reason === 'all_sunk'
      ? `All ${teams[0].board.ships.length} enemy ships have been sunk!`
      : reason === 'words_exhausted'
        ? 'All collocations in the word list have been used.'
        : 'Game ended by teacher.';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#082447]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-headline"
    >
      <div className="w-full max-w-2xl bg-[#10437A] border-2 border-yellow-300/80 rounded-3xl p-7 sm:p-10 text-center shadow-2xl space-y-7">
        <div className="flex items-center justify-center gap-4">
          <NavalMascotLogo className="w-16 h-16" />
          <div className="w-16 h-16 rounded-2xl bg-yellow-300 text-slate-950 flex items-center justify-center shadow-lg">
            <Trophy className="w-9 h-9" />
          </div>
        </div>

        <div className="space-y-2">
          <h2
            id="victory-headline"
            className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight"
          >
            {headline}
          </h2>
          <p className="text-base sm:text-lg text-sky-100">{subtitle}</p>
        </div>

        {/* Final Scores */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className={`rounded-2xl p-5 border-2 ${
              winningTeamId === 0
                ? 'bg-cyan-500/25 border-cyan-300'
                : 'bg-[#0C3566] border-sky-300/30'
            }`}
          >
            <p className="text-lg font-bold text-cyan-200 truncate">{team1.name}</p>
            <p className="font-mono-num text-4xl sm:text-5xl font-extrabold text-white mt-2">
              {team1.score}
            </p>
            <p className="text-sm text-sky-100 mt-1">
              {team1.score === 1 ? 'point' : 'points'}
            </p>
          </div>

          <div
            className={`rounded-2xl p-5 border-2 ${
              winningTeamId === 1
                ? 'bg-amber-400/25 border-amber-300'
                : 'bg-[#0C3566] border-sky-300/30'
            }`}
          >
            <p className="text-lg font-bold text-amber-200 truncate">{team2.name}</p>
            <p className="font-mono-num text-4xl sm:text-5xl font-extrabold text-white mt-2">
              {team2.score}
            </p>
            <p className="text-sm text-sky-100 mt-1">
              {team2.score === 1 ? 'point' : 'points'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full sm:w-auto min-w-[210px] min-h-[60px] inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-lg transition-transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onNewSetup}
            className="w-full sm:w-auto min-w-[210px] min-h-[60px] inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/45 text-white font-bold text-lg transition-transform active:scale-95 cursor-pointer"
          >
            <Settings2 className="w-5 h-5" />
            <span>New Setup</span>
          </button>
        </div>
      </div>
    </div>
  );
};
