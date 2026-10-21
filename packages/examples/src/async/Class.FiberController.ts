import * as UtilAsync from '@litert/utils-async';
import { FiberController } from '@litert/utils-async/class/FiberController';
import * as LibUtils from '@litert/utils';

async function processInStages(controllerCtor: typeof FiberController): Promise<void> {

    const stages: string[] = [];
    const execute: UtilAsync.IFiberExecution<string[]> = async (
        context: UtilAsync.IFiberContext<string[]>,
    ): Promise<void> => {

        context.data.push('prepared');
        await context.sleep();
        context.data.push('published');
    };
    const options: UtilAsync.IFiberOptions<string[]> = { 'main': execute, 'data': stages };
    const fiber = new controllerCtor<string[]>(options);

    try {

        await fiber.waitForSleep();
        console.log('Paused stages:', stages);
        fiber.resume();
        await fiber.waitForExit();
        console.log('Completed stages:', stages);

        try {

            await fiber.waitForSleep();
        }
        catch (error) {

            if (!(error instanceof UtilAsync.E_FIBER_EXITED)) {

                throw error;
            }

            console.log('An exited fiber cannot sleep again.');
        }
    }
    finally {

        fiber.abort();
        await fiber.waitForExit();
    }
}

async function main(): Promise<void> {

    await processInStages(UtilAsync.FiberController);
    await processInStages(FiberController);
    await processInStages(LibUtils.Async.FiberController);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
