import DeviceDeviceId from "../../../domain/device/value-objects/device-device-id.vo";
import SessionEntity from "../../../domain/session/session-entity";
import {AuthApi} from "../../ports/gateway-api.port";

export class AnonymousSignInUseCase {
    constructor(
        private readonly authApi: AuthApi,
    ) {
    }

    async execute(deviceId: DeviceDeviceId): Promise<SessionEntity> {
        const session = await this.authApi.anonymousSignIn(deviceId);

        if (!session) {
            throw new Error("Not authenticated");
        }

        return session;
    }
}

export default AnonymousSignInUseCase;
