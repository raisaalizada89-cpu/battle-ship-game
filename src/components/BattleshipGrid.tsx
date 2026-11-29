import React from 'react';
import { Crosshair, Shield } from 'lucide-react';
import type { GridCoord, Ship, TeamState } from '../types/game';
import { COL_LABELS, GRID_SIZE, ROW_LABELS, formatCoord } from '../utils/battleship';
import {
  ExplosionStarSvg,
  FleetMiniShipSvg,
  ShipSegmentGraphic,
  WaterSplashSvg,
} from './NavalArtwork';

interface BattleshipGridProps {
  team: TeamState;
  isTargetable: boolean;
  isActiveOwnersBoard: boolean;
  showUnhitShips: boolean;
  lastActionCoord: GridCoord | null;
  lastActionType: 'hit' | 'miss' | 'sunk' | null;
  onCellTap: (coord: GridCoord) => void;
}

function getShipAtCell(ships: Ship[], row: number, col: number): Ship | undefined {
  return ships.find((ship) =>
    ship.cells.some((c) => c.row === row && c.col === col)
  );
}

export const BattleshipGrid: React.FC<BattleshipGridProps> = ({
  team,
  isTargetable,
  isActiveOwnersBoard,
  showUnhitShips,
  lastActionCoord,
  lastActionType,
  onCellTap,
}) => {
  const isTeam1 = team.id === 0;
  const shipsRemaining = team.board.ships.filter((s) => !s.sunk).length;

  const panelBorderClass = isTargetable
    ? isTeam1
      ? 'border-amber-300 shadow-lg shadow-amber-500/20'
      : 'border-cyan-300 shadow-lg shadow-cyan-500/20'
    : isActiveOwnersBoard
      ? isTeam1
        ? 'border-cyan-400/75'
        : 'border-amber-400/75'
      : 'border-sky-400/30';

  return (
    <section
      className={`bg-[#10437A] border-2 rounded-3xl p-3 sm:p-4 flex flex-col gap-3 transition-colors ${panelBorderClass}`}
    >
      {/* Grid Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {isTargetable ? (
              <Crosshair
                className={`w-5 h-5 shrink-0 ${
                  isTeam1 ? 'text-amber-300' : 'text-cyan-300'
                }`}
              />
            ) : (
              <Shield
                className={`w-5 h-5 shrink-0 ${
                  isTeam1 ? 'text-cyan-300' : 'text-amber-300'
                }`}
              />
            )}
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">
              {team.name}&apos;s Grid
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium mt-0.5 text-sky-100">
            {isTargetable ? (
              <span className={isTeam1 ? 'text-amber-200 font-bold' : 'text-cyan-200 font-bold'}>
                Target Waters — Tap a wave to fire!
              </span>
            ) : (
              <span className={isTeam1 ? 'text-cyan-200 font-semibold' : 'text-amber-200 font-semibold'}>
                Your Fleet · Defending
              </span>
            )}
          </p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-xs text-sky-200">Ships Afloat</p>
          <p className="font-mono-num text-lg sm:text-xl font-extrabold text-white">
            {shipsRemaining} / {team.board.ships.length}
          </p>
        </div>
      </div>

      {/* 8x8 Grid with A-H and 1-8 Labels */}
      <div className="w-full max-w-[540px] mx-auto select-none bg-[#0D3868] p-2 sm:p-3 rounded-2xl border border-sky-300/25">
        {/* Column headers */}
        <div className="grid grid-cols-9 gap-1 sm:gap-1.5 mb-1 sm:mb-1.5">
          <div />
          {COL_LABELS.map((colLabel) => (
            <div
              key={colLabel}
              className="text-center font-mono-num text-xs sm:text-sm font-bold text-cyan-200 py-0.5"
            >
              {colLabel}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="space-y-1 sm:space-y-1.5">
          {ROW_LABELS.map((rowLabel, rowIdx) => (
            <div key={rowLabel} className="grid grid-cols-9 gap-1 sm:gap-1.5">
              {/* Row header */}
              <div className="flex items-center justify-center font-mono-num text-xs sm:text-sm font-bold text-cyan-200">
                {rowLabel}
              </div>

              {Array.from({ length: GRID_SIZE }, (_, colIdx) => {
                const shotState = team.board.shots[rowIdx][colIdx];
                const ship = getShipAtCell(team.board.ships, rowIdx, colIdx);
                const isSunk = Boolean(ship?.sunk);
                const isShipVisible = Boolean(ship && (isSunk || showUnhitShips));
                const isLastAction =
                  lastActionCoord?.row === rowIdx && lastActionCoord?.col === colIdx;
                const canTap = isTargetable && shotState === 'unfired';
                const coordLabel = formatCoord({ row: rowIdx, col: colIdx });

                let cellStyle =
                  'bg-[#155CA0] border-[#2C7DC6] text-sky-100';

                if (isSunk) {
                  cellStyle =
                    'bg-rose-900/60 border-rose-300 text-white';
                } else if (shotState === 'hit') {
                  cellStyle =
                    'bg-rose-500/35 border-yellow-300 text-white';
                } else if (shotState === 'miss') {
                  cellStyle =
                    'bg-[#0E4A85] border-cyan-300/40 text-cyan-100';
                } else if (isShipVisible) {
                  cellStyle = isTeam1
                    ? 'bg-[#196BB5] border-cyan-300/70 text-white'
                    : 'bg-[#196BB5] border-amber-300/70 text-white';
                } else if (canTap) {
                  cellStyle =
                    'bg-[#1B6EC0] border-[#4CA3E8] hover:bg-[#2482DB] hover:border-yellow-300 text-sky-50 active:scale-95 cursor-pointer';
                }

                let shipPart: 'single' | 'bow' | 'mid' | 'stern' | null = null;
                if (ship && isShipVisible) {
                  if (ship.length === 1) {
                    shipPart = 'single';
                  } else {
                    const idx = ship.cells.findIndex(
                      (c) => c.row === rowIdx && c.col === colIdx
                    );
                    if (idx === 0) shipPart = 'bow';
                    else if (idx === ship.cells.length - 1) shipPart = 'stern';
                    else shipPart = 'mid';
                  }
                }

                return (
                  <button
                    key={coordLabel}
                    type="button"
                    disabled={!canTap}
                    onClick={() => canTap && onCellTap({ row: rowIdx, col: colIdx })}
                    aria-label={`${team.name} ${coordLabel}: ${
                      isSunk
                        ? `sunk ${ship?.name}`
                        : shotState === 'hit'
                          ? 'hit'
                          : shotState === 'miss'
                            ? 'miss'
                            : canTap
                              ? 'tap to fire'
                              : 'unfired'
                    }`}
                    className={`relative aspect-square w-full min-h-[38px] sm:min-h-[44px] rounded-xl border-2 flex items-center justify-center overflow-hidden transition-transform duration-150 ${cellStyle} disabled:cursor-default`}
                  >
                    {/* Animated ring for just-resolved shot */}
                    {isLastAction && lastActionType === 'miss' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-1 rounded-full border-2 border-cyan-200 animate-splash pointer-events-none z-20"
                      />
                    )}
                    {isLastAction && (lastActionType === 'hit' || lastActionType === 'sunk') && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl bg-yellow-300/60 animate-explosion pointer-events-none z-20"
                      />
                    )}

                    {/* Illustrated Ship Hull Underneath when Visible or Sunk */}
                    {ship && shipPart && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <ShipSegmentGraphic
                          part={shipPart}
                          horizontal={ship.horizontal}
                          teamId={team.id}
                          sunk={isSunk}
                          hit={shotState === 'hit'}
                        />
                      </div>
                    )}

                    {/* Hit / Miss / Coordinate Foreground */}
                    {shotState === 'hit' || isSunk ? (
                      <div className="relative z-10 flex items-center justify-center">
                        <ExplosionStarSvg sunk={isSunk} />
                      </div>
                    ) : shotState === 'miss' ? (
                      <div className="relative z-10 flex items-center justify-center">
                        <WaterSplashSvg />
                      </div>
                    ) : !isShipVisible ? (
                      <span className="font-mono-num text-[11px] sm:text-xs font-bold text-sky-100/65">
                        {coordLabel}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Fleet Status Strip */}
      <div className="pt-2 border-t border-sky-300/20 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {team.board.ships.map((ship) => (
          <div
            key={ship.id}
            className={`flex items-center gap-2 text-xs ${
              ship.sunk ? 'text-rose-200 line-through opacity-75' : 'text-sky-50'
            }`}
          >
            <FleetMiniShipSvg
              length={ship.length}
              teamId={team.id}
              sunk={ship.sunk}
            />
            <span className="font-semibold">{ship.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
