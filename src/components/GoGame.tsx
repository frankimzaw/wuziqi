import { useReducer, useCallback, useEffect } from 'react';
import { Typography, Tag, Badge, Button, Space, Modal, Spin, Select } from 'antd';
import { ReloadOutlined, HomeOutlined, UndoOutlined, RobotOutlined } from '@ant-design/icons';
import { BOARD_SIZE, BLACK, WHITE, DIFFICULTY_OPTIONS } from '../constants/game';
import type { Board, Position, Difficulty } from '../types/game';
import { createEmptyBoard } from '../utils/boardUtils';
import {
  placeStone,
  serializeBoard,
  isKo,
  calculateScore,
  getGoAiMove,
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
  isAiThinking: boolean;
  difficulty: Difficulty;
}

type GoAction =
  | { type: 'PLACE_STONE'; payload: Position }
  | { type: 'AI_MOVE'; payload: Position | null }
  | { type: 'PASS' }
  | { type: 'RESTART' }
  | { type: 'SET_AI_THINKING'; payload: boolean }
  | { type: 'SET_DIFFICULTY'; payload: Difficulty };

function createInitialGoState(difficulty: Difficulty = 'medium'): GoGameState {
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
    isAiThinking: false,
    difficulty,
  };
}

function goReducer(state: GoGameState, action: GoAction): GoGameState {
  switch (action.type) {
    case 'PLACE_STONE': {
      if (state.gameStatus !== 'playing' || state.isAiThinking) return state;
      if (state.currentPlayer !== BLACK) return state;
      const { row, col } = action.payload;

      const result = placeStone(state.board, row, col, BLACK);
      if (!result.success) return state;
      if (isKo(result.newBoard, state.boardHistory)) return state;

      return {
        ...state,
        board: result.newBoard,
        currentPlayer: WHITE,
        moveCount: state.moveCount + 1,
        lastMove: { row, col },
        consecutivePasses: 0,
        boardHistory: [...state.boardHistory, serializeBoard(state.board)],
        capturedByBlack: state.capturedByBlack + result.captures.length,
      };
    }

    case 'AI_MOVE': {
      if (state.gameStatus !== 'playing') return state;

      if (action.payload === null) {
        const newConsecutivePasses = state.consecutivePasses + 1;
        if (newConsecutivePasses >= 2) {
          const score = calculateScore(state.board, {
            black: state.capturedByBlack,
            white: state.capturedByWhite,
          });
          return {
            ...state,
            gameStatus: 'ended',
            consecutivePasses: newConsecutivePasses,
            isAiThinking: false,
            score,
          };
        }
        return {
          ...state,
          currentPlayer: BLACK,
          consecutivePasses: newConsecutivePasses,
          boardHistory: [...state.boardHistory, serializeBoard(state.board)],
          isAiThinking: false,
        };
      }

      const { row, col } = action.payload;
      const result = placeStone(state.board, row, col, WHITE);
      if (!result.success) return state;

      return {
        ...state,
        board: result.newBoard,
        currentPlayer: BLACK,
        moveCount: state.moveCount + 1,
        lastMove: { row, col },
        consecutivePasses: 0,
        boardHistory: [...state.boardHistory, serializeBoard(state.board)],
        capturedByWhite: state.capturedByWhite + result.captures.length,
        isAiThinking: false,
      };
    }

    case 'PASS': {
      if (state.gameStatus !== 'playing' || state.isAiThinking) return state;
      const newConsecutivePasses = state.consecutivePasses + 1;

      if (newConsecutivePasses >= 2) {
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
        currentPlayer: WHITE,
        consecutivePasses: newConsecutivePasses,
        boardHistory: [...state.boardHistory, serializeBoard(state.board)],
      };
    }

    case 'SET_AI_THINKING':
      return { ...state, isAiThinking: action.payload };

    case 'SET_DIFFICULTY':
      return createInitialGoState(action.payload);

    case 'RESTART':
      return createInitialGoState(state.difficulty);

    default:
      return state;
  }
}

interface GoGameProps {
  onBackToMenu: () => void;
}

export default function GoGame({ onBackToMenu }: GoGameProps) {
  const [state, dispatch] = useReducer(goReducer, 'medium' as Difficulty, createInitialGoState);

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

  const handleDifficultyChange = useCallback((value: Difficulty) => {
    dispatch({ type: 'SET_DIFFICULTY', payload: value });
  }, []);

  // AI auto-move when it's AI's turn
  useEffect(() => {
    if (state.gameStatus !== 'playing' || state.currentPlayer !== WHITE) return;

    dispatch({ type: 'SET_AI_THINKING', payload: true });

    const delay = state.difficulty === 'hard' ? 600 : 300;

    const timer = setTimeout(() => {
      const move = getGoAiMove(state.board, WHITE, state.boardHistory, state.difficulty);
      dispatch({ type: 'AI_MOVE', payload: move ?? null });
    }, delay);

    return () => clearTimeout(timer);
  }, [state.currentPlayer, state.gameStatus, state.board, state.boardHistory, state.difficulty]);

  const turnText = state.gameStatus === 'playing'
    ? state.currentPlayer === BLACK ? '你的回合（黑棋）' : 'AI 思考中...'
    : '游戏结束';

  const turnColor = state.currentPlayer === BLACK ? 'black' : 'white';

  const lastMoveDisplay = state.lastMove
    ? `${String.fromCharCode(65 + state.lastMove.col)}${BOARD_SIZE - state.lastMove.row}`
    : '-';

  return (
    <>
      <div className="game-header">
        <Title level={2} className="game-title">围棋</Title>
        <div className="difficulty-selector">
          <span className="difficulty-label">AI 难度：</span>
          <Select
            value={state.difficulty}
            onChange={handleDifficultyChange}
            options={DIFFICULTY_OPTIONS.map(d => ({ value: d.value, label: d.label }))}
            style={{ width: 120 }}
            disabled={state.isAiThinking}
          />
        </div>
        {state.isAiThinking ? (
          <Spin size="small" />
        ) : (
          <Tag color={turnColor}>{turnText}</Tag>
        )}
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
          {state.isAiThinking ? (
            <Button icon={<RobotOutlined />} size="large" disabled>
              <span>AI 思考中 <Spin size="small" /></span>
            </Button>
          ) : (
            <Button
              icon={<UndoOutlined />}
              onClick={handlePass}
              size="large"
              disabled={state.gameStatus !== 'playing' || state.currentPlayer !== BLACK}
            >
              虚手（Pass）
            </Button>
          )}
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
                    <div className="go-score-label">黑棋（你）</div>
                    <div className="go-score-value">{state.score.black.toFixed(1)}</div>
                  </div>
                </div>
                <div className="go-score-item">
                  <div className="stone-indicator stone-indicator-white" />
                  <div>
                    <div className="go-score-label">白棋（AI，含贴目）</div>
                    <div className="go-score-value">{state.score.white.toFixed(1)}</div>
                  </div>
                </div>
              </div>
              <div className="go-result">
                {state.score.black > state.score.white
                  ? '你赢了！🎉'
                  : state.score.white > state.score.black
                    ? 'AI 获胜！'
                    : '平局！'}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
