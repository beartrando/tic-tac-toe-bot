import BattleCellValueEnum from "../enums/battle-cell-value.enum";
import BATTLE_LINES from "../battle-lines";

export class BattleBoard {
    readonly cells: readonly BattleCellValueEnum[];

    constructor(cells: readonly BattleCellValueEnum[]) {
        const values = cells.length === 0
            ? Array(9).fill(BattleCellValueEnum.EMPTY)
            : [...cells];

        if (values.length !== 9) {
            throw new Error("BattleBoard must contain 9 cells");
        }

        if (
            values.some(
                cell => !Object.values(BattleCellValueEnum).includes(cell),
            )
        ) {
            throw new Error("Invalid cell value");
        }

        this.cells = values;
    }

    static empty(): BattleBoard {
        return new BattleBoard(
            Array(9).fill(BattleCellValueEnum.EMPTY),
        );
    }

    move(
        cellIndex: number,
        value: BattleCellValueEnum,
    ): BattleBoard {
        if (cellIndex < 0 || cellIndex >= this.cells.length) {
            throw new Error("Invalid cell index");
        }

        if (this.cells[cellIndex] !== BattleCellValueEnum.EMPTY) {
            throw new Error("Cell is not empty");
        }

        const cells = [...this.cells];
        cells[cellIndex] = value;

        return new BattleBoard(cells);
    }

    /**
     * Ход value в cellIndex ставит два знака в линию при свободной третьей клетке
     * (угроза победы следующим ходом). Выигрывающий ход сюда не относится.
     */
    createsTwoInRow(
        cellIndex: number,
        value: BattleCellValueEnum,
    ): boolean {
        const cells = this.move(cellIndex, value).cells;

        return BATTLE_LINES.some(line => {
            if (!line.includes(cellIndex)) {
                return false;
            }

            const marks = line.filter(idx => cells[idx] === value).length;
            const empty = line.filter(idx => cells[idx] === BattleCellValueEnum.EMPTY).length;

            return marks === 2 && empty === 1;
        });
    }
}

export default BattleBoard;
