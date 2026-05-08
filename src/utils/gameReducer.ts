import { EMPTY, BLACK, WHITE } from '../constants/game';
import type { GameState, GameAction, Difficulty } from '../types/game';
import { createEmptyBoard, deepCloneBoard } from './boardUtils';
import { checkWin, checkDraw } from './winDetection';

export function createInitialState(difficulty: Difficulty = 'medium'): GameState {
  return {
    board: createEmptyBoard(),
    currentPlayer: BLACK,
    gameStatus: 'playing',
    winner: EMPTY,
    winningLine: [],
    moveCount: 0,
    difficulty,
    isAiThinking: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'PLACE_STONE': {
      if (state.gameStatus !== 'playing') return state;
      if (state.currentPlayer !== BLACK) return state;
      const { row, col } = action.payload;
      if (state.board[row][col] !== EMPTY) return state;

      const newBoard = deepCloneBoard(state.board);
      newBoard[row][col] = BLACK;
      const newMoveCount = state.moveCount + 1;

      const winResult = checkWin(newBoard, action.payload, BLACK);
      if (winResult) {
        return {
          ...state,
          board: newBoard,
          gameStatus: 'won',
          winner: BLACK,
          winningLine: winResult,
          moveCount: newMoveCount,
          isAiThinking: false,
        };
      }

      if (checkDraw(newMoveCount)) {
        return {
          ...state,
          board: newBoard,
          gameStatus: 'draw',
          winner: EMPTY,
          moveCount: newMoveCount,
          isAiThinking: false,
        };
      }

      return {
        ...state,
        board: newBoard,
        currentPlayer: WHITE,
        moveCount: newMoveCount,
        isAiThinking: true,
      };
    }

    case 'AI_MOVE': {
      if (state.gameStatus !== 'playing') return state;
      if (state.currentPlayer !== WHITE) return state;
      const { row, col } = action.payload;
      if (state.board[row][col] !== EMPTY) return state;

      const newBoard = deepCloneBoard(state.board);
      newBoard[row][col] = WHITE;
      const newMoveCount = state.moveCount + 1;

      const winResult = checkWin(newBoard, action.payload, WHITE);
      if (winResult) {
        return {
          ...state,
          board: newBoard,
          gameStatus: 'won',
          winner: WHITE,
          winningLine: winResult,
          moveCount: newMoveCount,
          isAiThinking: false,
        };
      }

      if (checkDraw(newMoveCount)) {
        return {
          ...state,
          board: newBoard,
          gameStatus: 'draw',
          winner: EMPTY,
          moveCount: newMoveCount,
          isAiThinking: false,
        };
      }

      return {
        ...state,
        board: newBoard,
        currentPlayer: BLACK,
        moveCount: newMoveCount,
        isAiThinking: false,
      };
    }

    case 'RESTART':
      return createInitialState(state.difficulty);

    case 'SET_DIFFICULTY': {
      const newState = createInitialState(action.payload);
      return newState;
    }

    case 'SET_AI_THINKING':
      return { ...state, isAiThinking: action.payload };

    default:
      return state;
  }
}
