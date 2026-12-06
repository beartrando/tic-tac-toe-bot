import SessionRefreshToken from "../../../domain/session/value-objects/sesion-refresh-token.vo";
import SessionEntity from "../../../domain/session/session-entity";
import {AuthApi} from "../../ports/gateway-api.port";

export class RefreshTokensUseCase {
    constructor(
        private readonly authApi: AuthApi,
    ) {
    }

    async execute(refreshToken: SessionRefreshToken): Promise<SessionEntity> {
        const session = await this.authApi.refreshTokens(refreshToken);

        if (!session) {
            throw new Error("Not authenticated");
        }

        return session;
    }
}

export default RefreshTokensUseCase;
