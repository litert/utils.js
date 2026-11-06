import * as UtilConcurrent from '@litert/concurrent';

function protectSharedCache(): void {

    const options: UtilConcurrent.IMemoryMutexOptions = { 'reentrant': false };
    const writer = new UtilConcurrent.MemoryMutex(options);
    const competingWriter = writer.share();
    const cache = new Map<string, string>();

    try {

        writer.lock();
        cache.set('status', 'updating');

        try {

            competingWriter.run(() => cache.set('status', 'overwritten'));
        }
        catch (error) {

            if (!(error instanceof UtilConcurrent.E_LOCK_FAILED)) {

                throw error;
            }

            console.log('Competing writer could not acquire the lock.');
        }
    }
    finally {

        writer.unlock();
    }

    competingWriter.run(() => cache.set('status', 'ready'));
    console.log('Cache after lock release:', cache.get('status'));
}

protectSharedCache();
