import * as UtilAsync from '@litert/utils-async';
import { createExponentialBackoffDelayGenerator } from '@litert/utils-async/functions/AutoRetry';
import * as LibUtils from '@litert/utils';

const generators: UtilAsync.IRetryDelayGenerator[] = [
    UtilAsync.createExponentialBackoffDelayGenerator(100, 2),
    createExponentialBackoffDelayGenerator(100, 2),
    LibUtils.Async.createExponentialBackoffDelayGenerator(100, 2),
];

for (const generateDelay of generators) {

    console.log('Retry delays in milliseconds:', [0, 1, 2, 3].map(generateDelay));
}
// Compose this generator with jitter and a maximum delay for production retries.
