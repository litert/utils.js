import * as UtilAsync from '@litert/utils-async';

async function main(): Promise<void> {

    const controller = new UtilAsync.AbortTimeoutController(5);

    try {

        await UtilAsync.sleep(100, controller.signal);
    }
    catch (error) {

        if (!UtilAsync.E_ABORTED.isAbortedError(error)) {

            throw error;
        }

        console.log('Work cancelled by its deadline:', controller.signal.aborted);
    }
    finally {

        controller.destroy();
    }
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
