import React from 'react';
import {
  Anchor,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { TeamState } from '../types/game';

interface ScoreboardHeaderProps {
  teams: [TeamState, TeamState];
  activeTeamId: 0 | 1;
  remainingWordsCount: number;
  totalWordsCount: number;
  showActiveShips: boolean;
  onToggleShowActiveShips: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onEndGameNow: () => void;
  onBackToSetup: () => void;
}

export const ScoreboardHeader: React.FC<ScoreboardHeaderProps> = ({
  teams,
  activeTeamId,
  remainingWordsCount,
  totalWordsCount,
  showActiveShips,
  onToggleShowActiveShips,
  muted,
  onToggleMute,
  onEndGameNow,
  onBackToSetup,
}) => {
  const [team1, team2] = teams;

  return (
    <header className="bg-[#0F427A] border-b border-sky-300/25 px-3 sm:px-6 py-3">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Team 1 Score Card */}
        <div
          className={`flex items-center justify-between gap-4 px-4 py-2.5 rounded-2xl border-2 transition-colors min-w-0 lg:min-w-[270px] ${
            activeTeamId === 0
              ? 'bg-cyan-500/25 border-cyan-300 shadow-md shadow-cyan-500/20'
              : 'bg-[#0C3566] border-sky-400/25 opacity-90'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                activeTeamId === 0
                  ? 'bg-cyan-300 text-slate-950'
                  : 'bg-[#155294] text-cyan-200'
              }`}
            >
              <Anchor className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-bold text-white truncate">
                {team1.name}
              </p>
              <p className="text-xs font-bold text-cyan-200 whitespace-nowrap">
                {activeTeamId === 0 ? 'Your Turn · Fire!' : 'Waiting'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 pl-2">
            <p className="font-mono-num text-2xl sm:text-3xl font-extrabold text-white leading-none">
              {team1.score}
            </p>
            <p className="text-xs text-sky-100 mt-0.5">pts</p>
          </div>
        </div>

        {/* Center Status & Controls */}
        <div className="flex flex-wrap items-center justify-between lg:justify-center gap-2 sm:gap-3">
          <div className="px-3 py-1.5 text-center">
            <p className="text-sm sm:text-base font-bold text-white whitespace-nowrap">
              {teams[activeTeamId].name}&apos;s Turn
            </p>
            <p className="text-xs text-sky-100 whitespace-nowrap">
              <span className="font-mono-num font-bold text-yellow-300">
                {remainingWordsCount}
              </span>{' '}
              / <span className="font-mono-num">{totalWordsCount}</span> words left
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleShowActiveShips}
              title="Toggle visibility of the active team's unhit ships on their own grid"
              className="inline-flex items-center gap-2 px-3 py-2 min-h-[42px] rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-95"
            >
              {showActiveShips ? (
                <Eye className="w-4 h-4 text-cyan-200" />
              ) : (
                <EyeOff className="w-4 h-4 text-sky-200" />
              )}
              <span className="hidden sm:inline">
                {showActiveShips ? 'Own Ships Visible' : 'Whiteboard Fog'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white transition-colors cursor-pointer active:scale-95"
            >
              {muted ? (
                <VolumeX className="w-5 h-5 text-sky-200" />
              ) : (
                <Volume2 className="w-5 h-5 text-yellow-300" />
              )}
            </button>

            <button
              type="button"
              onClick={onEndGameNow}
              title="Finish game and show final scores"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-95"
            >
              <Flag className="w-4 h-4 text-amber-300" />
              <span className="hidden xl:inline">End Game</span>
            </button>

            <button
              type="button"
              onClick={onBackToSetup}
              title="Return to setup screen"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-95"
            >
              <Settings2 className="w-4 h-4 text-sky-200" />
              <span className="hidden sm:inline">Setup</span>
            </button>
          </div>
        </div>

        {/* Team 2 Score Card */}
        <div
          className={`flex items-center justify-between gap-4 px-4 py-2.5 rounded-2xl border-2 transition-colors min-w-0 lg:min-w-[270px] ${
            activeTeamId === 1
              ? 'bg-amber-400/25 border-amber-300 shadow-md shadow-amber-500/20'
              : 'bg-[#0C3566] border-sky-400/25 opacity-90'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                activeTeamId === 1
                  ? 'bg-amber-300 text-slate-950'
                  : 'bg-[#155294] text-amber-300'
              }`}
            >
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-bold text-white truncate">
                {team2.name}
              </p>
              <p className="text-xs font-bold text-amber-200 whitespace-nowrap">
                {activeTeamId === 1 ? 'Your Turn · Fire!' : 'Waiting'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 pl-2">
            <p className="font-mono-num text-2xl sm:text-3xl font-extrabold text-white leading-none">
              {team2.score}
            </p>
            <p className="text-xs text-sky-100 mt-0.5">pts</p>
          </div>
        </div>
      </div>
    </header>
  );
};
