import BattleBoard from "./battle-board.vo";
import BattleCellValueEnum from "../enums/battle-cell-value.enum";

const {X, O, EMPTY: _} = BattleCellValueEnum;

describe("BattleBoard.createsTwoInRow", () => {
    test("два своих знака в линии и свободная третья клетка — угроза", () => {
        const board = new BattleBoard([X, _, _, _, O, _, _, _, _]);

        expect(board.createsTwoInRow(2, X)).toBe(true);
    });

    test("первый знак на пустой доске — не угроза", () => {
        expect(BattleBoard.empty().createsTwoInRow(4, X)).toBe(false);
    });

    test("линия перекрыта соперником — не угроза", () => {
        const board = new BattleBoard([X, O, _, _, _, _, _, _, _]);

        expect(board.createsTwoInRow(2, X)).toBe(false);
    });

    test("выигрывающий ход — не угроза", () => {
        const board = new BattleBoard([X, X, _, _, O, _, _, _, O]);

        expect(board.createsTwoInRow(2, X)).toBe(false);
    });

    test("старая пара в другой линии не считается: ход должен её создать", () => {
        const board = new BattleBoard([X, X, _, O, O, _, _, _, _]);

        expect(board.createsTwoInRow(8, X)).toBe(false);
    });
});
