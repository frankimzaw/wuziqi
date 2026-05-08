import { useReducer, useCallback } from 'react';
import { Typography, Tag, Badge, Button, Space, Modal } from 'antd';
import { ReloadOutlined, HomeOutlined, UndoOutlined } from '@ant-design/icons';
import { BOARD_SIZE, BLACK, WHITE } from '../constants/game';
import type { Board, Position } from '../types/game';
import { createEmptyBoard } from '../utils/boardUtils';
import {
  placeStone,
  serializeBoard,
  isKo,
  calculateScore,
} from '../utils/goLogic';
import GameBoard from './GameBoard';

const { Title, Text } = Typography;

interface GoGameState {
  board: Board;
  currentPlayer: typeof BLACK | typeof WHITE;
  gameStatus: 'playing' | 'ended';
  capturedByBlack: number;
  capturedByWhite: number;
  moveCount: number;
  lastMove: Position | null;
  consecutivePasses: number;
  boardHistory: string[];
  score: { black: number; white: number } | null;
}

type GoAction =
  | { type: 'PLACE_STONE'; payload: Position }
  | { type: 'PASS' }
  | { type: 'RESTART' }
  | { type: 'CALCULATE_SCORE' };

function createInitialGoState(): GoGameState {
  return {
    board: createEmptyBoard(),
    currentPlayer: BLACK,
    gameStatus: 'playing',
    capturedByBlack: 0,
    capturedByWhite: 0,
    moveCount: 0,
    lastMove: null,
    consecutivePasses: 0,
    boardHistory: [],
    score: null,
  };
}

function goReducer(state: GoGameState, action: GoAction): GoGameState {
  switch (action.type) {
    case 'PLACE_STONE': {
      if (state.gameStatus !== 'playing') return state;
      const { row, col } = action.payload;

      const result = placeStone(state.board, row, col, state.currentPlayer);
      if (!result.success) return state;

      // KO check
      if (isKo(result.newBoard, state.boardHistory)) return state;

      const captured = state.currentPlayer === BLACK
        ? result.captures.length
        : 0;
      const capturedByOpponent = state.currentPlayer === WHITE
        ? result.captures.length
        : 0;

      return {
        ...state,
        board: result.newBoard,
        currentPlayer: state.currentPlayer === BLACK ? WHITE : BLACK,
        moveCount: state.moveCount + 1,
        lastMove: { row, col },
        consecutivePasses: 0,
        boardHistory: [...state.boardHistory, serializeBoard(state.board)],
        capturedByBlack: state.capturedByBlack + captured,
        capturedByWhite: state.capturedByWhite + capturedByOpponent,
      };
    }

    case 'PASS': {
      if (state.gameStatus !== 'playing') return state;
      const newConsecutivePasses = state.consecutivePasses + 1;

      if (newConsecutivePasses >= 2) {
        // Game ends
        const score = calculateScore(state.board, {
          black: state.capturedByBlack,
          white: state.capturedByWhite,
        });
        return {
          ...state,
          gameStatus: 'ended',
          consecutivePasses: newConsecutivePasses,
          score,
        };
      }

      return {
        ...state,
        currentPlayer: state.currentPlayer === BLACK ? WHITE : BLACK,
        consecutivePasses: newConsecutivePasses,
        boardHistory: [...state.boardHistory, serializeBoard(state.board)],
      };
    }

    case 'RESTART':
      return createInitialGoState();

    default:
      return state;
  }
}

interface GoGameProps {
  onBackToMenu: () => void;
}

export default function GoGame({ onBackToMenu }: GoGameProps) {
  const [state, dispatch] = useReducer(goReducer, undefined, createInitialGoState);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'PLACE_STONE', payload: { row, col } });
    },
    [],
  );

  const handlePass = useCallback(() => {
    dispatch({ type: 'PASS' });
  }, []);

  const handleRestart = useCallback(() => {
    dispatch({ type: 'RESTART' });
  }, []);

  const turnText = state.gameStatus === 'playing'
    ? state.currentPlayer === BLACK ? '黑棋走' : '白棋走'
    : '游戏结束';

  const turnColor = state.currentPlayer === BLACK ? 'black' : 'white';

  const lastMoveDisplay = state.lastMove
    ? `${String.fromCharCode(65 + state.lastMove.col)}${BOARD_SIZE - state.lastMove.row}`
    : '-';

  return (
    <>
      <div className="game-header">
        <Title level={2} className="game-title">围棋</Title>
        <Tag color={turnColor}>{turnText}</Tag>
      </div>

      <div className="go-info">
        <div className="go-info-item">
          <span className="go-info-label">黑棋提子</span>
          <Badge count={state.capturedByBlack} showZero overflowCount={99} style={{ backgroundColor: '#333' }} />
        </div>
        <div className="go-info-item">
          <span className="go-info-label">白棋提子</span>
          <Badge count={state.capturedByWhite} showZero overflowCount={99} style={{ backgroundColor: '#999' }} />
        </div>
        <div className="go-info-item">
          <span className="go-info-label">步数</span>
          <Badge count={state.moveCount} showZero overflowCount={999} style={{ backgroundColor: '#52c41a' }} />
        </div>
        <div className="go-info-item">
          <span className="go-info-label">最后落子</span>
          <Text code>{lastMoveDisplay}</Text>
        </div>
      </div>

      <GameBoard
        board={state.board}
        winningLine={[]}
        onCellClick={handleCellClick}
      />

      <div className="game-controls">
        <Space>
          <Button
            icon={<UndoOutlined />}
            onClick={handlePass}
            size="large"
            disabled={state.gameStatus !== 'playing'}
          >
            虚手（Pass）
          </Button>
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={handleRestart}
            size="large"
          >
            重新开始
          </Button>
          <Button
            icon={<HomeOutlined />}
            onClick={onBackToMenu}
            size="large"
          >
            返回主页
          </Button>
        </Space>
      </div>

      <Modal
        open={state.gameStatus === 'ended' && state.score !== null}
        centered
        closable={false}
        footer={
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
            <Button type="primary" size="large" onClick={handleRestart}>
              再来一局
            </Button>
            <Button size="large" onClick={onBackToMenu}>
              返回主页
            </Button>
          </div>
        }
        width={400}
      >
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <Title level={3} style={{ margin: '8px 0' }}>对局结束</Title>
          {state.score && (
            <div className="go-score">
              <div className="go-score-row">
                <div className="go-score-item">
                  <div className="stone-indicator stone-indicator-black" />
                  <div>
                    <div className="go-score-label">黑棋</div>
                    <div className="go-score-value">{state.score.black.toFixed(1)}</div>
                  </div>
                </div>
                <div className="go-score-item">
                  <div className="stone-indicator stone-indicator-white" />
                  <div>
                    <div className="go-score-label">白棋（含贴目）</div>
                    <div className="go-score-value">{state.score.white.toFixed(1)}</div>
                  </div>
                </div>
              </div>
              <div className="go-result">
                {state.score.black > state.score.white
                  ? '黑棋胜！'
                  : state.score.white > state.score.black
                    ? '白棋胜！'
                    : '平局！'}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
