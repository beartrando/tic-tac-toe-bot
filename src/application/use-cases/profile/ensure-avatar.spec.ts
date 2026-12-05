import EnsureAvatarUseCase from './ensure-avatar';
import HttpClient from '../../../infrastructure/http/client';
import ProfileEntity from '../../../domain/profile/profile.entity';
import ProfileNickname from '../../../domain/profile/value-objects/profile-nickname.vo';
import UserId from '../../../domain/user/value-objects/user-id.vo';
import SessionAccessToken from '../../../domain/session/value-objects/session-access-token.vo';

jest.mock('@shared/logger', () => ({__esModule: true, default: {warn: jest.fn(), log: jest.fn(), info: jest.fn(), error: jest.fn()}}));

describe('EnsureAvatarUseCase', () => {
    const token = new SessionAccessToken('token');
    let http: {post: jest.Mock};
    let useCase: EnsureAvatarUseCase;

    const profile = (avatar = '') => ProfileEntity.create({
        userId: new UserId('bot-user'),
        nickname: new ProfileNickname('SwiftFox'),
        avatar,
    });

    beforeEach(() => {
        http = {post: jest.fn()};
        useCase = new EnsureAvatarUseCase(http as unknown as HttpClient, () => 0.5);
    });

    it('keeps existing avatar without requests', async () => {
        const current = profile('preset:2');

        await expect(useCase.execute(token, current)).resolves.toBe(current);
        expect(http.post).not.toHaveBeenCalled();
    });

    it('sets random preset keeping nickname when avatar is empty', async () => {
        http.post.mockResolvedValue({
            profile: {id: 'p1', userId: 'bot-user', nickname: 'SwiftFox', level: 1, rating: 0, experience: 0, avatar: 'preset:3'},
        });

        const result = await useCase.execute(token, profile());

        expect(http.post).toHaveBeenCalledWith('profile/update', expect.objectContaining({
            body: {nickname: 'SwiftFox', avatar: 'preset:3'},
            headers: expect.objectContaining({Authorization: 'Bearer token'}),
        }));
        expect(result.avatar).toBe('preset:3');
    });

    it('returns original profile when server responds with error', async () => {
        const current = profile();
        http.post.mockResolvedValue({error: {code: 4, details: 'bad'}});

        await expect(useCase.execute(token, current)).resolves.toBe(current);
    });

    it('returns original profile when request fails', async () => {
        const current = profile();
        http.post.mockRejectedValue(new Error('Gateway unavailable'));

        await expect(useCase.execute(token, current)).resolves.toBe(current);
    });
});
