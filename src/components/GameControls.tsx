import { Button, Space } from 'antd';
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons';

interface GameControlsProps {
  onRestart: () => void;
  onBackToMenu?: () => void;
}

export default function GameControls({ onRestart, onBackToMenu }: GameControlsProps) {
  return (
    <div className="game-controls">
      <Space>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          onClick={onRestart}
          size="large"
        >
          重新开始
        </Button>
        {onBackToMenu && (
          <Button
            icon={<HomeOutlined />}
            onClick={onBackToMenu}
            size="large"
          >
            返回主页
          </Button>
        )}
      </Space>
    </div>
  );
}
