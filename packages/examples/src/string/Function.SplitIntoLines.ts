/**
 * Read imported inventory rows regardless of their line endings.
 */

import * as UtilString from '@litert/utils-string';

const inventory = 'tea,12\r\ncoffee,8\nwater,20\rjuice,5';

console.log('Result:', UtilString.splitIntoLines(inventory));

console.log('Custom separator:', UtilString.splitIntoLines('tea;coffee;water', ';'));
