import * as UtilAsync from '@litert/utils-async';

const jitter = UtilAsync.fullJitter;

console.log('Spread retries between zero and the backoff delay:',
    [100, 200, 400].map(jitter));
