/** Temporarily configure a service while preserving the caller's environment. */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import * as UtilTest from '@litert/utils-test';
import { withEnv } from '@litert/utils-test/functions/WithEnv';
import * as LibUtils from '@litert/utils';

NodeTest.it('B-M-00001: Should restore environment after sync and async work', async () => {

    const originalMode = process.env['UTILS_EXAMPLE_MODE'];
    const syncMode = UtilTest.withEnv({ 'UTILS_EXAMPLE_MODE': 'preview' }, () => {

        return process.env['UTILS_EXAMPLE_MODE'];
    });
    console.log('Synchronous service mode:', syncMode);
    NodeAssert.strictEqual(syncMode, 'preview');
    NodeAssert.strictEqual(process.env['UTILS_EXAMPLE_MODE'], originalMode);

    // Await the returned promise before checking restoration or starting another override.
    const asyncMode = await withEnv({ 'UTILS_EXAMPLE_MODE': 'worker' }, async () => {

        await Promise.resolve();
        return process.env['UTILS_EXAMPLE_MODE'];
    });
    console.log('Asynchronous service mode:', asyncMode);
    NodeAssert.strictEqual(asyncMode, 'worker');
    NodeAssert.strictEqual(process.env['UTILS_EXAMPLE_MODE'], originalMode);

    const bundledMode = LibUtils.Test.withEnv({ 'UTILS_EXAMPLE_MODE': 'batch' }, () => {

        return process.env['UTILS_EXAMPLE_MODE'];
    });
    console.log('Bundle service mode:', bundledMode);
    NodeAssert.strictEqual(bundledMode, 'batch');
    NodeAssert.strictEqual(process.env['UTILS_EXAMPLE_MODE'], originalMode);
}).catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
