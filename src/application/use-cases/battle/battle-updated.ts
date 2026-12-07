import logger from "@shared/logger";
import CurrentProfile from "../../ports/current-profile.port";
import StreamingCommands from "../../ports/streaming-commands.port";
import battleEntity from "../../../domain/battle/battle.entity";
import BattleDomain from "../../../domain/battle/battle.domain";
import BattleStatusEnum from "../../../domain/battle/enums/battle-status.enum";
import BattleStatus from "../../../domain/battle/value-objects/battle-status.vo";

export class BattleUpdatedUseCase {
    /** Эмоция в чат, когда бот ставит два знака в линию (ключ из списка эмоций фронта) */
    static readonly TWO_IN_ROW_EMOTION = 'laugh';

    constructor(
        private readonly profileService: CurrentProfile,
        private readonly streaming: StreamingCommands,
    ) {
    }

    async execute(battle: battleEntity): Promise<void> {

        const profile = await this.profileService.fetchProfile();

        if (battle.status.equals(BattleStatus.create(BattleStatusEnum.Ready))) {
            await this.streaming.startBattle(battle.id);

            return;
        }

        // ходим только в идущем бою: после отмены/выхода соперника ход не нужен
        if (!battle.status.equals(BattleStatus.create(BattleStatusEnum.Started))) {
            return;
        }

        const battleDomain = BattleDomain.of(battle);


        if (!await battleDomain.isMyTurn(profile.id)) {
            return;
        }

        try {
            const battleMove = battleDomain.resolveMove(profile.id);
            await this.streaming.move(battleMove);
            logger.log('message moved to pgBoss')

            if (battleDomain.createsTwoInRow(battleMove, profile.id)) {
                await this.streaming.sendChat(battle.id, BattleUpdatedUseCase.TWO_IN_ROW_EMOTION);
            }

        } catch (err) {
            logger.info(err)
        }
    }

}

export default BattleUpdatedUseCase;
