/**
 * Split a compact product code into display groups.
 */

import * as UtilString from '@litert/utils-string';

const productCode = 'ABCD1234EF';

console.log('Result:', UtilString.toChunks(productCode, 4));
