import { BOARD_SIZE, EMPTY } from '../constants/game';
import type { Board } from '../types/game';

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => EMPTY)
  );
}

export function deepCloneBoard(board: Board): Board {
  return board.map(row => [...row]);
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function getRelevantEmptyCells(board: Board): { row: number; col: number }[] {
  const cells: Set<string> = new Set();
  let hasStone = false;

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== EMPTY) {
        hasStone = true;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && board[nr][nc] === EMPTY) {
              cells.add(`${nr},${nc}`);
            }
          }
        }
      }
    }
  }

  if (!hasStone) {
    const center = Math.floor(BOARD_SIZE / 2);
    return [{ row: center, col: center }];
  }

  return Array.from(cells).map(key => {
    const [row, col] = key.split(',').map(Number);
    return { row, col };
  });
}
