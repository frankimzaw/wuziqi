import { useState } from 'react';
import { ConfigProvider, Layout, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { GameMode } from './types/game';
import MainMenu from './components/MainMenu';
import GomokuGame from './components/GomokuGame';
import GoGame from './components/GoGame';
import './App.css';

const { Content } = Layout;

export default function App() {
  const [mode, setMode] = useState<GameMode>('menu');

  return (
    <ConfigProvider locale={zhCN} theme={{ algorithm: theme.defaultAlgorithm }}>
      <Layout className="app-layout">
        <Content className="app-content">
          {mode === 'menu' && (
            <MainMenu onSelectMode={setMode} />
          )}
          {mode === 'gomoku' && (
            <GomokuGame onBackToMenu={() => setMode('menu')} />
          )}
          {mode === 'go' && (
            <GoGame onBackToMenu={() => setMode('menu')} />
          )}
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
