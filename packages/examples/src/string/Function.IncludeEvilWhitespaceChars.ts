/**
 * Detect invisible whitespace in a pasted product code.
 */

import * as UtilString from '@litert/utils-string';

const productCode = 'SKU\u200B2026';

console.log('Result:', UtilString.includeEvilWhitespaceChars(productCode));

console.log('Plain code:', UtilString.includeEvilWhitespaceChars('SKU2026'));
