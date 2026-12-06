import BattleUpdatedUseCase from "./battle-updated";
import BattleEntity from "../../../domain/battle/battle.entity";
import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import BattlePlayerIds from "../../../domain/battle/value-objects/battle-player-ids.vo";
import BattleStatus from "../../../domain/battle/value-objects/battle-status.vo";
import BattleStatusEnum from "../../../domain/battle/enums/battle-status.enum";
import ProfileId from "../../../domain/profile/value-objects/profile-id.vo";
import ProfileService from "../../../infrastructure/profile/service";
import JobService from "../../../infrastructure/job/service";

const TOPIC = "ws-send";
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
    let jobService: { enqueue: jest.Mock };
    let useCase: BattleUpdatedUseCase;

    beforeEach(() => {
        jobService = {enqueue: jest.fn()};
        const profileService = {fetchProfile: jest.fn().mockResolvedValue({id: bot})};
        useCase = new BattleUpdatedUseCase(
            profileService as unknown as ProfileService,
            jobService as unknown as JobService,
            TOPIC,
        );
    });

    it("Ready — отправляет start", async () => {
        await useCase.execute(battle(BattleStatusEnum.Ready));

        expect(jobService.enqueue).toHaveBeenCalledTimes(1);
        expect(jobService.enqueue.mock.calls[0][1].start).toEqual({battleId: "b1"});
    });

    it("Started и ход бота — отправляет move", async () => {
        await useCase.execute(battle(BattleStatusEnum.Started));

        expect(jobService.enqueue).toHaveBeenCalledTimes(1);
        expect(jobService.enqueue.mock.calls[0][1].move).toBeDefined();
    });

    it.each([
        BattleStatusEnum.Cancelled,
        BattleStatusEnum.Finished,
        BattleStatusEnum.Created,
    ])("%s — ничего не отправляет", async (status) => {
        await useCase.execute(battle(status));

        expect(jobService.enqueue).not.toHaveBeenCalled();
    });
});
