import * as UtilConcurrent from '@litert/concurrent';

async function paceWrites(): Promise<void> {

    const options: UtilConcurrent.ILeakyBucketRateLimiterOptions = {
        'capacity': 3,
        'leakIntervalMs': 5,
    };
    const limiter: UtilConcurrent.IAsyncRateLimiter = new UtilConcurrent.LeakyBucketRateLimiter(options);
    const write = limiter.wrap((message: string): string => `Sent: ${message}`);
    console.log(await Promise.all([write('welcome'), write('receipt'), write('follow-up')]));
    await limiter.reset();
}

async function main(): Promise<void> {

    await paceWrites();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
