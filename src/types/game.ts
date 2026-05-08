export const BOARD_SIZE = 19;
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

export type CellState = typeof EMPTY | typeof BLACK | typeof WHITE;
export type Board = CellState[][];
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'menu' | 'gomoku' | 'go';

export interface Position {
  row: number;
  col: number;
}

export interface GameState {
  board: Board;
  currentPlayer: typeof BLACK | typeof WHITE;
  gameStatus: 'playing' | 'won' | 'draw';
  winner: typeof EMPTY | typeof BLACK | typeof WHITE;
  winningLine: Position[];
  moveCount: number;
  difficulty: Difficulty;
  isAiThinking: boolean;
}

export type GameAction =
  | { type: 'PLACE_STONE'; payload: Position }
  | { type: 'AI_MOVE'; payload: Position }
  | { type: 'RESTART' }
  | { type: 'SET_DIFFICULTY'; payload: Difficulty }
  | { type: 'SET_AI_THINKING'; payload: boolean };
