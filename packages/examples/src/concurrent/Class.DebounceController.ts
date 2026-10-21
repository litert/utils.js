import * as UtilConcurrent from '@litert/concurrent';
import { DebounceController } from '@litert/concurrent/class/DebounceController';
import * as LibUtils from '@litert/utils';

async function saveLatestDraft(controllerCtor: typeof DebounceController): Promise<void> {

    const saved = new LibUtils.Async.PromiseController<void>(1000);
    let draft = 'H';
    const save: UtilConcurrent.IDebouncingFunction = () => {

        console.log('Saved latest draft:', draft);
    };
    const options: UtilConcurrent.IDebounceOptions = {
        'function': save,
        'delayMs': 5,
        'maxDelayMs': 20,
    };
    const controller = new controllerCtor(options);
    controller.on('error', (error: UtilConcurrent.IDebounceControllerEvents['error'][0]) => {

        saved.reject(error);
    });
    controller.on('triggered', saved.resolve);

    try {

        controller.schedule();
        draft = 'Hello';
        controller.schedule();
        await saved.promise;
    }
    finally {

        controller.cancel();
    }
}

async function main(): Promise<void> {

    await saveLatestDraft(UtilConcurrent.DebounceController);
    await saveLatestDraft(DebounceController);
    await saveLatestDraft(LibUtils.Concurrent.DebounceController);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
