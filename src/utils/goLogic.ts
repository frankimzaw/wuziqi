import { BOARD_SIZE, EMPTY, BLACK, WHITE } from '../constants/game';
import type { Board, CellState, Position } from '../types/game';
import { deepCloneBoard, inBounds } from './boardUtils';

export interface GoPlaceResult {
  success: boolean;
  captures: Position[];
  newBoard: Board;
}

/**
 * Find all connected stones of the same color starting from (row, col).
 */
export function getGroup(board: Board, row: number, col: number): Position[] {
  const color = board[row][col];
  if (color === EMPTY) return [];

  const visited = new Set<string>();
  const group: Position[] = [];
  const stack: Position[] = [{ row, col }];

  while (stack.length > 0) {
    const pos = stack.pop()!;
    const key = `${pos.row},${pos.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    group.push(pos);

    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = pos.row + dr;
      const nc = pos.col + dc;
      if (inBounds(nr, nc) && board[nr][nc] === color && !visited.has(`${nr},${nc}`)) {
        stack.push({ row: nr, col: nc });
      }
    }
  }

  return group;
}

/**
 * Count liberties (empty adjacent intersections) of a group.
 */
export function countLiberties(board: Board, group: Position[]): number {
  const liberties = new Set<string>();

  for (const pos of group) {
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nr = pos.row + dr;
      const nc = pos.col + dc;
      if (inBounds(nr, nc) && board[nr][nc] === EMPTY) {
        liberties.add(`${nr},${nc}`);
      }
    }
  }

  return liberties.size;
}

/**
 * Try to place a stone and apply Go capture rules.
 * Returns success/false, captured stones, and resulting board.
 */
export function placeStone(
  board: Board,
  row: number,
  col: number,
  player: CellState
): GoPlaceResult {
  if (board[row][col] !== EMPTY) {
    return { success: false, captures: [], newBoard: board };
  }

  const newBoard = deepCloneBoard(board);
  newBoard[row][col] = player;
  const opponent = player === BLACK ? WHITE : BLACK;

  // Check adjacent opponent groups for capture
  const allCaptured: Position[] = [];
  for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc) && newBoard[nr][nc] === opponent) {
      const group = getGroup(newBoard, nr, nc);
      if (countLiberties(newBoard, group) === 0) {
        allCaptured.push(...group);
      }
    }
  }

  // Remove captured stones
  for (const pos of allCaptured) {
    newBoard[pos.row][pos.col] = EMPTY;
  }

  // Check suicide (own group has no liberties after placement)
  const ownGroup = getGroup(newBoard, row, col);
  if (countLiberties(newBoard, ownGroup) === 0) {
    // Only illegal if no captures were made
    if (allCaptured.length === 0) {
      return { success: false, captures: [], newBoard: board };
    }
  }

  return { success: true, captures: allCaptured, newBoard };
}

/**
 * Serialize board to string for KO / history comparison.
 */
export function serializeBoard(board: Board): string {
  return board.map(row => row.join('')).join('');
}

/**
 * Check if the new board state would violate KO (same as previous state).
 */
export function isKo(newBoard: Board, history: string[]): boolean {
  const key = serializeBoard(newBoard);
  return history.includes(key);
}

/**
 * Calculate final score using territory counting.
 * White gets 6.5 komi for handicap.
 */
export function calculateScore(board: Board, captures: { black: number; white: number }): {
  black: number;
  white: number;
} {
  const KOMI = 6.5;
  let blackScore = captures.black;
  let whiteScore = captures.white;
  const visited = new Set<string>();

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === EMPTY && !visited.has(`${r},${c}`)) {
        // Flood fill to find territory
        const territory: Position[] = [];
        const borders = new Set<CellState>();
        const stack: Position[] = [{ row: r, col: c }];

        while (stack.length > 0) {
          const pos = stack.pop()!;
          const key = `${pos.row},${pos.col}`;
          if (visited.has(key)) continue;
          if (board[pos.row][pos.col] !== EMPTY) continue;
          visited.add(key);
          territory.push(pos);

          for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
            const nr = pos.row + dr;
            const nc = pos.col + dc;
            if (!inBounds(nr, nc)) continue;
            if (board[nr][nc] === EMPTY && !visited.has(`${nr},${nc}`)) {
              stack.push({ row: nr, col: nc });
            } else if (board[nr][nc] !== EMPTY) {
              borders.add(board[nr][nc] as CellState);
            }
          }
        }

        // Territory owned by player who surrounds it
        if (borders.size === 1) {
          const owner = borders.values().next().value;
          if (owner === BLACK) blackScore += territory.length;
          else if (owner === WHITE) whiteScore += territory.length;
        }
        // Neutral area: split evenly
        else if (borders.size > 1) {
          blackScore += Math.floor(territory.length / 2);
          whiteScore += Math.ceil(territory.length / 2);
        }
      }
    }
  }

  whiteScore += KOMI;
  return { black: blackScore, white: whiteScore };
}
