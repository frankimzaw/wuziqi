import { useReducer, useEffect, useCallback, useRef } from 'react';
import { WHITE } from '../constants/game';
import type { Difficulty } from '../types/game';
import { gameReducer, createInitialState } from '../utils/gameReducer';
import { computeAiMove } from '../utils/ai';
import GameHeader from './GameHeader';
import GameBoard from './GameBoard';
import GameStatus from './GameStatus';
import GameControls from './GameControls';
import WinOverlay from './WinOverlay';

interface GomokuGameProps {
  onBackToMenu: () => void;
}

export default function GomokuGame({ onBackToMenu }: GomokuGameProps) {
  const [state, dispatch] = useReducer(gameReducer, 'medium', createInitialState);
  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'PLACE_STONE', payload: { row, col } });
    },
    [],
  );

  const handleRestart = useCallback(() => {
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    dispatch({ type: 'RESTART' });
  }, []);

  const handleDifficultyChange = useCallback((value: Difficulty) => {
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    dispatch({ type: 'SET_DIFFICULTY', payload: value });
  }, []);

  // AI move effect
  useEffect(() => {
    if (state.isAiThinking && state.currentPlayer === WHITE && state.gameStatus === 'playing') {
      const delay = state.difficulty === 'hard' ? 600 : 300;
      aiTimerRef.current = setTimeout(() => {
        const move = computeAiMove(state.board, WHITE, state.difficulty);
        dispatch({ type: 'AI_MOVE', payload: move });
        aiTimerRef.current = null;
      }, delay);
    }

    return () => {
      if (aiTimerRef.current) {
        clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [state.isAiThinking, state.currentPlayer, state.gameStatus, state.board, state.difficulty]);

  return (
    <>
      <GameHeader
        difficulty={state.difficulty}
        onDifficultyChange={handleDifficultyChange}
      />
      <GameStatus
        currentPlayer={state.currentPlayer}
        moveCount={state.moveCount}
        gameStatus={state.gameStatus}
        isAiThinking={state.isAiThinking}
      />
      <GameBoard
        board={state.board}
        winningLine={state.winningLine}
        onCellClick={handleCellClick}
      />
      <GameControls onRestart={handleRestart} onBackToMenu={onBackToMenu} />
      <WinOverlay
        visible={state.gameStatus === 'won' || state.gameStatus === 'draw'}
        winner={state.winner}
        onRestart={handleRestart}
      />
    </>
  );
}
