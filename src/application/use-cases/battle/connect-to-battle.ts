import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import JobService from "../../../infrastructure/job/service";
import * as streamingProto from "../../../contracts/proto/streaming";
import {type MessageLogger} from "@shared/persistent-logger";
import {WS_BATTLE_HANDLER, WS_CHAT_HANDLER} from "../../../infrastructure/persistent-logger/stream-constants";

export class ConnectToBattleUseCase {
    constructor(
        private readonly jobService: JobService,
        private readonly websocketSendEventTopic: string,
        private readonly websocketChatSendEventTopic: string,
        private readonly messageLogger?: MessageLogger,
    ) {
    }

    async execute(battleId: BattleId): Promise<void> {
        const request = streamingProto.BattleRequest.create({init: {battleId: battleId.value}});

        void this.messageLogger?.logOut(
            WS_BATTLE_HANDLER,
            request,
        );

        this.jobService.enqueue(this.websocketSendEventTopic, request);

        // вместе с входом в бой — вход в чат боя
        const chatRequest = streamingProto.ChatRequest.create({join: {battleId: battleId.value}});

        void this.messageLogger?.logOut(
            WS_CHAT_HANDLER,
            chatRequest,
        );

        this.jobService.enqueue(this.websocketChatSendEventTopic, chatRequest);
    }
}

export default ConnectToBattleUseCase;
