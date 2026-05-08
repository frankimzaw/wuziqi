import { Tag, Badge, Spin } from 'antd';
import { BLACK } from '../constants/game';

interface GameStatusProps {
  currentPlayer: number;
  moveCount: number;
  gameStatus: string;
  isAiThinking: boolean;
}

export default function GameStatus({
  currentPlayer,
  moveCount,
  gameStatus,
  isAiThinking,
}: GameStatusProps) {
  const turnText =
    gameStatus === 'playing'
      ? currentPlayer === BLACK
        ? '你的回合（黑子）'
        : 'AI 思考中...'
      : gameStatus === 'won'
        ? '游戏结束'
        : '平局';

  const turnColor = currentPlayer === BLACK ? 'black' : 'white';

  return (
    <div className="game-status">
      <div className="turn-indicator">
        {isAiThinking ? (
          <Spin size="small" style={{ marginRight: 8 }} />
        ) : (
          <Tag color={turnColor}>{turnText}</Tag>
        )}
      </div>
      <Badge count={moveCount} showZero overflowCount={999} style={{ backgroundColor: '#52c41a' }}>
        <span className="move-count-label">步数</span>
      </Badge>
    </div>
  );
}
