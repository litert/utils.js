/**
 * Split a compact product code into display groups.
 */

import * as UtilString from '@litert/utils-string';
import { toChunks } from '@litert/utils-string/functions/ToChunks';
import * as LibUtils from '@litert/utils';

const productCode = 'ABCD1234EF';

console.log('Package:', UtilString.toChunks(productCode, 4));
console.log('Subpath:', toChunks(productCode, 4));
console.log('Bundle:', LibUtils.String.toChunks(productCode, 4));
