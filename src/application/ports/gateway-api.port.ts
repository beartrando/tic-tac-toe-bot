import DeviceDeviceId from "../../domain/device/value-objects/device-device-id.vo";
import SessionEntity from "../../domain/session/session-entity";
import SessionAccessToken from "../../domain/session/value-objects/session-access-token.vo";
import SessionRefreshToken from "../../domain/session/value-objects/sesion-refresh-token.vo";
import ProfileEntity from "../../domain/profile/profile.entity";
import ProfileNickname from "../../domain/profile/value-objects/profile-nickname.vo";

/**
 * Auth через HTTP-gateway. null — сессию не выдали.
 */
export interface AuthApi {
    anonymousSignIn(deviceId: DeviceDeviceId): Promise<SessionEntity | null>;

    refreshTokens(refreshToken: SessionRefreshToken): Promise<SessionEntity | null>;
}

export interface ProfileUpdate {
    nickname: ProfileNickname;
    avatar: string;
}

/** Результат обновления: обновлённый профиль или ошибка сервера. */
export interface ProfileUpdateResult {
    profile: ProfileEntity | null;
    error?: unknown;
}

/**
 * Профиль бота через HTTP-gateway.
 */
export interface ProfileApi {
    getMe(accessToken: SessionAccessToken): Promise<ProfileEntity | null>;

    update(accessToken: SessionAccessToken, update: ProfileUpdate): Promise<ProfileUpdateResult>;
}
