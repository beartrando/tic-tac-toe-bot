import logger from "@shared/logger";
import * as streamingProto from "../../../contracts/proto/streaming";
import WebsocketClientService from "../../websocket/client.service";

export class SendToChatConsumer {
    constructor(
        private readonly chatClientService: WebsocketClientService,
    ) {
    }

    async execute(message: streamingProto.ChatRequest): Promise<void> {
        try {
            await this.chatClientService.send(message);
        } catch (error) {
            logger.error(`[Websocket] Failed to send chat message`, {
                rawValue: message,
                error,
            });
            throw error;
        }
    }
}

export default SendToChatConsumer;
