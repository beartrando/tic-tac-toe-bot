import {RawData} from "ws";
import * as streamingProto from "../../../contracts/proto/streaming";

import logger from "@shared/logger";
import {extractBattleId, extractTrackId, type MessageLogger, type SpanRegistry} from "@shared/elastic";
import WebsocketClientHandlerInterface from "../interfaces/websocket-client-handler.interface";
import BattleProtoMapper from "../../grpc/mappers/battle.proto.mapper";
import BattleUpdtedUseCaseInterface from "./battle-updted-use-case-interface";
import {BATTLE_WS_ROUTE} from "../websocket.constants";

export class BattleHandler implements WebsocketClientHandlerInterface {
    constructor(
        private readonly battleUpdatedUseCaae: BattleUpdtedUseCaseInterface,
        private readonly messageLogger?: MessageLogger,
        private readonly spanRegistry?: SpanRegistry,
    ) {
    }

    async handle(data: RawData): Promise<void> {
        try {
            const buffer = new Uint8Array(data as ArrayBuffer);
            const message = streamingProto.BattleResponse.decode(buffer);
            // logger.log("📩 Got response:", message);
            if (!message.battle) {
                return;
            }

            const trackId = extractTrackId(message);

            this.messageLogger?.logIn(
                'websocket',
                BATTLE_WS_ROUTE,
                message,
                {
                    spanId: this.spanRegistry?.take(trackId),
                    battleId: extractBattleId(message),
                    trackId,
                },
            );

            const battle = BattleProtoMapper.toDomain(message.battle);
            await this.battleUpdatedUseCaae.execute(battle);
        } catch (err) {
            logger.error("❌ Failed to parse message:", err);
        }

    }
}

export default BattleHandler;
