import type { Board, Position } from '../types/game';
import BoardCell from './BoardCell';

interface GameBoardProps {
  board: Board;
  winningLine: Position[];
  onCellClick: (row: number, col: number) => void;
}

function isWinningCell(row: number, col: number, winningLine: Position[]): boolean {
  return winningLine.some(p => p.row === row && p.col === col);
}

export default function GameBoard({ board, winningLine, onCellClick }: GameBoardProps) {
  return (
    <div className="board-container">
      <div className="board">
        {board.map((row, rowIdx) =>
          row.map((cell, colIdx) => (
            <BoardCell
              key={`${rowIdx}-${colIdx}`}
              row={rowIdx}
              col={colIdx}
              value={cell}
              isWinning={isWinningCell(rowIdx, colIdx, winningLine)}
              onClick={onCellClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
