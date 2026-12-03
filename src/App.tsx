import { useCallback, useRef, useState } from 'react';
import { Award, Settings2 } from 'lucide-react';
import { BattleshipGrid } from './components/BattleshipGrid';
import { QuestionModal } from './components/QuestionModal';
import { ScoreboardHeader } from './components/ScoreboardHeader';
import { SetupScreen } from './components/SetupScreen';
import { VictoryModal } from './components/VictoryModal';
import type {
  ActiveQuestion,
  GamePhase,
  GridCoord,
  Ship,
  TeamState,
  TurnResolution,
  WordPair,
} from './types/game';
import {
  buildQuestionOptions,
  deduplicateWords,
  generateRandomBoard,
  shuffleArray,
} from './utils/battleship';
import { ATTACHED_PAGES_COLLOCATIONS } from './data/textbookCollocations';
import { soundEngine } from './utils/sound';

interface VictoryInfo {
  winningTeamId: 0 | 1 | 'tie';
  reason: 'all_sunk' | 'words_exhausted' | 'manual_end';
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [wordList, setWordList] = useState<WordPair[]>(() =>
    deduplicateWords(ATTACHED_PAGES_COLLOCATIONS)
  );
  const [team1Name, setTeam1Name] = useState('Sea Wolves');
  const [team2Name, setTeam2Name] = useState('Storm Fleet');
  const [muted, setMuted] = useState(false);

  // Active game state (all in-memory)
  const [activePool, setActivePool] = useState<WordPair[]>([]);
  const [unusedWords, setUnusedWords] = useState<WordPair[]>([]);
  const [teams, setTeams] = useState<[TeamState, TeamState]>([
    { id: 0, name: 'Sea Wolves', score: 0, board: generateRandomBoard() },
    { id: 1, name: 'Storm Fleet', score: 0, board: generateRandomBoard() },
  ]);
  const [activeTeamId, setActiveTeamId] = useState<0 | 1>(0);
  const [showActiveShips, setShowActiveShips] = useState(false);

  const [activeQuestion, setActiveQuestion] = useState<ActiveQuestion | null>(null);
  const [turnResolution, setTurnResolution] = useState<TurnResolution | null>(null);
  const [lastShotInfo, setLastShotInfo] = useState<{
    teamId: 0 | 1;
    coord: GridCoord;
    type: 'hit' | 'miss' | 'sunk';
  } | null>(null);

  const [showExhaustedModal, setShowExhaustedModal] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState<VictoryInfo | null>(null);

  const resolvingContinueRef = useRef(false);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const initializeMatch = useCallback(
    (cleanWords: WordPair[], t1Name: string, t2Name: string) => {
      setActivePool(cleanWords);
      setUnusedWords(shuffleArray(cleanWords));
      setTeams([
        {
          id: 0,
          name: t1Name.trim() || 'Team 1',
          score: 0,
          board: generateRandomBoard(),
        },
        {
          id: 1,
          name: t2Name.trim() || 'Team 2',
          score: 0,
          board: generateRandomBoard(),
        },
      ]);
      setActiveTeamId(0);
      setActiveQuestion(null);
      setTurnResolution(null);
      setLastShotInfo(null);
      setShowExhaustedModal(false);
      setVictoryInfo(null);
      setPhase('PLAYING');
    },
    []
  );

  const handleStartGame = () => {
    const cleanWords = deduplicateWords(wordList);
    if (cleanWords.length < 4) return;
    setWordList(cleanWords);
    initializeMatch(cleanWords, team1Name, team2Name);
  };

  const handlePlayAgain = () => {
    initializeMatch(activePool, teams[0].name, teams[1].name);
  };

  const handleBackToSetup = () => {
    setActiveQuestion(null);
    setTurnResolution(null);
    setShowExhaustedModal(false);
    setVictoryInfo(null);
    setPhase('SETUP');
  };

  const triggerEndByScore = useCallback(
    (reason: 'words_exhausted' | 'manual_end') => {
      const score0 = teams[0].score;
      const score1 = teams[1].score;
      const winningTeamId: 0 | 1 | 'tie' =
        score0 > score1 ? 0 : score1 > score0 ? 1 : 'tie';

      soundEngine.playVictory();
      setShowExhaustedModal(false);
      setVictoryInfo({ winningTeamId, reason });
      setPhase('VICTORY');
    },
    [teams]
  );

