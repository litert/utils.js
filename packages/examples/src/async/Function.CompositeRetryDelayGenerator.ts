import * as UtilAsync from '@litert/utils-async';
import { compositeRetryDelayGenerator } from '@litert/utils-async/functions/AutoRetry';
import * as LibUtils from '@litert/utils';

const options: UtilAsync.IRetryDelayOptions = {
    'delayGenerator': UtilAsync.createExponentialBackoffDelayGenerator(100, 2),
    'jitter': UtilAsync.fullJitter,
    'maxDelay': 250,
};
const generators: UtilAsync.IRetryDelayGenerator[] = [
    UtilAsync.compositeRetryDelayGenerator(options),
    compositeRetryDelayGenerator(options),
    LibUtils.Async.compositeRetryDelayGenerator(options),
];

for (const generateDelay of generators) {

    console.log('Jittered retries capped at 250 ms:', [0, 1, 2, 3, 4].map(generateDelay));
}
