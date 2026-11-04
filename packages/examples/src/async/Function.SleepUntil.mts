import * as UtilAsync from '@litert/utils-async';
import { sleepUntil } from '@litert/utils-async/functions/SleepUntil';
import * as LibUtils from '@litert/utils';

async function main(): Promise<void> {

    const PUBLISH_DELAY_MS = 20;
    const CANCEL_AFTER_MS = 5;
    const CANCELLED_PUBLISH_DELAY_MS = 1000;

    console.log('Scheduling a product announcement.');
    const publishAt = Date.now() + PUBLISH_DELAY_MS;
    await UtilAsync.sleepUntil(publishAt);
    console.log('Publication window is open.');

    // The same deadline is now in the past, so no timer is needed.
    await sleepUntil(publishAt);
    console.log('Elapsed publication deadline requires no further wait.');

    const ac = new AbortController();
    const cancelTimer = setTimeout(() => {

        ac.abort();
    }, CANCEL_AFTER_MS);

    try {

        console.log('Scheduling a follow-up announcement with cancellation.');
        await LibUtils.Async.sleepUntil(
            Date.now() + CANCELLED_PUBLISH_DELAY_MS,
            ac.signal
        );
        throw new Error('The follow-up announcement should have been cancelled.');
    }
    catch (error) {

        if (!(error instanceof UtilAsync.E_ABORTED)) {

            throw error;
        }

        console.log('Follow-up announcement cancelled before publication.');
    }
    finally {

        clearTimeout(cancelTimer);
    }
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
