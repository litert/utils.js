import * as UtilAsync from '@litert/utils-async';
import { PromiseController } from '@litert/utils-async/class/PromiseController';
import * as LibUtils from '@litert/utils';

async function showCallbackBridge(controllerCtor: typeof PromiseController): Promise<void> {

    // Use Promise.withResolvers() when a timeout is unnecessary.
    const request = new controllerCtor<string, Error>(100);
    const resolve: UtilAsync.IPromiseResolver<string> = request.resolve;
    const reject: UtilAsync.IPromiseRejecter<Error> = request.reject;
    const handleReply = (error: Error | null, reply: string): void => {

        if (error !== null) {

            reject(error);
            return;
        }

        resolve(reply);
    };
    handleReply(null, 'Reply received');
    console.log(await request.promise);

    const expired = new controllerCtor<string>(1);

    try {

        await expired.promise;
    }
    catch (error) {

        if (!(error instanceof UtilAsync.E_TIMEOUT)) {

            throw error;
        }

        console.log('No reply arrived before the timeout.');
    }
}

async function main(): Promise<void> {

    await showCallbackBridge(UtilAsync.PromiseController);
    await showCallbackBridge(PromiseController);
    await showCallbackBridge(LibUtils.Async.PromiseController);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
