import * as UtilConcurrent from '@litert/concurrent';
import { ConcurrentRunner } from '@litert/concurrent/class/ConcurrentRunner';
import * as LibUtils from '@litert/utils';

async function processBatch(runnerCtor: typeof ConcurrentRunner): Promise<void> {

    const options: UtilConcurrent.IConcurrentRunnerOptions = {
        'concurrency': 2,
        'defaultWaitTimeoutMs': 1000,
        'waitQueueDepth': 2,
    };
    const runner = new runnerCtor(options);
    const jobs = [1, 2, 3, 4].map((jobId): Promise<string> => {

        const task: UtilConcurrent.IConcurrentTask<string> = async (ctx): Promise<string> => {

            await LibUtils.Async.sleep(5, ctx.signal);
            return `Job ${jobId} completed`;
        };
        return runner.run(task);
    });
    console.log('Concurrency limit:', runner.concurrency, 'running tasks:', runner.runningTasks);
    runner.concurrency = 3;
    runner.defaultWaitTimeoutMs = 500;
    runner.waitQueueDepth = 3;
    console.log('Maximum waiting tasks:', runner.waitQueueDepth);
    console.log('New concurrency limit and default wait:', runner.concurrency, runner.defaultWaitTimeoutMs);
    console.log('Pending tasks:', runner.pendingTasks);
    console.log('Batch results:', await Promise.all(jobs));
    console.log('Running and pending tasks after batch:', runner.runningTasks, runner.pendingTasks);

    const single = new runnerCtor({
        'concurrency': 1,
        'defaultWaitTimeoutMs': ConcurrentRunner.NO_WAIT_TIMEOUT,
        'waitQueueDepth': 1,
    });
    const active = single.run(async (): Promise<void> => {

        await LibUtils.Async.sleep(10);
    });
    try {

        await single.run((): Promise<void> => {

            return Promise.reject(new Error('A no-wait task must not start while full.'));
        }, { 'waitTimeoutMs': ConcurrentRunner.REJECT_ON_FULL });
        throw new Error('Expected the concurrency limit to reject this task.');
    }
    catch (error) {

        if (!(error instanceof UtilConcurrent.E_CONCURRENCY_LIMITED)) {

            throw error;
        }
        console.log('A full runner rejected an immediate request.');
    }

    const controller = new AbortController();
    const runOptions: UtilConcurrent.IConcurrentRunOptions = {
        'signal': controller.signal,
        'waitTimeoutMs': ConcurrentRunner.NO_WAIT_TIMEOUT,
    };
    const waiting = single.run((): Promise<void> => {

        return Promise.reject(new Error('A canceled waiting task must not start.'));
    }, runOptions);
    controller.abort();

    try {

        await waiting;
        throw new Error('Expected the waiting task to be canceled.');
    }
    catch (error) {

        if (!(error instanceof LibUtils.Async.E_ABORTED)) {

            throw error;
        }
        console.log('Waiting task canceled.');
    }
    finally {

        await active;
    }

    const started = new LibUtils.Async.PromiseController<void>(1000);
    const runningController = new AbortController();
    let cleanedUp = false;
    const running = single.run(async (ctx: UtilConcurrent.IConcurrentRunnerTaskContext): Promise<void> => {

        started.resolve();
        try {

            await LibUtils.Async.sleep(1000, ctx.signal);
        }
        finally {

            await LibUtils.Async.sleep(5);
            cleanedUp = true;
        }
    }, { 'signal': runningController.signal });
    await started.promise;
    runningController.abort();
    const next = single.run((): Promise<void> => {

        if (!cleanedUp) {

            throw new Error('The canceled task must finish cleanup before the next starts.');
        }
        console.log('The next job started after cleanup.');
        return Promise.resolve();
    });

    try {

        await running;
        throw new Error('Expected the running task to handle cancellation.');
    }
    catch (error) {

        if (!(error instanceof LibUtils.Async.E_ABORTED)) {

            throw error;
        }
        console.log('Running task handled cancellation and finished cleanup.');
    }
    await next;
}

async function main(): Promise<void> {

    if (
        !Number.isNaN(ConcurrentRunner.REJECT_ON_FULL) ||
        !Number.isNaN(UtilConcurrent.ConcurrentRunner.REJECT_ON_FULL) ||
        !Number.isNaN(LibUtils.Concurrent.ConcurrentRunner.REJECT_ON_FULL) ||
        ConcurrentRunner.NO_WAIT_TIMEOUT !== Infinity ||
        ConcurrentRunner.UNLIMITED_QUEUE_DEPTH !== Infinity
    ) {

        throw new Error('The public entry points must expose the runner constants.');
    }

    try {

        new ConcurrentRunner({ 'concurrency': 0 });
        throw new Error('Expected invalid concurrency to be rejected.');
    }
    catch (error) {

        if (!(error instanceof UtilConcurrent.E_INVALID_CONCURRENT_RUNNER_OPTIONS)) {

            throw error;
        }
        console.log('Invalid concurrency rejected.');
    }

    await processBatch(UtilConcurrent.ConcurrentRunner);
    await processBatch(ConcurrentRunner);
    await processBatch(LibUtils.Concurrent.ConcurrentRunner);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
