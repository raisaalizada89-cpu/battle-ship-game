import type { CellShotState, GridCoord, Ship, TeamBoard, WordPair } from '../types/game';

export const GRID_SIZE = 8;
export const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export const ROW_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

export const FLEET_SPEC: ReadonlyArray<{ id: string; name: string; length: number }> = [
  { id: 'cruiser-1', name: 'Cruiser 1', length: 3 },
  { id: 'cruiser-2', name: 'Cruiser 2', length: 3 },
  { id: 'destroyer-1', name: 'Destroyer 1', length: 2 },
  { id: 'destroyer-2', name: 'Destroyer 2', length: 2 },
  { id: 'scout-1', name: 'Scout 1', length: 1 },
  { id: 'scout-2', name: 'Scout 2', length: 1 },
  { id: 'scout-3', name: 'Scout 3', length: 1 },
];

export const SUGGESTED_TEAM_NAMES: ReadonlyArray<string> = [
  'Sea Wolves',
  'Kraken Crew',
  'Tidal Wave',
  'Storm Fleet',
  'Ironclads',
  'Coral Raiders',
  'Ocean Hawks',
  'Compass Rose',
];

export function formatCoord(coord: GridCoord): string {
  return `${COL_LABELS[coord.col]}${ROW_LABELS[coord.row]}`;
}

export function createEmptyShots(): CellShotState[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => 'unfired' as CellShotState)
  );
}

export function generateRandomBoard(): TeamBoard {
  for (let attempt = 0; attempt < 100; attempt++) {
    const occupied = new Set<string>();
    const ships: Ship[] = [];
    let failed = false;

    for (const spec of FLEET_SPEC) {
      let placed = false;
      for (let tries = 0; tries < 200; tries++) {
        const horizontal = Math.random() < 0.5;
        const maxRow = horizontal ? GRID_SIZE - 1 : GRID_SIZE - spec.length;
        const maxCol = horizontal ? GRID_SIZE - spec.length : GRID_SIZE - 1;
        const startRow = Math.floor(Math.random() * (maxRow + 1));
        const startCol = Math.floor(Math.random() * (maxCol + 1));

        const cells: GridCoord[] = [];
        let collides = false;
        for (let i = 0; i < spec.length; i++) {
          const r = horizontal ? startRow : startRow + i;
          const c = horizontal ? startCol + i : startCol;
          const key = `${r},${c}`;
          if (occupied.has(key)) {
            collides = true;
            break;
          }
          cells.push({ row: r, col: c });
        }

        if (!collides) {
          cells.forEach((cell) => occupied.add(`${cell.row},${cell.col}`));
          ships.push({
            id: spec.id,
            name: spec.name,
            length: spec.length,
            cells,
            horizontal,
            sunk: false,
          });
          placed = true;
          break;
        }
      }

      if (!placed) {
        failed = true;
        break;
      }
    }

    if (!failed && ships.length === FLEET_SPEC.length) {
      return {
        ships,
        shots: createEmptyShots(),
      };
    }
  }

  throw new Error('Could not place fleet on grid.');
}

export function shuffleArray<T>(items: ReadonlyArray<T>): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildQuestionOptions(target: WordPair, allWords: ReadonlyArray<WordPair>): WordPair[] {
  const others = allWords.filter((w) => w.id !== target.id);
  const distractors = shuffleArray(others).slice(0, 3);
  return shuffleArray([target, ...distractors]);
}

export function deduplicateWords(words: ReadonlyArray<{ collocation: string; definition: string }>): WordPair[] {
  const seen = new Set<string>();
  const result: WordPair[] = [];

  for (const item of words) {
    const collocation = item.collocation.trim().replace(/\s+/g, ' ');
    const definition = item.definition.trim().replace(/\s+/g, ' ');
    if (!collocation || !definition) continue;

    const key = collocation.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    result.push({
      id: `${key}-${result.length}-${Math.random().toString(36).slice(2, 7)}`,
      collocation,
      definition,
    });
  }

  return result;
}

export function definitionContainsCollocation(definition: string, collocation: string): boolean {
  const cleanCol = collocation.trim().toLowerCase();
  const cleanDef = definition.trim().toLowerCase();
  if (!cleanCol || !cleanDef) return false;
  return cleanDef.includes(cleanCol);
}
