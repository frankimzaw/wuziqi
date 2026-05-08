import { EMPTY, BLACK } from '../constants/game';
import type { CellState } from '../types/game';

interface BoardCellProps {
  row: number;
  col: number;
  value: CellState;
  isWinning: boolean;
  edgeTop: boolean;
  edgeBottom: boolean;
  edgeLeft: boolean;
  edgeRight: boolean;
  onClick: (row: number, col: number) => void;
}

export default function BoardCell({
  row,
  col,
  value,
  isWinning,
  edgeTop,
  edgeBottom,
  edgeLeft,
  edgeRight,
  onClick,
}: BoardCellProps) {
  const stone = value === EMPTY ? null : (
    <div
      className={`stone ${value === BLACK ? 'stone-black' : 'stone-white'} ${isWinning ? 'stone-winning' : ''}`}
    />
  );

  const edgeClass = [
    edgeTop ? 'cell-edge-top' : '',
    edgeBottom ? 'cell-edge-bottom' : '',
    edgeLeft ? 'cell-edge-left' : '',
    edgeRight ? 'cell-edge-right' : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      className={`board-cell ${edgeClass}`}
      onClick={() => onClick(row, col)}
    >
      {stone}
    </div>
  );
}
