import { BOARD_SIZE } from '../constants/game';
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
      <div
        className="board"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 32px)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, 32px)`,
        }}
      >
        {board.map((row, rowIdx) =>
          row.map((cell, colIdx) => (
            <BoardCell
              key={`${rowIdx}-${colIdx}`}
              row={rowIdx}
              col={colIdx}
              value={cell}
              isWinning={isWinningCell(rowIdx, colIdx, winningLine)}
              edgeTop={rowIdx === 0}
              edgeBottom={rowIdx === BOARD_SIZE - 1}
              edgeLeft={colIdx === 0}
              edgeRight={colIdx === BOARD_SIZE - 1}
              onClick={onCellClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
