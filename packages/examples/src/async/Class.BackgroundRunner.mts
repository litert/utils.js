import * as UtilAsync from '@litert/utils-async';
import { BackgroundRunner } from '@litert/utils-async/class/BackgroundRunner';
import * as LibUtils from '@litert/utils';

async function runDeferredNotification(runnerCtor: typeof BackgroundRunner): Promise<void> {

    const options: UtilAsync.IBackgroundRunnerOptions = {
        'waitFn': UtilAsync.DEFAULT_BG_RUNNER_WAIT_FN,
    };
    const runner = new runnerCtor(options);
    const finished = new LibUtils.Async.PromiseController<void>(1000);
    runner.on('error', (error: UtilAsync.IBackgroundRunnerEvents['error'][0]) => {

        finished.reject(error);
    });
    runner.runLater(async (): Promise<void> => {

        await LibUtils.Async.sleep(5);
        console.log('Background notification sent.');
        finished.resolve();
    });
    console.log('Request handler can return immediately.');
    await finished.promise;
}

async function main(): Promise<void> {

    await runDeferredNotification(UtilAsync.BackgroundRunner);
    await runDeferredNotification(BackgroundRunner);
    await runDeferredNotification(LibUtils.Async.BackgroundRunner);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
