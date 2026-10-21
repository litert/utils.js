/**
 * Clean invisible whitespace from a pasted product code.
 */

import * as UtilString from '@litert/utils-string';
import { replaceEvilWhitespaceChars } from '@litert/utils-string/functions/EvilWhitespace';
import * as LibUtils from '@litert/utils';

const productCode = 'SKU\u200B2026';

console.log('Package:', UtilString.replaceEvilWhitespaceChars(productCode));
console.log('Subpath:', replaceEvilWhitespaceChars(productCode));
console.log('Bundle:', LibUtils.String.replaceEvilWhitespaceChars(productCode));
console.log('Mark removed characters:', replaceEvilWhitespaceChars(productCode, '[hidden]'));
