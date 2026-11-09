/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { SingleFlightController } from './SingleFlightController.js';

NodeTest.describe('Module Concurrent - Class SingleFlightController', () => {

    NodeTest.it('B-M-00001: Shares pending calls by key while different keys run independently', async () => {

        let release!: () => void;
        const gate = new Promise<void>((resolve) => { release = resolve; });
        let executions = 0;
        const controller = new SingleFlightController(
            async (id: number, amount: number): Promise<number> => {

                executions++;
                await gate;
                return id + amount;
            },
            (id) => String(id),
        );

        const first = controller.call(1, 10);
        const duplicate = controller.call(1, 99);
        const independent = controller.call(2, 20);
        NodeAssert.strictEqual(executions, 2);

        release();
        NodeAssert.deepStrictEqual(await Promise.all([first, duplicate, independent]), [11, 11, 22]);
        NodeAssert.strictEqual(await controller.call(1, 5), 6);
        NodeAssert.strictEqual(executions, 3);
    });

    NodeTest.it('B-M-00002: The wrapper shares pending calls and starts a new call after completion', async () => {

        let release!: () => void;
        const gate = new Promise<void>((resolve) => { release = resolve; });
        let executions = 0;
        const wrapped = SingleFlightController.wrap(async (input: number): Promise<number> => {

            executions++;
            await gate;
            return input * 2;
        }, null);

        const first = wrapped(2);
        const duplicate = wrapped(3);
        NodeAssert.strictEqual(executions, 1);
        release();
        NodeAssert.deepStrictEqual(await Promise.all([first, duplicate]), [4, 4]);
        NodeAssert.strictEqual(await wrapped(3), 6);
        NodeAssert.strictEqual(executions, 2);
    });

    NodeTest.it('B-F-00001: Shares a rejection and allows a new attempt after failure', async () => {

        let rejectPending!: (error: Error) => void;
        const pending = new Promise<string>((_resolve, reject) => { rejectPending = reject; });
        let executions = 0;
        const controller = new SingleFlightController((): Promise<string> => {

            executions++;
            return executions === 1 ? pending : Promise.resolve('recovered');
        }, null);

        const first = controller.call();
        const duplicate = controller.call();
        const settled = Promise.allSettled([first, duplicate]);
        const failure = new Error('read failed');
        rejectPending(failure);
        const outcomes = await settled;

        NodeAssert.deepStrictEqual(outcomes, [
            { status: 'rejected', reason: failure },
            { status: 'rejected', reason: failure },
        ]);
        NodeAssert.strictEqual(executions, 1);
        NodeAssert.strictEqual(await controller.call(), 'recovered');
        NodeAssert.strictEqual(executions, 2);
    });

    NodeTest.it('B-F-00002: Propagates key and synchronous callback errors without blocking retries', async () => {

        const failure = new Error('failed synchronously');
        let executions = 0;
        const controller = new SingleFlightController((): Promise<string> => {

            executions++;
            if (executions === 1) {
                throw failure;
            }
            return Promise.resolve('recovered');
        }, null);
        await NodeAssert.rejects(controller.call(), (error) => error === failure);
        NodeAssert.strictEqual(await controller.call(), 'recovered');
        NodeAssert.strictEqual(executions, 2);

        const keyFailure = new Error('key failed');
        const badKey = new SingleFlightController(async () => 'unused', () => { throw keyFailure; });
        await NodeAssert.rejects(badKey.call(), (error) => error === keyFailure);
    });

    NodeTest.it('B-E-00001: A null key maker shares pending calls regardless of arguments', async () => {

        let release!: () => void;
        const gate = new Promise<void>((resolve) => { release = resolve; });
        let executions = 0;
        const controller = new SingleFlightController(async (input: number): Promise<number> => {

            executions++;
            await gate;
            return input;
        }, null);

        const first = controller.call(1);
        const duplicate = controller.call(2);
        NodeAssert.strictEqual(executions, 1);
        release();
        NodeAssert.deepStrictEqual(await Promise.all([first, duplicate]), [1, 1]);
    });
});
