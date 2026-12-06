import BattleId from "../../domain/battle/value-objects/battle-id.vo";
import BattleMove from "../../domain/battle/value-objects/battle-move.vo";

/**
 * Команды бота в streaming (бой и чат боя).
 */
export interface StreamingCommands {
    initBattle(battleId: BattleId): Promise<void>;

    startBattle(battleId: BattleId): Promise<void>;

    move(move: BattleMove): Promise<void>;

    joinChat(battleId: BattleId): Promise<void>;

    sendChat(battleId: BattleId, text: string): Promise<void>;
}

export default StreamingCommands;
