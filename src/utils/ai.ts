import { BOARD_SIZE, EMPTY, BLACK, WHITE, DIRECTIONS } from '../constants/game';
import type { Board, CellState, Difficulty, Position } from '../types/game';
import { inBounds, getRelevantEmptyCells } from './boardUtils';

function scanDirection(
  board: Board,
  row: number,
  col: number,
  dx: number,
  dy: number,
  player: CellState,
): { count: number; openEnds: number } {
  let count = 1;
  let openEnds = 0;

  // Scan forward
  let r = row + dx;
  let c = col + dy;
  while (inBounds(r, c) && board[r][c] === player) {
    count++;
    r += dx;
    c += dy;
  }
  if (inBounds(r, c) && board[r][c] === EMPTY) openEnds++;

  // Scan backward
  r = row - dx;
  c = col - dy;
  while (inBounds(r, c) && board[r][c] === player) {
    count++;
    r -= dx;
    c -= dy;
  }
  if (inBounds(r, c) && board[r][c] === EMPTY) openEnds++;

  return { count, openEnds };
}

function patternScore(count: number, openEnds: number): number {
  if (count >= 5) return 1_000_000;
  if (openEnds === 0) return 0;

  const table: Record<number, Record<number, number>> = {
    4: { 1: 10_000, 2: 100_000 },
    3: { 1: 500, 2: 5_000 },
    2: { 1: 50, 2: 200 },
    1: { 1: 1, 2: 10 },
  };

  return table[count]?.[openEnds] ?? 0;
}

function evaluatePoint(
  board: Board,
  row: number,
  col: number,
  player: CellState,
): number {
  let totalScore = 0;

  for (const [dx, dy] of DIRECTIONS) {
    const { count, openEnds } = scanDirection(board, row, col, dx, dy, player);
    totalScore += patternScore(count, openEnds);
  }

  return totalScore;
}

function getBestMove(board: Board, aiPlayer: CellState, difficulty: Difficulty): Position {
  const opponent = aiPlayer === BLACK ? WHITE : BLACK;
  const candidates: { pos: Position; score: number }[] = [];
  const relevantCells = getRelevantEmptyCells(board);
  const center = Math.floor(BOARD_SIZE / 2);

  for (const { row, col } of relevantCells) {
    const offScore = evaluatePoint(board, row, col, aiPlayer);
    const defScore = evaluatePoint(board, row, col, opponent);
    let score = 0;

    switch (difficulty) {
      case 'easy':
        if (defScore >= 10_000) {
          score = defScore;
        } else {
          score = offScore * 0.3 + Math.random() * 10;
        }
        break;
      case 'medium':
        score = offScore * 1.1 + defScore * 1.0;
        break;
      case 'hard': {
        score = offScore * 1.3 + defScore * 1.1;
        const centerDist = Math.abs(row - center) + Math.abs(col - center);
        score += (BOARD_SIZE - 1 - centerDist) * 0.5;
        break;
      }
    }

    candidates.push({ pos: { row, col }, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.pos ?? { row: center, col: center };
}

/**
 * Check if the given player has an immediate winning move.
 */
function findImmediateWin(board: Board, player: CellState): Position | null {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== EMPTY) continue;
      board[r][c] = player;
      const result = evaluatePoint(board, r, c, player);
      board[r][c] = EMPTY;
      if (result >= 1_000_000) return { row: r, col: c };
    }
  }
  return null;
}

export function computeAiMove(
  board: Board,
  aiPlayer: CellState,
  difficulty: Difficulty,
): Position {
  const opponent = aiPlayer === BLACK ? WHITE : BLACK;

  // Hard mode: check immediate wins/blocks first
  if (difficulty === 'hard') {
    // Check if AI can win immediately
    const winMove = findImmediateWin(board, aiPlayer);
    if (winMove) return winMove;

    // Check if opponent can win and block
    const blockMove = findImmediateWin(board, opponent);
    if (blockMove) return blockMove;
  }

  return getBestMove(board, aiPlayer, difficulty);
}
