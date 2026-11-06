import * as UtilAsync from '@litert/utils-async';

const options: UtilAsync.IRetryDelayOptions = {
    'delayGenerator': UtilAsync.createExponentialBackoffDelayGenerator(100, 2),
    'jitter': UtilAsync.fullJitter,
    'maxDelay': 250,
};

const generateDelay = UtilAsync.compositeRetryDelayGenerator(options);

console.log('Jittered retries capped at 250 ms:', [0, 1, 2, 3, 4].map(generateDelay));
