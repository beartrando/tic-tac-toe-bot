import {RawData} from "ws";
import logger from "@shared/logger";
import {type MessageLogger} from "@shared/persistent-logger";
import {runWithTraceparent, SpanKind, withSpan} from "@shared/otel";

import * as streamingProto from "../../../contracts/proto/streaming";
import WebsocketClientHandlerInterface from "../interfaces/websocket-client-handler.interface";
import ChatMessageReceivedUseCase from "../../../application/use-cases/chat/chat-message-received";
import BattleId from "../../../domain/battle/value-objects/battle-id.vo";
import ProfileId from "../../../domain/profile/value-objects/profile-id.vo";
import {WS_CHAT_HANDLER} from "../../persistent-logger/stream-constants";

export class ChatHandler implements WebsocketClientHandlerInterface {
    constructor(
        private readonly chatMessageReceivedUseCase: ChatMessageReceivedUseCase,
        private readonly messageLogger?: MessageLogger,
    ) {
    }

    async handle(data: RawData): Promise<void> {
        let response: streamingProto.ChatResponse;

        try {
            response = streamingProto.ChatResponse.decode(new Uint8Array(data as ArrayBuffer));
        } catch (err) {
            logger.error("❌ Failed to decode chat response:", err);
            return;
        }

        return runWithTraceparent(response.traceparent, () =>
            withSpan(
                'ws.chat.response',
                async () => {
                    try {
                        if (response.error) {
                            logger.warn("⚠️ Chat error:", response.error);
                            return;
                        }

                        if (!response.message) {
                            return;
                        }

                        this.messageLogger?.logIn(WS_CHAT_HANDLER, response.message);

                        await this.chatMessageReceivedUseCase.execute({
                            battleId: new BattleId(response.message.battleId),
                            authorProfileId: new ProfileId(response.message.authorProfileId),
                            text: response.message.text,
                        });
                    } catch (err) {
                        logger.error("❌ Failed to handle chat message:", err);
                    }
                },
                {
                    kind: SpanKind.CONSUMER,
                    attributes: {'messaging.system': 'websocket'},
                },
            ),
        );
    }
}

export default ChatHandler;
