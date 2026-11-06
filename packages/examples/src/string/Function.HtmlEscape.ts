/**
 * Escape a product description before inserting it into HTML.
 */

import * as UtilString from '@litert/utils-string';

const description = '<strong>Tea & coffee</strong>';

console.log('Result:', UtilString.htmlEscape(description));

console.log('Extra replacement:', UtilString.htmlEscape('price: $5', [['$', '&#36;']]));
