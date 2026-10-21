/**
 * Escape a product description before inserting it into HTML.
 */

import * as UtilString from '@litert/utils-string';
import { htmlEscape } from '@litert/utils-string/functions/Html';
import * as LibUtils from '@litert/utils';

const description = '<strong>Tea & coffee</strong>';

console.log('Package:', UtilString.htmlEscape(description));
console.log('Subpath:', htmlEscape(description));
console.log('Bundle:', LibUtils.String.htmlEscape(description));
console.log('Extra replacement:', htmlEscape('price: $5', [['$', '&#36;']]));
