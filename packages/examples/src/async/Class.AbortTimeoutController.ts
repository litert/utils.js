import * as UtilAsync from '@litert/utils-async';
import { AbortTimeoutController } from '@litert/utils-async/class/AbortTimeoutController';
import * as LibUtils from '@litert/utils';

async function main(): Promise<void> {

    for (const controllerCtor of [
        UtilAsync.AbortTimeoutController,
        AbortTimeoutController,
        LibUtils.Async.AbortTimeoutController,
    ]) {

        const controller = new controllerCtor(5);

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
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
