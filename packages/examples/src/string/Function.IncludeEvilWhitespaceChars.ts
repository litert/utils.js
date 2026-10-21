/**
 * Detect invisible whitespace in a pasted product code.
 */

import * as UtilString from '@litert/utils-string';
import { includeEvilWhitespaceChars } from '@litert/utils-string/functions/EvilWhitespace';
import * as LibUtils from '@litert/utils';

const productCode = 'SKU\u200B2026';

console.log('Package:', UtilString.includeEvilWhitespaceChars(productCode));
console.log('Subpath:', includeEvilWhitespaceChars(productCode));
console.log('Bundle:', LibUtils.String.includeEvilWhitespaceChars(productCode));
console.log('Plain code:', includeEvilWhitespaceChars('SKU2026'));
