import { Typography, Select } from 'antd';
import { DIFFICULTY_OPTIONS } from '../constants/game';
import type { Difficulty } from '../types/game';

const { Title } = Typography;

interface GameHeaderProps {
  difficulty: Difficulty;
  onDifficultyChange: (value: Difficulty) => void;
}

export default function GameHeader({ difficulty, onDifficultyChange }: GameHeaderProps) {
  return (
    <div className="game-header">
      <Title level={2} className="game-title">五子棋</Title>
      <div className="difficulty-selector">
        <span className="difficulty-label">AI 难度：</span>
        <Select
          value={difficulty}
          onChange={onDifficultyChange}
          options={DIFFICULTY_OPTIONS.map(d => ({ value: d.value, label: d.label }))}
          style={{ width: 120 }}
        />
      </div>
    </div>
  );
}
