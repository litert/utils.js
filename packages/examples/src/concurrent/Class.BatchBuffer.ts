import * as UtilAsync from '@litert/utils-async';
import * as UtilConcurrent from '@litert/concurrent';

async function flushLogBatch(): Promise<void> {

    const flushed = new UtilAsync.PromiseController<string[]>(1000);
    const options: UtilConcurrent.IBatchBufferOptions<string> = {
        'maxSize': 3,
        'delayMs': 10,
        'maxDelayMs': 50,
        'callback': flushed.resolve,
    };
    const buffer = new UtilConcurrent.BatchBuffer<string>(options);
    buffer.push('request started');
    buffer.push(['request completed', 'response sent']);
    console.log('Write logs together:', await flushed.promise);
}

async function main(): Promise<void> {

    await flushLogBatch();

}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
