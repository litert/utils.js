import * as UtilConcurrent from '@litert/concurrent';
import { LeakyBucketRateLimiter } from '@litert/concurrent/class/LeakyBucketRateLimiter';
import * as LibUtils from '@litert/utils';

async function paceWrites(limiterCtor: typeof LeakyBucketRateLimiter): Promise<void> {

    const options: UtilConcurrent.ILeakyBucketRateLimiterOptions = {
        'capacity': 3,
        'leakIntervalMs': 5,
    };
    const limiter: UtilConcurrent.IAsyncRateLimiter = new limiterCtor(options);
    const write = limiter.wrap((message: string): string => `Sent: ${message}`);
    console.log(await Promise.all([write('welcome'), write('receipt'), write('follow-up')]));
    await limiter.reset();
}

async function main(): Promise<void> {

    await paceWrites(UtilConcurrent.LeakyBucketRateLimiter);
    await paceWrites(LeakyBucketRateLimiter);
    await paceWrites(LibUtils.Concurrent.LeakyBucketRateLimiter);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
