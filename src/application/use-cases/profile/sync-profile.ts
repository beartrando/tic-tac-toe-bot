import ProfileEntity from "../../../domain/profile/profile.entity";
import ProfileNickname from "../../../domain/profile/value-objects/profile-nickname.vo";
import SessionAccessToken from "../../../domain/session/value-objects/session-access-token.vo";
import {ProfileApi} from "../../ports/gateway-api.port";
import randomAvatarPreset, {RandomSource} from "../../../domain/profile/services/random-avatar-preset";
import logger from "@shared/logger";

/**
 * Приводит профиль бота к желаемому виду:
 * - ник — из конфигурации (`BOT_NICKNAME`), если он валиден;
 * - аватарка — если её нет, случайная стандартная (`preset:1..4`), существующая не меняется.
 * Обновляет профиль только при расхождении. Ошибка не мешает боту играть: возвращается исходный профиль.
 */
export class SyncProfileUseCase {
    constructor(
        private readonly profileApi: ProfileApi,
        private readonly nickname: string,
        private readonly random: RandomSource = Math.random,
    ) {
    }

    async execute(accessToken: SessionAccessToken, profile: ProfileEntity): Promise<ProfileEntity> {
        const nickname = this.desiredNickname() ?? profile.nickname;
        const avatar = profile.avatar || randomAvatarPreset(this.random);

        if (nickname.equals(profile.nickname) && avatar === profile.avatar) {
            return profile;
        }

        try {
            const result = await this.profileApi.update(accessToken, {nickname, avatar});

            if (result.profile) {
                return result.profile;
            }

            logger.warn({error: result.error}, "⚠️ Bot profile was not updated");
        } catch (err) {
            logger.warn({err}, "⚠️ Bot profile was not updated");
        }

        return profile;
    }

    private desiredNickname(): ProfileNickname | null {
        try {
            return new ProfileNickname(this.nickname);
        } catch (err) {
            logger.warn({err}, `⚠️ Invalid BOT_NICKNAME "${this.nickname}", keeping current nickname`);
            return null;
        }
    }
}

export default SyncProfileUseCase;