  const handleCellTap = (targetTeamId: 0 | 1, coord: GridCoord) => {
    if (phase !== 'PLAYING' || activeQuestion || showExhaustedModal) return;
    if (targetTeamId === activeTeamId) return;

    const targetBoard = teams[targetTeamId].board;
    if (targetBoard.shots[coord.row][coord.col] !== 'unfired') return;

    if (unusedWords.length === 0) {
      soundEngine.playTap();
      setShowExhaustedModal(true);
      return;
    }

    soundEngine.playTap();
    const [nextWord, ...rest] = unusedWords;
    setUnusedWords(rest);
    resolvingContinueRef.current = false;

    const options = buildQuestionOptions(nextWord, activePool);
    const mode =
      Math.random() < 0.5
        ? 'definition_to_collocation'
        : 'collocation_to_definition';
    setActiveQuestion({
      targetCoord: coord,
      targetTeamId,
      word: nextWord,
      options,
      mode,
    });
    setTurnResolution(null);
  };

  const handleSelectOption = (selectedId: string) => {
    if (!activeQuestion || turnResolution) return;

    const isCorrect = selectedId === activeQuestion.word.id;

    if (!isCorrect) {
      soundEngine.playWrong();
      setTurnResolution({
        status: 'wrong',
        selectedId,
        correctWord: activeQuestion.word,
      });
      return;
    }

    // Correct answer: +1 point and fire shot at targetCoord
    soundEngine.playCorrect();

    const { targetTeamId, targetCoord } = activeQuestion;
    const targetTeam = teams[targetTeamId];
    const hitShip = targetTeam.board.ships.find((ship) =>
      ship.cells.some((c) => c.row === targetCoord.row && c.col === targetCoord.col)
    );

    let sunkShipResult: Ship | null = null;

    const updatedTeams = teams.map((team) => {
      if (team.id === activeTeamId) {
        return { ...team, score: team.score + 1 };
      }

      if (team.id === targetTeamId) {
        const nextShots = team.board.shots.map((rowArr, r) =>
          rowArr.map((cell, c) => {
            if (r === targetCoord.row && c === targetCoord.col) {
              return hitShip ? 'hit' : 'miss';
            }
            return cell;
          })
        );

        const nextShips = team.board.ships.map((ship) => {
          if (hitShip && ship.id === hitShip.id) {
            const nowSunk = ship.cells.every(
              (cell) => nextShots[cell.row][cell.col] === 'hit'
            );
            const updatedShip = { ...ship, sunk: nowSunk };
            if (nowSunk) {
              sunkShipResult = updatedShip;
            }
            return updatedShip;
          }
          return ship;
        });

        return {
          ...team,
          board: {
            ships: nextShips,
            shots: nextShots,
          },
        };
      }

      return team;
    }) as [TeamState, TeamState];

    setTeams(updatedTeams);

    if (hitShip) {
      const actionType = sunkShipResult ? 'sunk' : 'hit';
      setLastShotInfo({ teamId: targetTeamId, coord: targetCoord, type: actionType });
      window.setTimeout(() => {
        if (sunkShipResult) {
          soundEngine.playSunk();
        } else {
          soundEngine.playHit();
        }
      }, 220);

      setTurnResolution({
        status: 'correct_hit',
        selectedId,
        sunkShip: sunkShipResult,
        coord: targetCoord,
      });
    } else {
      setLastShotInfo({ teamId: targetTeamId, coord: targetCoord, type: 'miss' });
      window.setTimeout(() => {
        soundEngine.playMiss();
      }, 200);

      setTurnResolution({
        status: 'correct_miss',
        selectedId,
        coord: targetCoord,
      });
    }
  };

  const handleContinueAfterQuestion = useCallback(() => {
    if (!activeQuestion || !turnResolution || resolvingContinueRef.current) return;
    resolvingContinueRef.current = true;

    const targetTeamId = activeQuestion.targetTeamId;
    const allEnemyShipsSunk = teams[targetTeamId].board.ships.every((s) => s.sunk);

    if (allEnemyShipsSunk) {
      setActiveQuestion(null);
      setTurnResolution(null);
      soundEngine.playVictory();
      setVictoryInfo({ winningTeamId: activeTeamId, reason: 'all_sunk' });
      setPhase('VICTORY');
      return;
    }

    if (turnResolution.status === 'wrong' || turnResolution.status === 'correct_miss') {
      setActiveTeamId((prev) => (prev === 0 ? 1 : 0));
    }

    setActiveQuestion(null);
    setTurnResolution(null);

    if (unusedWords.length === 0) {
      setShowExhaustedModal(true);
    }
  }, [activeQuestion, turnResolution, teams, activeTeamId, unusedWords.length]);

