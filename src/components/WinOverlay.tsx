import { Modal, Typography } from 'antd';
import { BLACK, WHITE } from '../constants/game';

const { Title } = Typography;

interface WinOverlayProps {
  visible: boolean;
  winner: number;
  onRestart: () => void;
}

export default function WinOverlay({ visible, winner, onRestart }: WinOverlayProps) {
  const getMessage = () => {
    if (winner === BLACK) return '恭喜你赢了！';
    if (winner === WHITE) return 'AI 获胜！';
    return '平局！';
  };

  const getCharacterText = () => {
    if (winner === BLACK) return '你太厉害了，不愧是赛亚人！';
    if (winner === WHITE) return '我会变得更强回来的！';
    return '旗鼓相当，再来一局！';
  };

  return (
    <Modal
      open={visible}
      centered
      closable={false}
      footer={
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button className="ant-btn ant-btn-primary ant-btn-lg" onClick={onRestart}>
            再来一局
          </button>
        </div>
      }
      width={400}
    >
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <img
          src="/goku.jpg"
          alt="孙悟空"
          style={{
            width: 120,
            height: 'auto',
            borderRadius: 8,
            marginBottom: 12,
          }}
        />
        <Title level={3} style={{ margin: '8px 0' }}>{getMessage()}</Title>
        <p style={{ color: '#666', fontSize: 14, margin: 0 }}>{getCharacterText()}</p>
      </div>
    </Modal>
  );
}
