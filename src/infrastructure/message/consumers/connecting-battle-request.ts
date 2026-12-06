import * as streamingProto from "../../../contracts/proto/streaming";
import UseCaseInterface from "../interfaces/use-case.interface";
import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import ConnectToBattleUseCase from "../../../application/use-cases/battle/connect-to-battle";
import logger from "@shared/logger";


export class ConnectingBattleRequestConsumer implements UseCaseInterface<streamingProto.BattleJoinBot> {
    constructor(
        private readonly connectToBattleUseCase: ConnectToBattleUseCase,
    ) {
    }

    async execute(topic: string, partition: number, messages: streamingProto.BattleJoinBot[]): Promise<void> {
        // по порядку: ошибка одного сообщения логируется и не мешает остальным
        for (const message of messages) {
            await this.handle(message);
        }
    }

    private async handle(message: streamingProto.BattleJoinBot): Promise<void> {
        try {
            logger.log('message received', message);
            await this.connectToBattleUseCase.execute(new BattleId(message.battleId));
        } catch (error) {
            logger.error(`[Kafka] Failed to process message`, {
                rawValue: message.battleId,
                error,
            });
        }
    }

}

export default ConnectingBattleRequestConsumer;
