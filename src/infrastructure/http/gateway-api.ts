import HttpClient from "./client";
import bearerHeaders from "../auth/helpers/bearer-headers";
import ProfileProtoMapper from "../grpc/mappers/profile.proto.mapper";
import {AuthApi, ProfileApi, ProfileUpdate, ProfileUpdateResult} from "../../application/ports/gateway-api.port";
import DeviceDeviceId from "../../domain/device/value-objects/device-device-id.vo";
import SessionEntity from "../../domain/session/session-entity";
import SessionAccessToken from "../../domain/session/value-objects/session-access-token.vo";
import SessionRefreshToken from "../../domain/session/value-objects/sesion-refresh-token.vo";
import ProfileEntity from "../../domain/profile/profile.entity";

/**
 * Auth/Profile API поверх HTTP-gateway: маршруты, заголовки и маппинг ответов.
 */
export class HttpGatewayApi implements AuthApi, ProfileApi {
    constructor(private readonly http: HttpClient) {
    }

    async anonymousSignIn(deviceId: DeviceDeviceId): Promise<SessionEntity | null> {
        const resp = await this.http.post("auth/anonymousSignIn", {body: {deviceId: deviceId.value}});
        return HttpGatewayApi.session(resp);
    }

    async refreshTokens(refreshToken: SessionRefreshToken): Promise<SessionEntity | null> {
        const resp = await this.http.post("auth/refreshTokens", {body: {token: refreshToken.value}});
        return HttpGatewayApi.session(resp);
    }

    async getMe(accessToken: SessionAccessToken): Promise<ProfileEntity | null> {
        const resp = await this.http.get("profile/getMe", {headers: bearerHeaders(accessToken)});
        return resp?.profile ? ProfileProtoMapper.toDomain(resp.profile) : null;
    }

    async update(accessToken: SessionAccessToken, update: ProfileUpdate): Promise<ProfileUpdateResult> {
        const resp = await this.http.post("profile/update", {
            headers: bearerHeaders(accessToken),
            body: {nickname: update.nickname.value, avatar: update.avatar},
        });

        return resp?.profile
            ? {profile: ProfileProtoMapper.toDomain(resp.profile)}
            : {profile: null, error: resp?.error};
    }

    private static session(resp: any): SessionEntity | null {
        if (!resp?.session) {
            return null;
        }

        return new SessionEntity(
            new SessionAccessToken(resp.session.accessToken),
            new SessionRefreshToken(resp.session.refreshToken),
        );
    }
}

export default HttpGatewayApi;
