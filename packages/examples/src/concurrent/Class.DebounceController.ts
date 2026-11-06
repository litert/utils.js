import * as UtilAsync from '@litert/utils-async';
import * as UtilConcurrent from '@litert/concurrent';

async function saveLatestDraft(): Promise<void> {

    const saved = new UtilAsync.PromiseController<void>(1000);
    let draft = 'H';
    const save: UtilConcurrent.IDebouncingFunction = () => {

        console.log('Saved latest draft:', draft);
    };
    const options: UtilConcurrent.IDebounceOptions = {
        'function': save,
        'delayMs': 5,
        'maxDelayMs': 20,
    };
    const controller = new UtilConcurrent.DebounceController(options);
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

    await saveLatestDraft();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
