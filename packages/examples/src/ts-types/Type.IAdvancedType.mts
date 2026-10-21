import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Describe structured cache entries that may be objects, arrays, or callbacks.
const catalog: UtilTypes.IAdvancedType = { 'book': { 'price': 12 } };
const refresh: LibUtils.IAdvancedType = (): string => 'Catalog refreshed';
console.log('Cached catalog:', catalog);
if (typeof refresh === 'function') {

    console.log('Refresh callback:', refresh());
}
