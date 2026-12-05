import ChatMessageReceivedUseCase from './chat-message-received';
import ProfileService from '../../../infrastructure/profile/service';
import JobService from '../../../infrastructure/job/service';
import ProfileId from '../../../domain/profile/value-objects/profile-id.vo';
import BattleId from '../../../domain/battle/value-objects/battle-id.vo';

describe('ChatMessageReceivedUseCase', () => {
    const botProfileId = new ProfileId('bot-profile');
    const topic = 'chat-topic';

    let enqueue: jest.Mock;
    let useCase: ChatMessageReceivedUseCase;

    beforeEach(() => {
        enqueue = jest.fn().mockResolvedValue(1);

        const profileService = {
            fetchProfile: jest.fn().mockResolvedValue({id: botProfileId}),
        } as unknown as ProfileService;

        useCase = new ChatMessageReceivedUseCase(profileService, {enqueue} as unknown as JobService, topic);
    });

    const message = (author: string, text: string) => ({
        battleId: new BattleId('battle-1'),
        authorProfileId: new ProfileId(author),
        text,
    });

    it('replies hello to rival hello', async () => {
        await useCase.execute(message('rival', 'hello'));

        expect(enqueue).toHaveBeenCalledWith(topic, expect.objectContaining({
            send: {battleId: 'battle-1', text: 'hello'},
        }));
    });

    it('ignores own hello', async () => {
        await useCase.execute(message('bot-profile', 'hello'));

        expect(enqueue).not.toHaveBeenCalled();
    });

    it.each(['laugh', 'wow', 'sad', 'HELLO'])('ignores %s', async (text) => {
        await useCase.execute(message('rival', text));

        expect(enqueue).not.toHaveBeenCalled();
    });
});
