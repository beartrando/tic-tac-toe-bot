export const jobConsumersConfig = {
    websocketSendEvent: process.env.PG_BOSS_WEBSOCKET_SEND_EVENT ?? 'pg-boss.websocket-send-event',
    websocketChatSendEvent: process.env.PG_BOSS_WEBSOCKET_CHAT_SEND_EVENT ?? 'pg-boss.websocket-chat-send-event',
}

export default jobConsumersConfig;
