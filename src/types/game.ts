export type GamePhase = 'SETUP' | 'PLAYING' | 'VICTORY';

export interface WordPair {
  id: string;
  collocation: string;
  definition: string;
}

export interface UploadedPage {
  id: string;
  name: string;
  mimeType: string;
  previewUrl: string;
  base64Data: string;
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface Ship {
  id: string;
  name: string;
  length: number;
  cells: GridCoord[];
  horizontal: boolean;
  sunk: boolean;
}

export type CellShotState = 'unfired' | 'hit' | 'miss';

export interface TeamBoard {
  ships: Ship[];
  shots: CellShotState[][];
}

export interface TeamState {
  id: 0 | 1;
  name: string;
  score: number;
  board: TeamBoard;
}

export type QuestionMode = 'definition_to_collocation' | 'collocation_to_definition';

export interface ActiveQuestion {
  targetCoord: GridCoord;
  targetTeamId: 0 | 1;
  word: WordPair;
  options: WordPair[];
  mode: QuestionMode;
}

export type TurnResolution =
  | {
      status: 'correct_hit';
      selectedId: string;
      sunkShip: Ship | null;
      coord: GridCoord;
    }
  | {
      status: 'correct_miss';
      selectedId: string;
      coord: GridCoord;
    }
  | {
      status: 'wrong';
      selectedId: string;
      correctWord: WordPair;
    };
