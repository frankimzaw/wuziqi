import { BOARD_SIZE, WIN_LENGTH, DIRECTIONS } from '../constants/game';
import type { Board, CellState, Position } from '../types/game';

export function checkWin(
  board: Board,
  lastMove: Position,
  player: CellState
): Position[] | null {
  const { row, col } = lastMove;

  for (const [dx, dy] of DIRECTIONS) {
    const line: Position[] = [{ row, col }];

    // Extend in positive direction
    let r = row + dx;
    let c = col + dy;
    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
      line.push({ row: r, col: c });
      r += dx;
      c += dy;
    }

    // Extend in negative direction
    r = row - dx;
    c = col - dy;
    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
      line.unshift({ row: r, col: c });
      r -= dx;
      c -= dy;
    }

    if (line.length >= WIN_LENGTH) {
      return line;
    }
  }

  return null;
}

export function checkDraw(moveCount: number): boolean {
  return moveCount >= BOARD_SIZE * BOARD_SIZE;
}
