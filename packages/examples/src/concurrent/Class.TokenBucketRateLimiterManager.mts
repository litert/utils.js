import * as UtilConcurrent from '@litert/concurrent';
import { TokenBucketRateLimiterManager } from '@litert/concurrent/class/TokenBucketRateLimiterManager';
import * as LibUtils from '@litert/utils';

function limitByClient(managerCtor: typeof TokenBucketRateLimiterManager): void {

    const options: UtilConcurrent.ITokenBucketRateLimiterManagerOptions = {
        'capacity': 1,
        'refillIntervalMs': 1000,
        'cleanDelayMs': 1000,
    };
    const manager: UtilConcurrent.ISyncRateLimiterManager = new managerCtor(options);
    console.log(manager.call('client-a', () => 'Client A accepted'));
    console.log(manager.call('client-b', () => 'Client B has its own quota'));
    console.log('Client A blocked:', manager.isBlocking('client-a'));
    manager.reset('client-a');
    console.log(manager.call('client-a', () => 'Client A accepted after reset'));
    manager.clean();
}

limitByClient(UtilConcurrent.TokenBucketRateLimiterManager);
limitByClient(TokenBucketRateLimiterManager);
limitByClient(LibUtils.Concurrent.TokenBucketRateLimiterManager);
