import * as UtilConcurrent from '@litert/concurrent';

async function paceClients(): Promise<void> {

    const options: UtilConcurrent.ILeakyBucketRateLimiterManagerOptions = {
        'capacity': 3,
        'leakIntervalMs': 5,
        'cleanDelayMs': 0,
    };
    const manager: UtilConcurrent.IAsyncRateLimiterManager = new UtilConcurrent.LeakyBucketRateLimiterManager(options);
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

    await paceClients();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
