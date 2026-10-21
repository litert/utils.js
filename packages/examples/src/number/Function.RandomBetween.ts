import * as UtilNumber from '@litert/utils-number';
import { randomBetween } from '@litert/utils-number/functions/RandomBetween';
import * as LibUtils from '@litert/utils';

// The minimum is inclusive; the maximum is exclusive.
console.log('Six-sided die:', UtilNumber.randomBetween(1, 7));
console.log('Retry jitter in milliseconds:', randomBetween(100, 201));
console.log('Percentile bucket:', LibUtils.Number.randomBetween(0, 100));
