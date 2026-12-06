import BattleUpdatedUseCase from "./battle-updated";
import BattleEntity from "../../../domain/battle/battle.entity";
import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import BattlePlayerIds from "../../../domain/battle/value-objects/battle-player-ids.vo";
import BattleStatus from "../../../domain/battle/value-objects/battle-status.vo";
import BattleStatusEnum from "../../../domain/battle/enums/battle-status.enum";
import ProfileId from "../../../domain/profile/value-objects/profile-id.vo";
import StreamingCommands from "../../ports/streaming-commands.port";

const bot = new ProfileId("bot");
const rival = new ProfileId("rival");

// бот — первый игрок: на пустой доске его ход
const battle = (status: BattleStatusEnum): BattleEntity =>
    BattleEntity.create({
        id: new BattleId("b1"),
        playerIds: new BattlePlayerIds([bot, rival]),
        status: new BattleStatus(status),
    });

describe("BattleUpdatedUseCase", () => {
    let streaming: jest.Mocked<StreamingCommands>;
    let useCase: BattleUpdatedUseCase;

    beforeEach(() => {
        streaming = {initBattle: jest.fn(), startBattle: jest.fn(), move: jest.fn(), joinChat: jest.fn(), sendChat: jest.fn()};
        const profileService = {fetchProfile: jest.fn().mockResolvedValue({id: bot})};
        useCase = new BattleUpdatedUseCase(
            profileService as never,
            streaming,
        );
    });

    it("Ready — отправляет start", async () => {
        await useCase.execute(battle(BattleStatusEnum.Ready));

        expect(streaming.startBattle).toHaveBeenCalledTimes(1);
        expect(streaming.startBattle.mock.calls[0][0].value).toBe("b1");
        expect(streaming.move).not.toHaveBeenCalled();
    });

    it("Started и ход бота — отправляет move", async () => {
        await useCase.execute(battle(BattleStatusEnum.Started));

        expect(streaming.move).toHaveBeenCalledTimes(1);
        expect(streaming.move.mock.calls[0][0].battleId.value).toBe("b1");
    });

    it.each([
        BattleStatusEnum.Cancelled,
        BattleStatusEnum.Finished,
        BattleStatusEnum.Created,
    ])("%s — ничего не отправляет", async (status) => {
        await useCase.execute(battle(status));

        expect(streaming.startBattle).not.toHaveBeenCalled();
        expect(streaming.move).not.toHaveBeenCalled();
    });
});
