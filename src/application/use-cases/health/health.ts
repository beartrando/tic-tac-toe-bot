import * as healthProto from "../../../contracts/proto/common/health";
import HealthCheckable from "../../ports/health-check.port";
import AppInfo from "../../ports/app-info.port";

export class HealthUseCase {
    constructor(
        private readonly authService: HealthCheckable,
        private readonly jobService: HealthCheckable,
        private readonly messageService: HealthCheckable,
        private readonly websocketClientService: HealthCheckable,
        private readonly appInfo: AppInfo,
    ) {
    }

    async execute(): Promise<healthProto.HealthReport> {
        const [authOk, jobServiceOk, messageServiceOk, websocketClientServiceOk,] = await Promise.all([
            this.authService.check(),
            this.jobService.check(),
            this.messageService.check(),
            this.websocketClientService.check(),
        ]);


        const components = {
            auth: authOk,
            job: jobServiceOk,
            message: messageServiceOk,
            websocketClient: websocketClientServiceOk,
        };

        return {
            service: this.appInfo.appName,
            status: this.toHealthStatus(
                Object.values(components).every(Boolean),
            ),
            components: Object.fromEntries(
                Object.entries(components).map(([name, ok]) => [
                    name,
                    this.toHealthStatus(ok),
                ]),
            ),
            timestamp: new Date(),
        };
    }

    private toHealthStatus(ok: boolean): healthProto.HealthStatus {
        return ok
            ? healthProto.HealthStatus.HEALTH_STATUS_OK
            : healthProto.HealthStatus.HEALTH_STATUS_FAIL;
    }
}

export default HealthUseCase;
