import ChatMessageReceivedUseCase from './chat-message-received';
import CurrentProfile from '../../ports/current-profile.port';
import StreamingCommands from '../../ports/streaming-commands.port';
import ProfileId from '../../../domain/profile/value-objects/profile-id.vo';
import BattleId from '../../../domain/battle/value-objects/battle-id.vo';

describe('ChatMessageReceivedUseCase', () => {
    const botProfileId = new ProfileId('bot-profile');

    let sendChat: jest.Mock;
    let useCase: ChatMessageReceivedUseCase;

    beforeEach(() => {
        sendChat = jest.fn().mockResolvedValue(undefined);

        const profileService = {
            fetchProfile: jest.fn().mockResolvedValue({id: botProfileId}),
        } as unknown as CurrentProfile;

        useCase = new ChatMessageReceivedUseCase(profileService, {sendChat} as unknown as StreamingCommands);
    });

    const message = (author: string, text: string) => ({
        battleId: new BattleId('battle-1'),
        authorProfileId: new ProfileId(author),
        text,
    });

    it('replies hello to rival hello', async () => {
        await useCase.execute(message('rival', 'hello'));

        expect(sendChat).toHaveBeenCalledWith(new BattleId('battle-1'), 'hello');
    });

    it('ignores own hello', async () => {
        await useCase.execute(message('bot-profile', 'hello'));

        expect(sendChat).not.toHaveBeenCalled();
    });

    it.each(['laugh', 'wow', 'sad', 'HELLO'])('ignores %s', async (text) => {
        await useCase.execute(message('rival', text));

        expect(sendChat).not.toHaveBeenCalled();
    });
});
