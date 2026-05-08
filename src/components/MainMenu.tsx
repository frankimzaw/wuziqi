import { Typography, Card } from 'antd';
import {
  ThunderboltOutlined,
  NodeIndexOutlined,
} from '@ant-design/icons';
import type { GameMode } from '../types/game';

const { Title, Text } = Typography;

interface MainMenuProps {
  onSelectMode: (mode: Exclude<GameMode, 'menu'>) => void;
}

export default function MainMenu({ onSelectMode }: MainMenuProps) {
  return (
    <div className="main-menu">
      <Title level={2} className="main-menu-title">棋类游戏</Title>
      <Text className="main-menu-subtitle">请选择游戏模式</Text>
      <div className="main-menu-cards">
        <Card
          hoverable
          className="mode-card"
          onClick={() => onSelectMode('gomoku')}
        >
          <ThunderboltOutlined className="mode-card-icon" />
          <Title level={3}>五子棋</Title>
          <Text className="mode-card-desc">人机对战 · 五子连珠</Text>
        </Card>
        <Card
          hoverable
          className="mode-card"
          onClick={() => onSelectMode('go')}
        >
          <NodeIndexOutlined className="mode-card-icon" />
          <Title level={3}>围棋</Title>
          <Text className="mode-card-desc">双人对弈 · 提子围空</Text>
        </Card>
      </div>
    </div>
  );
}
