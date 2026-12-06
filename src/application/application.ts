import logger from "@shared/logger";
import LifecycleComponent from "./ports/lifecycle.port";
import type {ElasticService} from "@shared/persistent-logger";

export class Application {
    constructor(
        private readonly authService: LifecycleComponent,
        private readonly grpcService: LifecycleComponent,
        private readonly jobService: LifecycleComponent,
        private readonly messageService: LifecycleComponent,
        private readonly websocketClientService: LifecycleComponent,
        private readonly elasticService: ElasticService,
        // чат не критичен: не входит в health, ошибка подключения не роняет старт
        private readonly chatClientService: LifecycleComponent,
    ) {
    }

    async start(): Promise<void> {
        const shutdown = async () => {
            logger.info("🛑 Shutting down...");

            await this.stop();

            process.exit(0);
        };

        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);


        try {
            await this.authService.start();
            await this.messageService.start();
            await this.jobService.start();
            await this.grpcService.start();
            await this.websocketClientService.start();

            try {
                await this.chatClientService.start();
            } catch (err) {
                logger.warn({err}, '⚠️ Chat websocket is unavailable, will reconnect');
            }

            if (!await this.elasticService.check()) {
                logger.warn(
                    '⚠️ Elasticsearch is unavailable, messages will not be indexed',
                );
            }

            logger.info(
                '🚀 Bot service started',
            );
        } catch (err) {
            logger.error(
                {err},
                '💥 Failed to start Bot service',
            );
            process.exit(1);
        }
    }

    async stop() {
        await this.chatClientService.stop();
        await this.websocketClientService.stop();
        await this.authService.stop();
        await this.grpcService.stop();
        await this.jobService.stop();
        await this.messageService.stop();
        await this.elasticService.stop();
    }
}

export default Application;
