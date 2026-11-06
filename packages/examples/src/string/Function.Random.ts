/**
 * Generate display identifiers for sample orders; these are not security tokens.
 */

import * as UtilString from '@litert/utils-string';

const orderSuffix = UtilString.random(8, UtilString.DEFAULT_RANDOM_CHARSET);
const hexSuffix = UtilString.random(8, UtilString.ERandomStringCharset.UPPER_HEX_DIGIT);
const letterSuffix = UtilString.random(8, UtilString.ERandomStringCharset.LOWER_ALPHA);

console.log('Order label:', `ORDER-${orderSuffix}`);
console.log('Hex display ID:', hexSuffix);
console.log('Letter display ID:', letterSuffix);
