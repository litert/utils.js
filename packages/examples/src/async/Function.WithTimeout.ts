import * as UtilAsync from '@litert/utils-async';

async function showDeadline(): Promise<void> {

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

        await UtilAsync.withTimeout(1, task, options);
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
    console.log('Cached report:', await UtilAsync.withTimeout(100, Promise.resolve('cached report')));
}

async function main(): Promise<void> {

    await showDeadline();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
