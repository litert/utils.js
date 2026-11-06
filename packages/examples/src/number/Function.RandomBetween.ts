import * as UtilNumber from '@litert/utils-number';

// The minimum is inclusive; the maximum is exclusive.
console.log('Six-sided die:', UtilNumber.randomBetween(1, 7));
console.log('Retry jitter in milliseconds:', UtilNumber.randomBetween(100, 201));
console.log('Percentile bucket:', UtilNumber.randomBetween(0, 100));
