/**
 * Drive delayed work with mocked time rather than waiting in real time.
 */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import * as NodeTimer from 'node:timers/promises';
import * as UtilTest from '@litert/utils-test';

NodeTest.it('B-M-00001: Should finish delayed work using mocked time', async (ctx) => {

    ctx.mock.timers.enable({ 'apis': ['setTimeout', 'Date'] });

    const options: UtilTest.IAutoTickMsOptions = { 'tickMs': 100 };

    const notification = await UtilTest.autoTickMs(ctx, async () => {

        await NodeTimer.setTimeout(1000);
        return 'Notification delivered';
    }, options);
    console.log(notification);
    NodeAssert.strictEqual(notification, 'Notification delivered');

    const receipt = await UtilTest.autoTickMs(ctx, NodeTimer.setTimeout(500, 'Receipt recorded'), options);
    console.log(receipt);
    NodeAssert.strictEqual(receipt, 'Receipt recorded');

    const archive = await UtilTest.autoTickMs(ctx, async () => {

        await NodeTimer.setTimeout(200);
        return 'Archived';
    }, options);
    console.log(archive);
    NodeAssert.strictEqual(archive, 'Archived');
}).catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
