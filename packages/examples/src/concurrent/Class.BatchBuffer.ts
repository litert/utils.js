import * as UtilConcurrent from '@litert/concurrent';
import { BatchBuffer } from '@litert/concurrent/class/BatchBuffer';
import * as LibUtils from '@litert/utils';

async function flushLogBatch(bufferCtor: typeof BatchBuffer): Promise<void> {

    const flushed = new LibUtils.Async.PromiseController<string[]>(1000);
    const options: UtilConcurrent.IBatchBufferOptions<string> = {
        'maxSize': 3,
        'delayMs': 10,
        'maxDelayMs': 50,
        'callback': flushed.resolve,
    };
    const buffer = new bufferCtor<string>(options);
    buffer.push('request started');
    buffer.push(['request completed', 'response sent']);
    console.log('Write logs together:', await flushed.promise);
}

async function main(): Promise<void> {

    await flushLogBatch(UtilConcurrent.BatchBuffer);
    await flushLogBatch(BatchBuffer);
    await flushLogBatch(LibUtils.Concurrent.BatchBuffer);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
