/**
 * Clean invisible whitespace from a pasted product code.
 */

import * as UtilString from '@litert/utils-string';

const productCode = 'SKU\u200B2026';

console.log('Result:', UtilString.replaceEvilWhitespaceChars(productCode));

console.log('Mark removed characters:', UtilString.replaceEvilWhitespaceChars(productCode, '[hidden]'));
