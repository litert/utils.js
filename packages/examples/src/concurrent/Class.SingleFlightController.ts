import * as UtilAsync from '@litert/utils-async';
import * as UtilConcurrent from '@litert/concurrent';

async function sharePendingRead(): Promise<void> {

    let reads = 0;
    const readProfile = async (userId: string): Promise<string> => {

        reads++;
        await UtilAsync.sleep(5);
        return `Profile for ${userId}`;
    };
    const controller = new UtilConcurrent.SingleFlightController(readProfile, (userId) => userId);
    const profiles = await Promise.all([
        controller.call('reader-1'),
        controller.call('reader-1'),
        controller.call('reader-2'),
    ]);
    console.log('Three requests share two pending reads:', profiles, 'reads:', reads);
}

async function main(): Promise<void> {

    await sharePendingRead();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
