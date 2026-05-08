import { Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

interface GameControlsProps {
  onRestart: () => void;
}

export default function GameControls({ onRestart }: GameControlsProps) {
  return (
    <div className="game-controls">
      <Button
        type="primary"
        icon={<ReloadOutlined />}
        onClick={onRestart}
        size="large"
      >
        重新开始
      </Button>
    </div>
  );
}
