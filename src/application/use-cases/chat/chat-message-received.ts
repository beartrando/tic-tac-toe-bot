import CurrentProfile from "../../ports/current-profile.port";
import StreamingCommands from "../../ports/streaming-commands.port";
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
        private readonly profileService: CurrentProfile,
        private readonly streaming: StreamingCommands,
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

        await this.streaming.sendChat(message.battleId, ChatMessageReceivedUseCase.HELLO);
    }
}

export default ChatMessageReceivedUseCase;
