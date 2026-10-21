/**
 * Group an identifier from the right while retaining the short leading group.
 */

import * as UtilString from '@litert/utils-string';
import { toChunksBackward } from '@litert/utils-string/functions/ToChunks';
import * as LibUtils from '@litert/utils';

const invoiceNumber = '1234567890';

console.log('Package:', UtilString.toChunksBackward(invoiceNumber, 3));
console.log('Subpath:', toChunksBackward(invoiceNumber, 3));
console.log('Bundle:', LibUtils.String.toChunksBackward(invoiceNumber, 3));
