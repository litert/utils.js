import * as UtilConcurrent from '@litert/concurrent';
import { LeakyBucketRateLimiterManager } from '@litert/concurrent/class/LeakyBucketRateLimiterManager';
import * as LibUtils from '@litert/utils';

async function paceClients(managerCtor: typeof LeakyBucketRateLimiterManager): Promise<void> {

    const options: UtilConcurrent.ILeakyBucketRateLimiterManagerOptions = {
        'capacity': 3,
        'leakIntervalMs': 5,
        'cleanDelayMs': 0,
    };
    const manager: UtilConcurrent.IAsyncRateLimiterManager = new managerCtor(options);
    console.log(await Promise.all([
        manager.call('client-a', () => 'First A message'),
        manager.call('client-a', () => 'Second A message'),
        manager.call('client-b', () => 'Independent B message'),
    ]));
    await manager.reset('client-a');
    await manager.reset('client-b');
    await manager.clean();
}

async function main(): Promise<void> {

    await paceClients(UtilConcurrent.LeakyBucketRateLimiterManager);
    await paceClients(LeakyBucketRateLimiterManager);
    await paceClients(LibUtils.Concurrent.LeakyBucketRateLimiterManager);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
