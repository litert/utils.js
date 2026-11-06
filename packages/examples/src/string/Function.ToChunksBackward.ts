/**
 * Group an identifier from the right while retaining the short leading group.
 */

import * as UtilString from '@litert/utils-string';

const invoiceNumber = '1234567890';

console.log('Result:', UtilString.toChunksBackward(invoiceNumber, 3));
