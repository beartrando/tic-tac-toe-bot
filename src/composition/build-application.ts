import HttpGatewayApi from "../infrastructure/http/gateway-api";
import JobStreamingCommands from "../infrastructure/job/job-streaming-commands";
import appConfig from "../infrastructure/app/app.config";
import Application from "../application/application";

import GrpcService from "../infrastructure/grpc/service";

import AuthService from "../infrastructure/auth/service";
import authConfig from "../infrastructure/auth/auth.config";
import JobService from "../infrastructure/job/service";
import jobConfig from "../infrastructure/job/configs/job.config";
import messageConfig from "../infrastructure/message/configs/message.config";
import messageProducersConfig from "../infrastructure/message/configs/producers.config";
import grpcConfig from "../infrastructure/grpc/configs/grpc.config";
import HealthUseCase from "../application/use-cases/health/health";
import websocketClientConfig from "../infrastructure/websocket/configs/websocket-client.config";
import MessageService from "../infrastructure/message/service";
import WebsocketClientService from "../infrastructure/websocket/client.service";
import StatusUseCase from "../application/use-cases/health/status";
import LivezUseCase from "../application/use-cases/health/livez";
import ReadyzUseCase from "../application/use-cases/health/readyz";
import HealthHandler from "../infrastructure/grpc/handlers/health.handler";
import messageConsumersConfig from "../infrastructure/message/configs/consumers.config";
import jobConsumersConfig from "../infrastructure/job/configs/job.consumers.config";
import SendToStreamConsumer from "../infrastructure/job/consumers/send-to-stream.consumer";
import HttpClient from "../infrastructure/http/client";
import httpClientConfig from "../infrastructure/http/configs/http.client.config";
import WebsocketClient from "../infrastructure/websocket/websocket.client";
import ProfileService from "../infrastructure/profile/service";
import BattleHandler from "../infrastructure/websocket/handlers/battle.handler";
import BattleUpdatedUseCase from "../application/use-cases/battle/battle-updated";
import AnonymousSignInUseCase from "../application/use-cases/auth/anonimous-sign-in";
import DeviceDeviceId from "../domain/device/value-objects/device-device-id.vo";
import domainBattleConfig from "../domain/device/config/config";
import FetchProfileUseCase from "../application/use-cases/profile/fetch-profile";
import SyncProfileUseCase from "../application/use-cases/profile/sync-profile";
import domainProfileConfig from "../domain/profile/config/config";
import ConnectToBattleUseCase from "../application/use-cases/battle/connect-to-battle";
import ConnectingBattleRequestConsumer from "../infrastructure/message/consumers/connecting-battle-request";
import RefreshTokensUseCase from "../application/use-cases/auth/refresh-tokens";
import {ElasticService, MessageLogger} from "@shared/persistent-logger";
import elasticConfig from "../infrastructure/persistent-logger/elastic.config";
import persistentLoggerMessagesConfig from "../infrastructure/persistent-logger/persistent-logger-messages.config";
import {battleWebsocketRoute, chatWebsocketRoute} from "../infrastructure/websocket/websocket.routes";
import ChatHandler from "../infrastructure/websocket/handlers/chat.handler";
import ChatMessageReceivedUseCase from "../application/use-cases/chat/chat-message-received";
import SendToChatConsumer from "../infrastructure/job/consumers/send-to-chat.consumer";


function buildApplication() {

    // Elasticsearch: транспортные сообщения (in/out)
    const elasticService = new ElasticService(elasticConfig);

    const messageLogger = new MessageLogger(elasticService, persistentLoggerMessagesConfig);

    const httpService = new HttpClient(
        httpClientConfig.host,
        httpClientConfig.port,
    );

    const gatewayApi = new HttpGatewayApi(httpService);

    const deviceId = new DeviceDeviceId(domainBattleConfig.deviceId);
    const anonimousSignInUseCase = new AnonymousSignInUseCase(gatewayApi);
    const refreshTokensUseCase = new RefreshTokensUseCase(gatewayApi);

    const authService = new AuthService(authConfig, anonimousSignInUseCase, refreshTokensUseCase, deviceId);
    const fetchProfileUseCase = new FetchProfileUseCase(gatewayApi);
    const syncProfileUseCase = new SyncProfileUseCase(gatewayApi, domainProfileConfig.nickname);
    const profileService = new ProfileService(authService, fetchProfileUseCase, syncProfileUseCase);

    const jobService = new JobService(
        jobConfig,
        messageConfig,
        messageProducersConfig,
    );

    const messageService = new MessageService(
        messageConfig,
    );

    const streamingCommands = new JobStreamingCommands(
        jobService,
        jobConsumersConfig.websocketSendEvent,
        jobConsumersConfig.websocketChatSendEvent,
        messageLogger,
    );

    const battleMoveUseCase = new BattleUpdatedUseCase(
        profileService,
        streamingCommands,
    );
    const battleHandler = new BattleHandler(battleMoveUseCase, messageLogger);

    const websocketClient = new WebsocketClient(
        authService,
        profileService,
        websocketClientConfig,
        battleHandler,
        battleWebsocketRoute,
    );

    const websocketClientService = new WebsocketClientService(websocketClient);

    const chatMessageReceivedUseCase = new ChatMessageReceivedUseCase(
        profileService,
        streamingCommands,
    );
    const chatHandler = new ChatHandler(chatMessageReceivedUseCase, messageLogger);

    const chatClient = new WebsocketClient(
        authService,
        profileService,
        websocketClientConfig,
        chatHandler,
        chatWebsocketRoute,
    );

    const chatClientService = new WebsocketClientService(chatClient);

    const connectToBattleUseCase = new ConnectToBattleUseCase(streamingCommands);
    const connectingBattleRequestConsumer = new ConnectingBattleRequestConsumer(connectToBattleUseCase);

    const sendToStreamConsumer = new SendToStreamConsumer(websocketClientService);

    jobService.registerWorker(
        jobConsumersConfig.websocketSendEvent,
        sendToStreamConsumer.execute.bind(sendToStreamConsumer)
    );

    const sendToChatConsumer = new SendToChatConsumer(chatClientService);

    jobService.registerWorker(
        jobConsumersConfig.websocketChatSendEvent,
        sendToChatConsumer.execute.bind(sendToChatConsumer)
    );

    const healthUseCase = new HealthUseCase(
        authService,
        jobService,
        messageService,
        websocketClientService,
        appConfig,
    );

    messageService.addConsumer(
        messageConsumersConfig.botConnectingRequest,
        connectingBattleRequestConsumer.execute.bind(connectingBattleRequestConsumer)
    );

    const statusUseCase = new StatusUseCase(appConfig);
    const livezUseCase = new LivezUseCase();
    const readyzUseCase = new ReadyzUseCase();

    const healthHandler = new HealthHandler(
        healthUseCase,
        statusUseCase,
        livezUseCase,
        readyzUseCase,
    );

    const grpcService = new GrpcService(
        grpcConfig.port,
        healthHandler,
    );

    return new Application(
        authService,
        grpcService,
        jobService,
        messageService,
        websocketClientService,
        elasticService,
        chatClientService,
    );
}

export default buildApplication;
