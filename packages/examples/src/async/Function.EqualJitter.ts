import * as UtilAsync from '@litert/utils-async';

const jitter = UtilAsync.equalJitter;

console.log('Spread retries between half and the full backoff delay:',
    [100, 200, 400].map(jitter));
