import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import StreamingCommands from "../../ports/streaming-commands.port";

export class ConnectToBattleUseCase {
    constructor(
        private readonly streaming: StreamingCommands,
    ) {
    }

    async execute(battleId: BattleId): Promise<void> {
        await this.streaming.initBattle(battleId);
        // вместе с входом в бой — вход в чат боя
        await this.streaming.joinChat(battleId);
    }
}

export default ConnectToBattleUseCase;
