import * as UtilAsync from '@litert/utils-async';
import { fullJitter } from '@litert/utils-async/functions/AutoRetry';
import * as LibUtils from '@litert/utils';

const jitterFunctions: UtilAsync.IRetryDelayJitterFunction[] = [
    UtilAsync.fullJitter,
    fullJitter,
    LibUtils.Async.fullJitter,
];

for (const jitter of jitterFunctions) {

    console.log('Spread retries between zero and the backoff delay:',
        [100, 200, 400].map(jitter));
}
