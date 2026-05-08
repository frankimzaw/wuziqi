import { EMPTY, BLACK } from '../constants/game';
import type { CellState } from '../types/game';

interface BoardCellProps {
  row: number;
  col: number;
  value: CellState;
  isWinning: boolean;
  onClick: (row: number, col: number) => void;
}

export default function BoardCell({
  row,
  col,
  value,
  isWinning,
  onClick,
}: BoardCellProps) {
  const stone = value === EMPTY ? null : (
    <div
      className={`stone ${value === BLACK ? 'stone-black' : 'stone-white'} ${isWinning ? 'stone-winning' : ''}`}
    />
  );

  return (
    <div className="board-cell" onClick={() => onClick(row, col)}>
      {stone}
    </div>
  );
}
