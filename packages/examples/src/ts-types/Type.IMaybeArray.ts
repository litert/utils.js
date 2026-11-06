import type * as UtilTypes from '@litert/utils-ts-types';

// Accept a single recipient or a batch with the same delivery function.
function recipients(value: UtilTypes.IMaybeArray<string>): string[] {

    return Array.isArray(value) ? value : [value];
}

const batch: UtilTypes.IMaybeArray<string> = ['Alice', 'Bob'];
console.log('Single recipient:', recipients('Carol'));
console.log('Recipient batch:', recipients(batch));