  if (phase === 'SETUP') {
    return (
      <SetupScreen
        wordList={wordList}
        onChangeWordList={setWordList}
        team1Name={team1Name}
        team2Name={team2Name}
        onChangeTeam1Name={setTeam1Name}
        onChangeTeam2Name={setTeam2Name}
        muted={muted}
        onToggleMute={handleToggleMute}
        onStartGame={handleStartGame}
      />
    );
  }

  const otherTeamId: 0 | 1 = activeTeamId === 0 ? 1 : 0;

  return (
    <div className="min-h-screen bg-[#0C356A] text-white flex flex-col">
      <ScoreboardHeader
        teams={teams}
        activeTeamId={activeTeamId}
        remainingWordsCount={unusedWords.length}
        totalWordsCount={activePool.length}
        showActiveShips={showActiveShips}
        onToggleShowActiveShips={() => setShowActiveShips((prev) => !prev)}
        muted={muted}
        onToggleMute={handleToggleMute}
        onEndGameNow={() => triggerEndByScore('manual_end')}
        onBackToSetup={handleBackToSetup}
      />

      {/* Side-by-side 8x8 Grids */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
          {teams.map((team) => {
            const isTargetable = team.id !== activeTeamId && phase === 'PLAYING';
            const isActiveOwnersBoard = team.id === activeTeamId;
            const revealShips =
              phase === 'VICTORY' || (showActiveShips && isActiveOwnersBoard);

            return (
              <BattleshipGrid
                key={team.id}
                team={team}
                isTargetable={isTargetable}
                isActiveOwnersBoard={isActiveOwnersBoard}
                showUnhitShips={revealShips}
                lastActionCoord={
                  lastShotInfo?.teamId === team.id ? lastShotInfo.coord : null
                }
                lastActionType={
                  lastShotInfo?.teamId === team.id ? lastShotInfo.type : null
                }
                onCellTap={(coord) => handleCellTap(team.id, coord)}
              />
            );
          })}
        </div>
      </main>

      {/* Active Turn Question Popup */}
      {activeQuestion && (
        <QuestionModal
          question={activeQuestion}
          activeTeamName={teams[activeTeamId].name}
          activeTeamId={activeTeamId}
          otherTeamName={teams[otherTeamId].name}
          resolution={turnResolution}
          onSelectOption={handleSelectOption}
          onContinue={handleContinueAfterQuestion}
        />
      )}

      {/* Word List Exhausted Prompt */}
      {showExhaustedModal && phase === 'PLAYING' && (
        <div
          className="fixed inset-0 z-50 bg-[#082447]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exhausted-title"
        >
          <div className="w-full max-w-lg bg-[#10437A] border-2 border-yellow-300/70 rounded-3xl p-7 text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-yellow-300 text-slate-950 flex items-center justify-center mx-auto">
              <Award className="w-9 h-9" />
            </div>
            <h2 id="exhausted-title" className="text-2xl sm:text-3xl font-extrabold text-white">
              All Words Completed!
            </h2>
            <p className="text-base text-sky-100">
              Every collocation in your word list has been used. End the game now to crown the team with the most points!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => triggerEndByScore('words_exhausted')}
                className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-lg cursor-pointer transition-transform active:scale-95"
              >
                End Game &amp; Show Winner
              </button>
              <button
                type="button"
                onClick={handleBackToSetup}
                className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/40 text-white font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings2 className="w-5 h-5" />
                <span>Setup</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Screen */}
      {phase === 'VICTORY' && victoryInfo && (
        <VictoryModal
          teams={teams}
          winningTeamId={victoryInfo.winningTeamId}
          reason={victoryInfo.reason}
          onPlayAgain={handlePlayAgain}
          onNewSetup={handleBackToSetup}
        />
      )}
    </div>
  );
}
