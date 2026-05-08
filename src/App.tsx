import { useReducer, useEffect, useCallback, useRef } from 'react';
import { ConfigProvider, Layout, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { WHITE } from './constants/game';
import type { Difficulty } from './types/game';
import { gameReducer, createInitialState } from './utils/gameReducer';
import { computeAiMove } from './utils/ai';
import GameHeader from './components/GameHeader';
import GameBoard from './components/GameBoard';
import GameStatus from './components/GameStatus';
import GameControls from './components/GameControls';
import WinOverlay from './components/WinOverlay';
import './App.css';

const { Content } = Layout;

export default function App() {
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
    <ConfigProvider locale={zhCN} theme={{ algorithm: theme.defaultAlgorithm }}>
      <Layout className="app-layout">
        <Content className="app-content">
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
          <GameControls onRestart={handleRestart} />
          <WinOverlay
            visible={state.gameStatus === 'won' || state.gameStatus === 'draw'}
            winner={state.winner}
            onRestart={handleRestart}
          />
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
