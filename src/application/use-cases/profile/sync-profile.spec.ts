import SyncProfileUseCase from './sync-profile';
import {ProfileApi} from '../../ports/gateway-api.port';
import ProfileEntity from '../../../domain/profile/profile.entity';
import ProfileNickname from '../../../domain/profile/value-objects/profile-nickname.vo';
import UserId from '../../../domain/user/value-objects/user-id.vo';
import SessionAccessToken from '../../../domain/session/value-objects/session-access-token.vo';

jest.mock('@shared/logger', () => ({__esModule: true, default: {warn: jest.fn(), log: jest.fn(), info: jest.fn(), error: jest.fn()}}));

describe('SyncProfileUseCase', () => {
    const token = new SessionAccessToken('token');
    let api: {getMe: jest.Mock; update: jest.Mock};

    const profile = (nickname: string, avatar = '') => ProfileEntity.create({
        userId: new UserId('bot-user'),
        nickname: new ProfileNickname(nickname),
        avatar,
    });

    const serverProfile = (nickname: string, avatar: string) => ({profile: profile(nickname, avatar)});

    const useCase = (nickname: string) => new SyncProfileUseCase(api as unknown as ProfileApi, nickname, () => 0.5);

    beforeEach(() => {
        api = {getMe: jest.fn(), update: jest.fn()};
    });

    it('does nothing when nickname matches and avatar is set', async () => {
        const current = profile('bot_valera', 'preset:2');

        await expect(useCase('bot_valera').execute(token, current)).resolves.toBe(current);
        expect(api.update).not.toHaveBeenCalled();
    });

    it('sets configured nickname and random avatar for a fresh bot profile', async () => {
        api.update.mockResolvedValue(serverProfile('bot_valera', 'preset:3'));

        const result = await useCase('bot_valera').execute(token, profile('SwiftFox'));

        expect(api.update).toHaveBeenCalledWith(token, {nickname: new ProfileNickname('bot_valera'), avatar: 'preset:3'});
        expect(result.nickname.value).toBe('bot_valera');
        expect(result.avatar).toBe('preset:3');
    });

    it('changes nickname but keeps existing avatar', async () => {
        api.update.mockResolvedValue(serverProfile('bot_valera', 'preset:1'));

        await useCase('bot_valera').execute(token, profile('SwiftFox', 'preset:1'));

        expect(api.update).toHaveBeenCalledWith(token, {nickname: new ProfileNickname('bot_valera'), avatar: 'preset:1'});
    });

    it('keeps current nickname when configured one is invalid', async () => {
        api.update.mockResolvedValue(serverProfile('SwiftFox', 'preset:3'));

        await useCase('bot valera').execute(token, profile('SwiftFox'));

        expect(api.update).toHaveBeenCalledWith(token, {nickname: new ProfileNickname('SwiftFox'), avatar: 'preset:3'});
    });

    it('returns original profile on server error or failed request', async () => {
        const current = profile('SwiftFox');

        api.update.mockResolvedValueOnce({profile: null, error: {code: 4, details: 'bad'}});
        await expect(useCase('bot_valera').execute(token, current)).resolves.toBe(current);

        api.update.mockRejectedValueOnce(new Error('Gateway unavailable'));
        await expect(useCase('bot_valera').execute(token, current)).resolves.toBe(current);
    });
});
