import * as streamingProto from "../../../contracts/proto/streaming";
import JobService from "../../../infrastructure/job/service";
import ProfileService from "../../../infrastructure/profile/service";
import ProfileId from "../../../domain/profile/value-objects/profile-id.vo";
import BattleId from "../../../domain/battle/value-objects/battle-id.vo";

export interface ReceivedChatMessage {
    battleId: BattleId;
    authorProfileId: ProfileId;
    text: string;
}

/**
 * Бот отвечает приветствием на чужое приветствие, остальное игнорирует.
 */
export class ChatMessageReceivedUseCase {
    static readonly HELLO = 'hello';

    constructor(
        private readonly profileService: ProfileService,
        private readonly jobService: JobService,
        private readonly websocketChatSendEventTopic: string,
    ) {
    }

    async execute(message: ReceivedChatMessage): Promise<void> {
        if (message.text !== ChatMessageReceivedUseCase.HELLO) {
            return;
        }

        const profile = await this.profileService.fetchProfile();

        if (profile.id.equals(message.authorProfileId)) {
            return;
        }

        const request = streamingProto.ChatRequest.create({
            send: {battleId: message.battleId.value, text: ChatMessageReceivedUseCase.HELLO},
        });

        await this.jobService.enqueue(this.websocketChatSendEventTopic, request);
    }
}

export default ChatMessageReceivedUseCase;
