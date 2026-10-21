/**
 * Read imported inventory rows regardless of their line endings.
 */

import * as UtilString from '@litert/utils-string';
import { splitIntoLines } from '@litert/utils-string/functions/Lines';
import * as LibUtils from '@litert/utils';

const inventory = 'tea,12\r\ncoffee,8\nwater,20\rjuice,5';

console.log('Package:', UtilString.splitIntoLines(inventory));
console.log('Subpath:', splitIntoLines(inventory));
console.log('Bundle:', LibUtils.String.splitIntoLines(inventory));
console.log('Custom separator:', splitIntoLines('tea;coffee;water', ';'));
