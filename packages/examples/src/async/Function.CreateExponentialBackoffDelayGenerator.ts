import * as UtilAsync from '@litert/utils-async';

const generateDelay = UtilAsync.createExponentialBackoffDelayGenerator(100, 2);

console.log('Retry delays in milliseconds:', [0, 1, 2, 3].map(generateDelay));
// Compose this generator with jitter and a maximum delay for production retries.
