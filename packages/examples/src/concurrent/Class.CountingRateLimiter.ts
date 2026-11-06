import * as UtilConcurrent from '@litert/concurrent';

function limitDownloads(): void {

    const options: UtilConcurrent.ICountingRateLimiterOptions = {
        'limits': 2,
        'counter': new UtilConcurrent.SlideWindowCounter(),
        'errorCtorOnLimited': UtilConcurrent.E_RATE_LIMITED,
    };
    const limiter: UtilConcurrent.ISyncRateLimiter = new UtilConcurrent.CountingRateLimiter(options);
    const download = limiter.wrap((file: string): string => `Downloaded ${file}`);
    console.log(download('guide.pdf'));
    console.log(download('reference.pdf'));

    try {

        download('extra.pdf');
    }
    catch (error) {

        if (!(error instanceof UtilConcurrent.E_RATE_LIMITED)) {

            throw error;
        }

        console.log('Download quota exhausted.');
    }

    limiter.reset();
    console.log(download('extra.pdf'));
}

limitDownloads();
