/** Линии поля 3×3, заполнение которых одним знаком даёт победу */
export const BATTLE_LINES: readonly (readonly [number, number, number])[] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

export default BATTLE_LINES;
