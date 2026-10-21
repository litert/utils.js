import * as UtilAsync from '@litert/utils-async';
import { withTimeout } from '@litert/utils-async/functions/WithTimeout';
import * as LibUtils from '@litert/utils';

async function showDeadline(run: typeof withTimeout): Promise<void> {

    const task = UtilAsync.sleep(20).then(() => 'generated report');
    const options: UtilAsync.IWithTimeoutOptions<string> = {
        'collectResult': (error, report) => {

            if (error !== null) {

                console.error(error);
                process.exitCode = 1;
                return;
            }

            console.log('Report finished after deadline:', report);
        },
    };

    try {

        await run(1, task, options);
    }
    catch (error) {

        if (!(error instanceof UtilAsync.E_TIMEOUT)) {

            throw error;
        }

        const context: UtilAsync.IAsyncErrorContext = error.context;
        console.log('Deadline reached; task is still available:', Boolean(context.unresolvedPromise));
    }

    // A deadline limits waiting; it does not cancel the underlying task.
    await task;
    console.log('Cached report:', await run(100, Promise.resolve('cached report')));
}

async function main(): Promise<void> {

    await showDeadline(UtilAsync.withTimeout);
    await showDeadline(withTimeout);
    await showDeadline(LibUtils.Async.withTimeout);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
