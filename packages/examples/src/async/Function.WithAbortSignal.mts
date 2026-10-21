import * as UtilAsync from '@litert/utils-async';
import { withAbortSignal } from '@litert/utils-async/functions/WithAbortSignal';
import * as LibUtils from '@litert/utils';

async function showCancellation(run: typeof withAbortSignal): Promise<void> {

    const controller = new AbortController();
    const task = UtilAsync.sleep(10).then(() => 'download complete');
    const options: UtilAsync.IWithAbortSignalOptions<string> = {
        'collectResult': (error, download) => {

            if (error !== null) {

                console.error(error);
                process.exitCode = 1;
                return;
            }

            console.log('Download finished after cancellation:', download);
        },
    };
    const waiting = run(controller.signal, task, options);
    controller.abort();

    try {

        await waiting;
    }
    catch (error) {

        if (!UtilAsync.E_ABORTED.isAbortedError(error)) {

            throw error;
        }

        console.log('Stopped waiting for the download.');
    }

    // To cancel the work itself, also pass the signal to the underlying API.
    await task;
}

async function main(): Promise<void> {

    await showCancellation(UtilAsync.withAbortSignal);
    await showCancellation(withAbortSignal);
    await showCancellation(LibUtils.Async.withAbortSignal);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
