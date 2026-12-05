import * as streamingProto from "../../contracts/proto/streaming";
import {WebsocketClientRoute} from "./websocket.client";
import {BATTLE_WS_ROUTE, CHAT_WS_ROUTE} from "./websocket.constants";

export const battleWebsocketRoute: WebsocketClientRoute<streamingProto.BattleRequest> = {
    path: BATTLE_WS_ROUTE,
    spanName: 'ws.battle.send',
    encode: message => streamingProto.BattleRequest.encode(message).finish(),
};

export const chatWebsocketRoute: WebsocketClientRoute<streamingProto.ChatRequest> = {
    path: CHAT_WS_ROUTE,
    spanName: 'ws.chat.send',
    encode: message => streamingProto.ChatRequest.encode(message).finish(),
};
