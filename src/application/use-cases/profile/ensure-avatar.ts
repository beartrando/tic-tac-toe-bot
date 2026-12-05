import HttpClient from "../../../infrastructure/http/client";
import ProfileEntity from "../../../domain/profile/profile.entity";
import bearerHeaders from "../../../infrastructure/auth/helpers/bearer-headers";
import SessionAccessToken from "../../../domain/session/value-objects/session-access-token.vo";
import ProfileProtoMapper from "../../../infrastructure/grpc/mappers/profile.proto.mapper";
import randomAvatarPreset, {RandomSource} from "../../../domain/profile/services/random-avatar-preset";
import logger from "@shared/logger";

/**
 * Если у бота нет аватарки — назначает случайную стандартную (`preset:1..4`),
 * ник не меняет. Ошибка не мешает боту играть: возвращается исходный профиль.
 */
export class EnsureAvatarUseCase {
    constructor(
        private readonly httpClient: HttpClient,
        private readonly random: RandomSource = Math.random,
    ) {
    }

    async execute(accessToken: SessionAccessToken, profile: ProfileEntity): Promise<ProfileEntity> {
        if (profile.avatar) {
            return profile;
        }

        try {
            const resp = await this.httpClient.post("profile/update", {
                headers: bearerHeaders(accessToken),
                body: {
                    nickname: profile.nickname.value,
                    avatar: randomAvatarPreset(this.random),
                },
            });

            if (resp?.profile) {
                return ProfileProtoMapper.toDomain(resp.profile);
            }

            logger.warn({error: resp?.error}, "⚠️ Bot avatar was not set");
        } catch (err) {
            logger.warn({err}, "⚠️ Bot avatar was not set");
        }

        return profile;
    }
}

export default EnsureAvatarUseCase;
