import * as UtilAsync from '@litert/utils-async';
import { equalJitter } from '@litert/utils-async/functions/AutoRetry';
import * as LibUtils from '@litert/utils';

const jitterFunctions: UtilAsync.IRetryDelayJitterFunction[] = [
    UtilAsync.equalJitter,
    equalJitter,
    LibUtils.Async.equalJitter,
];

for (const jitter of jitterFunctions) {

    console.log('Spread retries between half and the full backoff delay:',
        [100, 200, 400].map(jitter));
}
