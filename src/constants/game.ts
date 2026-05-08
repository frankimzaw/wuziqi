export const BOARD_SIZE = 19;
export const WIN_LENGTH = 5;
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

export const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: '简单' },
  { value: 'medium', label: '中等' },
  { value: 'hard', label: '困难' },
] as const;

export const DIRECTIONS = [
  [0, 1],   // horizontal
  [1, 0],   // vertical
  [1, 1],   // diagonal \
  [1, -1],  // diagonal /
] as const;
