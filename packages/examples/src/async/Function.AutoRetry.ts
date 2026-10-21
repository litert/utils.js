import * as UtilAsync from '@litert/utils-async';
import { autoRetry } from '@litert/utils-async/functions/AutoRetry';
import * as LibUtils from '@litert/utils';

async function fetchWithRetry(retry: typeof autoRetry): Promise<void> {

    const beforeRetry: UtilAsync.IBeforeRetryCallback = (context: UtilAsync.IRetryContext) => {

        console.log('Retrying temporary failure:', context.retriedTimes + 1);
    };
    const options: UtilAsync.IRetryOptions<string> = {
        'maxRetries': 2,
        'beforeRetry': beforeRetry,
        'function': (context: UtilAsync.IRetryContext): string => {

            if (context.retriedTimes === 0) {

                throw new Error('Service temporarily unavailable.');
            }

            return 'Fetched inventory';
        },
    };
    console.log(await retry(options));
}

async function main(): Promise<void> {

    await fetchWithRetry(UtilAsync.autoRetry);
    await fetchWithRetry(autoRetry);
    await fetchWithRetry(LibUtils.Async.autoRetry);

    // The default callback waits with exponential backoff and supports cancellation.
    const controller = new AbortController();
    controller.abort();
    const defaultWait: UtilAsync.IBeforeRetryCallback = UtilAsync.DEFAULT_BEFORE_RETRY;

    try {

        await defaultWait({ 'retriedTimes': 0, 'error': null, 'signal': controller.signal });
    }
    catch (error) {

        if (!UtilAsync.E_ABORTED.isAbortedError(error)) {

            throw error;
        }

        console.log('Default retry delay was cancelled.');
    }
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
