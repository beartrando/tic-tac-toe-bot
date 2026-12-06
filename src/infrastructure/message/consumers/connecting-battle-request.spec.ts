import ConnectingBattleRequestConsumer from './connecting-battle-request';
import ConnectToBattleUseCase from '../../../application/use-cases/battle/connect-to-battle';

jest.mock('@shared/logger', () => ({__esModule: true, default: {log: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn()}}));

describe('ConnectingBattleRequestConsumer', () => {
    it('connects to battles in order and awaits each one', async () => {
        const events: string[] = [];
        const execute = jest.fn(async (battleId: {value: string}) => {
            events.push(`start:${battleId.value}`);
            await Promise.resolve();
            events.push(`end:${battleId.value}`);
            if (battleId.value === 'b1') {
                throw new Error('boom');
            }
        });

        const consumer = new ConnectingBattleRequestConsumer({execute} as unknown as ConnectToBattleUseCase);

        await consumer.execute('topic', 0, [{battleId: 'b1'}, {battleId: 'b2'}]);

        expect(events).toEqual(['start:b1', 'end:b1', 'start:b2', 'end:b2']);
    });
});
