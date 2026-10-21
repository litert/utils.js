/**
 * Generate display identifiers for sample orders; these are not security tokens.
 */

import * as UtilString from '@litert/utils-string';
import { random } from '@litert/utils-string/functions/Random';
import * as LibUtils from '@litert/utils';

const orderSuffix = UtilString.random(8, UtilString.DEFAULT_RANDOM_CHARSET);
const hexSuffix = random(8, UtilString.ERandomStringCharset.UPPER_HEX_DIGIT);
const letterSuffix = LibUtils.String.random(8, UtilString.ERandomStringCharset.LOWER_ALPHA);

console.log('Order label:', `ORDER-${orderSuffix}`);
console.log('Hex display ID:', hexSuffix);
console.log('Letter display ID:', letterSuffix);
