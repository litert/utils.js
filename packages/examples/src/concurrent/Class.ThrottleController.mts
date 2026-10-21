import * as UtilConcurrent from '@litert/concurrent';
import { ThrottleController } from '@litert/concurrent/class/ThrottleController';
import * as LibUtils from '@litert/utils';

async function sharePendingRead(controllerCtor: typeof ThrottleController): Promise<void> {

    let reads = 0;
    const readProfile = async (userId: string): Promise<string> => {

        reads++;
        await LibUtils.Async.sleep(5);
        return `Profile for ${userId}`;
    };
    const controller = new controllerCtor(readProfile, (userId) => userId);
    const profiles = await Promise.all([
        controller.call('reader-1'),
        controller.call('reader-1'),
        controller.call('reader-2'),
    ]);
    console.log('Three requests share two pending reads:', profiles, 'reads:', reads);
}

async function main(): Promise<void> {

    await sharePendingRead(UtilConcurrent.ThrottleController);
    await sharePendingRead(ThrottleController);
    await sharePendingRead(LibUtils.Concurrent.ThrottleController);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
