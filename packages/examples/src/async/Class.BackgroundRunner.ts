import * as UtilAsync from '@litert/utils-async';

async function runDeferredNotification(): Promise<void> {

    const options: UtilAsync.IBackgroundRunnerOptions = {
        'waitFn': UtilAsync.DEFAULT_BG_RUNNER_WAIT_FN,
    };
    const runner = new UtilAsync.BackgroundRunner(options);
    const finished = new UtilAsync.PromiseController<void>(1000);
    runner.on('error', (error: UtilAsync.IBackgroundRunnerEvents['error'][0]) => {

        finished.reject(error);
    });
    runner.runLater(async (): Promise<void> => {

        await UtilAsync.sleep(5);
        console.log('Background notification sent.');
        finished.resolve();
    });
    console.log('Request handler can return immediately.');
    await finished.promise;
}

async function main(): Promise<void> {

    await runDeferredNotification();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
