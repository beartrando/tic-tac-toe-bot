import ProfileEntity from "../../../domain/profile/profile.entity";
import SessionAccessToken from "../../../domain/session/value-objects/session-access-token.vo";
import {ProfileApi} from "../../ports/gateway-api.port";

export class FetchProfileUseCase {
    constructor(
        private readonly profileApi: ProfileApi,
    ) {
    }

    async execute(accessToken: SessionAccessToken): Promise<ProfileEntity | null> {
        return this.profileApi.getMe(accessToken);
    }
}

export default FetchProfileUseCase;
