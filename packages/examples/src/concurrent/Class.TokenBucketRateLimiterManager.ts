import * as UtilConcurrent from '@litert/concurrent';

function limitByClient(): void {

    const options: UtilConcurrent.ITokenBucketRateLimiterManagerOptions = {
        'capacity': 1,
        'refillIntervalMs': 1000,
        'cleanDelayMs': 1000,
    };
    const manager: UtilConcurrent.ISyncRateLimiterManager = new UtilConcurrent.TokenBucketRateLimiterManager(options);
    console.log(manager.call('client-a', () => 'Client A accepted'));
    console.log(manager.call('client-b', () => 'Client B has its own quota'));
    console.log('Client A blocked:', manager.isBlocking('client-a'));
    manager.reset('client-a');
    console.log(manager.call('client-a', () => 'Client A accepted after reset'));
    manager.clean();
}

limitByClient();
