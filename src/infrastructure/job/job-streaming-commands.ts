import * as streamingProto from "../../contracts/proto/streaming";
import {type MessageLogger} from "@shared/persistent-logger";
import StreamingCommands from "../../application/ports/streaming-commands.port";
import BattleId from "../../domain/battle/value-objects/battle-id.vo";
import BattleMove from "../../domain/battle/value-objects/battle-move.vo";
import BattleMoveProtoMapper from "../grpc/mappers/battle-move.proto.mapper";
import {WS_BATTLE_HANDLER, WS_CHAT_HANDLER} from "../persistent-logger/stream-constants";
import JobService from "./service";

/**
 * Команды в streaming через pg-boss: воркер пересылает их в websocket боя / чата.
 */
export class JobStreamingCommands implements StreamingCommands {
    constructor(
        private readonly jobService: JobService,
        private readonly battleTopic: string,
        private readonly chatTopic: string,
        private readonly messageLogger?: MessageLogger,
    ) {
    }

    async initBattle(battleId: BattleId): Promise<void> {
        const request = streamingProto.BattleRequest.create({init: {battleId: battleId.value}});
        void this.messageLogger?.logOut(WS_BATTLE_HANDLER, request);
        await this.jobService.enqueue(this.battleTopic, request);
    }

    async startBattle(battleId: BattleId): Promise<void> {
        const request = streamingProto.BattleRequest.create({start: {battleId: battleId.value}});
        await this.jobService.enqueue(this.battleTopic, request);
    }

    async move(move: BattleMove): Promise<void> {
        const request = streamingProto.BattleRequest.create({move: BattleMoveProtoMapper.toProto(move)});
        void this.messageLogger?.logIn(WS_BATTLE_HANDLER, request);
        await this.jobService.enqueue(this.battleTopic, request);
    }

    async joinChat(battleId: BattleId): Promise<void> {
        const request = streamingProto.ChatRequest.create({join: {battleId: battleId.value}});
        void this.messageLogger?.logOut(WS_CHAT_HANDLER, request);
        await this.jobService.enqueue(this.chatTopic, request);
    }

    async sendChat(battleId: BattleId, text: string): Promise<void> {
        const request = streamingProto.ChatRequest.create({send: {battleId: battleId.value, text}});
        await this.jobService.enqueue(this.chatTopic, request);
    }
}

export default JobStreamingCommands;
