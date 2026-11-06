import * as UtilConcurrent from '@litert/concurrent';

function limitBurst(): void {

    const options: UtilConcurrent.ITokenBucketRateLimiterOptions = {
        'capacity': 2,
        'initialTokens': 2,
        'refillIntervalMs': 1000,
    };
    const limiter: UtilConcurrent.ISyncRateLimiter = new UtilConcurrent.TokenBucketRateLimiter(options);
    console.log(limiter.call(() => 'First request accepted'));
    console.log(limiter.call(() => 'Second request accepted'));
    console.log('Burst allowance exhausted:', limiter.isBlocking());
    limiter.reset();
    console.log('Reset restores the burst allowance:', limiter.isIdle());
}

limitBurst();
