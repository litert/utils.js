import * as UtilConcurrent from '@litert/concurrent';
import { FiberPool } from '@litert/concurrent/class/FiberPool';
import * as LibUtils from '@litert/utils';

async function processJobBatch(poolCtor: typeof FiberPool): Promise<void> {

    const options: UtilConcurrent.IFiberPoolOptions = {
        'maxFibers': 2,
        'minIdleFibers': UtilConcurrent.DEFAULT_MIN_IDLE_FIBERS,
        'maxIdleFibers': UtilConcurrent.DEFAULT_MAX_IDLE_FIBERS,
        'idleTimeout': UtilConcurrent.DEFAULT_IDLE_TIMEOUT,
        'defaultWaitTimeout': UtilConcurrent.DEFAULT_WAIT_TIMEOUT,
        'maxWaits': UtilConcurrent.DEFAULT_MAX_WAITS,
    };
    const pool = new poolCtor(options);
    pool.on('error', (error: UtilConcurrent.IFiberPoolEvents['error'][0]) => {

        console.error(error);
        process.exitCode = 1;
    });
    const processJob: UtilConcurrent.IFiberFunction<number, string> = async (jobId): Promise<string> => {

        await LibUtils.Async.sleep(5);
        return `Job ${jobId} completed`;
    };

    try {

        const jobs = [1, 2, 3, 4, 5, 6].map((jobId): Promise<string> => {

            const runOptions: UtilConcurrent.IRunOptions<number, string> = {
                'data': jobId,
                'function': processJob,
            };
            return pool.run(runOptions);
        });
        console.log('Six jobs share two cooperative fibers.');
        const completed = await Promise.allSettled(jobs);

        for (const job of completed) {

            if (job.status === 'rejected') {

                throw job.reason;
            }

            console.log(job.value);
        }

        console.log('After batch:', 'idle:', pool.idleFibers, 'busy:', pool.busyFibers);
    }
    finally {

        pool.close();
        console.log('Fiber pool closed:', pool.isClosed());
    }
}

async function main(): Promise<void> {

    await processJobBatch(UtilConcurrent.FiberPool);
    await processJobBatch(FiberPool);
    await processJobBatch(LibUtils.Concurrent.FiberPool);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
